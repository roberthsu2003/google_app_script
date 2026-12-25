// 只在本機解析教學程式，使用模擬服務檢查客服流程，不會寄信、上傳或推播。
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { Script, runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const read = file => readFileSync(file, 'utf8');
// 單元分散在各部資料夾，依單元編號排序。07A 沒有指令碼，不列入。
const root = '課程教材';
const units = readdirSync(root, { withFileTypes: true }).filter(part => part.isDirectory())
  .flatMap(part => readdirSync(join(root, part.name)).map(name => join(root, part.name, name)))
  .filter(path => /^\d\d_/.test(basename(path)))
  .sort((a, b) => basename(a).localeCompare(basename(b)));
const project = new Map();
let count = 0;
for (const unit of units) {
  const folder = unit;
  const number = Number(basename(unit).slice(0, 2));
  for (const path of readdirSync(folder, { recursive: true })) {
    if (!path.endsWith('.gs')) continue;
    const file = join(folder, path);
    const source = read(file);
    new Script(source, { filename: file });
    count++;
    if (number < 5 || number > 10 || dirname(path) !== 'code') continue;
    if (number === 6 && !path.endsWith('01-gemini.gs')) continue;
    project.set(path, source);
  }
  if (number < 5 || number > 10) continue;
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
