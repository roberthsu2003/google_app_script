// 只在本機解析教學程式，使用模擬服務檢查客服流程，不會寄信、上傳或推播。
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { Script, runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const read = file => readFileSync(file, 'utf8');
// 單元分散在各部資料夾，依單元編號排序。05A 這類選修單元使用獨立專案。
const root = '課程教材';
const units = readdirSync(root, { withFileTypes: true }).filter(part => part.isDirectory())
  .flatMap(part => readdirSync(join(root, part.name)).map(name => join(root, part.name, name)))
  .filter(path => /^\d\d[A-Z]?_/.test(basename(path)))
  .sort((a, b) => basename(a).localeCompare(basename(b)));
const project = new Map();
let count = 0;
for (const unit of units) {
  const folder = unit;
  const number = Number(basename(unit).slice(0, 2));
  const shared = number >= 5 && number <= 10 && /^\d\d_/.test(basename(unit));
  for (const path of readdirSync(folder, { recursive: true })) {
    if (!path.endsWith('.gs')) continue;
    const file = join(folder, path);
    const source = read(file);
    new Script(source, { filename: file });
    count++;
    if (!shared || dirname(path) !== 'code') continue;
    if (number === 6 && !path.endsWith('01-gemini.gs')) continue;
    project.set(path, source);
  }
  if (!shared) continue;
  const source = [...project.values()].join('\n');
  new Script(source, { filename: unit });
  const names = new Set();
  for (const [, name] of source.matchAll(/^(?:function|const|let|var)\s+(\w+)/gm)) {
    assert(!names.has(name), unit + ' 重複宣告 ' + name);
    names.add(name);
  }
}
console.log(count + ' 個指令碼通過語法檢查，單元 05～10 共用專案無重複宣告');

// 即使模型判定無須轉接，也不能把未確認的草稿傳給真實使用者。
for (const test of [true, false]) {
  for (const handoff of [true, false]) {
    const calls = [];
    const context = {
      getHistory: () => [], getKnowledgeText: () => '',
      Utilities: { formatDate: () => '2026-01-05' }, // 系統指示會寫入今天日期
      askGeminiJson: () => ({ 回答: '未審草稿', 需要真人: handoff }),
      textMessage: text => text,
      lineLoading: () => calls.push('動畫'),
      saveTurn: () => calls.push('記憶'),
      logChat: (user, question, result, review) => {
        assert.equal(review, !test);
        assert.equal(result.回答, '未審草稿');
        calls.push('紀錄');
        return 2;
      },
      requestHuman: () => calls.push('審核'),
      lineReply: (token, text) => {
        assert.equal(text.includes('未審草稿'), test);
        calls.push('回覆');
      },
    };
    runInNewContext(project.get(join('code', '03-ai-chat.gs')), context);
    const event = { source: { userId: test ? 'U_TEST_USER' : '範例使用者' }, replyToken: test ? 'TEST' : '模擬權杖' };
    context.handleAiMessage(event, '範例問題');
    assert.deepEqual(calls, test ? ['記憶', '紀錄', '回覆'] : ['動畫', '紀錄', '審核', '回覆']);
  }
}
console.log('客服模擬與人工審核的四種組合均通過');

// 移動系統欄位時，不可覆蓋使用者插入的備註。
for (const moved of [false, true]) {
  const headers = moved ? ['場次', '狀態', '備註', '通知時間', '報名編號']
                        : ['場次', '備註', '報名編號', '狀態', '通知時間'];
  const row = headers.map(name => ({ 場次: '測試場', 備註: '保留' })[name] || '');
  const context = {
    REG_CONFIG: { sessions: { 測試場: 2 } },
    getColumnMap: () => Object.fromEntries(headers.map((name, i) => [name, i + 1])),
  };
  runInNewContext(read('課程教材/辦公自動化/04_觸發器與Google表單/code/04-form-auto-reply.gs'), context);
  context.sendMail = () => {};
  context.updateSessionChoices = () => {};
  let writes = 0;
  const sheet = {
    getLastRow: () => 2, getLastColumn: () => headers.length,
    getRange: (r, c, h, w) => ({
      getValues: () => [headers, row],
      setValues: ([values]) => { writes++; row.splice(c - 1, w, ...values); },
      setValue: value => { writes++; row[c - 1] = value; },
    }),
  };
  context.processRegistration(sheet, 2);
  assert.equal(writes, moved ? 3 : 1);
  assert.equal(row[headers.indexOf('報名編號')], 'A0001');
  assert.equal(row[headers.indexOf('狀態')], '正取');
  assert.equal(row[headers.indexOf('備註')], '保留');
  assert.equal(typeof row[headers.indexOf('通知時間')].getTime, 'function');
}
console.log('報名欄位連續與移動後寫入測試通過');

// 單元 05A：用模擬試算表檢查領用與三題練習，並解析網頁內的程式。
{
  const unit = units.find(path => basename(path).startsWith('05A_'));
  const pages = readdirSync(unit, { recursive: true }).filter(path => path.endsWith('.html'));
  for (const path of pages) {
    const [, script] = read(join(unit, path)).match(/<script>([\s\S]*)<\/script>/);
    new Script(script, { filename: path });
  }
  const load = files => {
    const sheets = {}, props = {};
    const makeSheet = () => {
      const rows = [];
      const range = (r, c, h = 1, w = 1) => ({
        setValues(values) {
          values.forEach((row, i) => row.forEach((value, j) => {
            (rows[r - 1 + i] ||= [])[c - 1 + j] = value;
          }));
          return this;
        },
        setValue(value) { return this.setValues([[value]]); },
        setFontWeight() { return this; }, setNumberFormat() { return this; },
      });
      const copy = () => rows.map(row => [...row]);
      return {
        rows, getRange: range, setFrozenRows() {}, getMaxRows: () => 1000,
        getLastRow: () => rows.length, appendRow: row => rows.push([...row]),
        getDataRange: () => ({ getValues: copy, getDisplayValues: copy }),
      };
    };
    const ss = {
      getId: () => 'TEST', getSheetByName: name => sheets[name] || null,
      insertSheet: name => (sheets[name] = makeSheet()),
    };
    const context = {
      SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush() {} },
      PropertiesService: { getScriptProperties: () => ({
        getProperty: key => props[key] || null,
        setProperty: (key, value) => { props[key] = value; },
      }) },
      LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
      Utilities: { formatDate: (date, zone, format) =>
        format.includes('HH') ? '2027-01-05 09:00' : '2027-01-05' },
      console: { log() {} },
    };
    runInNewContext(files.map(file => read(join(unit, file))).join('\n'), context);
    return { context, sheets };
  };
  const { context: supply, sheets } = load(['code/00-setup.gs', 'code/01-supply-service.gs',
    'exercises/answers-unit05A.gs']);
  supply.setup05A();
  assert.throws(() => supply.setup05A(), /不會重建/);
  assert.match(supply.takeSupply({ id: 'S001', qty: '3', person: '測試甲' }), /剩 17 支/);
  for (const [data, reason] of [
    [{ id: 'S004', qty: 2, person: '測試甲' }, /只剩 1 個/],
    [{ id: 'S001', qty: 1.5, person: '測試甲' }, /整數/],
    [{ id: 'S001', qty: 1, person: '=1+1' }, /開頭/],
    [{ id: 'S999', qty: 1, person: '測試甲' }, /找不到用品/],
    [null, /請選擇用品/],
  ]) assert.throws(() => supply.takeSupply(data), reason);
  assert.equal(sheets['領用紀錄'].rows.length, 2);
  supply.testSupplies05A();
  assert.equal(sheets['用品'].rows[1][3], 17);
  assert.match(supply.returnSupply({ id: 'S001', qty: 3, person: '測試甲' }), /現在有 20 支/);

  const { context: room } = load(['code/practice/a-room/room.gs']);
  room.setupRoom();
  const booking = { date: '2027-01-06', start: '09:00', end: '10:00', room: '大會議室', person: '測試甲' };
  room.addBooking(booking);
  assert.throws(() => room.addBooking({ ...booking, start: '09:30', end: '10:30' }), /已由測試甲借用/);
  assert.throws(() => room.addBooking({ ...booking, date: '2027-01-04' }), /過去/);
  room.addBooking({ ...booking, start: '10:00', end: '11:00' });
  room.addBooking({ ...booking, room: '小會議室' });
  assert.equal(room.listBookings('2027-01-06').length, 3);

  const { context: visitor } = load(['code/practice/b-visitor/visitor.gs']);
  visitor.setupVisitor();
  assert.match(visitor.checkIn({ visitor: '訪客甲', host: '測試乙' }), /V001/);
  visitor.checkOut('V001');
  assert.throws(() => visitor.checkOut('V001'), /已經離場/);
  assert.equal(visitor.listVisitors().length, 0);

  const { context: todo } = load(['code/practice/c-todo/todo.gs']);
  todo.setupTodo();
  todo.addTodo({ title: '寄報價單', due: '2027-01-08' });
  todo.addTodo({ title: '繳交週報', due: '2027-01-04' });
  assert.deepEqual([...todo.listTodos().map(item => item['編號'] + item.late)], ['T002true', 'T001false']);
  todo.finishTodo('T002');
  assert.equal(todo.listTodos().length, 1);
  console.log(`單元 05A 的 ${pages.length} 個網頁與領用、借用、訪客、待辦規則通過檢查`);
}
