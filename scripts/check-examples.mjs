// 只在本機解析教學程式，使用模擬服務檢查客服流程，不會寄信、上傳或推播。
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { Script, runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const read = file => readFileSync(file, 'utf8');
// 依主題資料夾找出教材，排除共用資源。
const root = '課程教材';
const units = readdirSync(root, { withFileTypes: true }).filter(part => part.isDirectory())
  .flatMap(part => readdirSync(join(root, part.name)).map(name => join(root, part.name, name)))
  .filter(path => basename(dirname(path)) !== '共用資源' && existsSync(join(path, 'README.md')));
const unitOf = name => units.find(path => basename(path) === name);
let count = 0;
for (const unit of units) {
  for (const path of readdirSync(unit, { recursive: true })) {
    if (!path.endsWith('.gs')) continue;
    new Script(read(join(unit, path)), { filename: join(unit, path) });
    count++;
  }
}

// 兩個會逐章累積檔案的專案。files 是學生最後會有的檔案，同名時後面的取代前面的。
const inCode = (id, only = () => true) => readdirSync(join(unitOf(id), 'code'))
  .filter(name => name.endsWith('.gs') && only(name)).map(name => join(unitOf(id), 'code', name));
const gemini = inCode('在AppsScript使用Gemini', name => name === '01-gemini.gs');
const shared = [...inCode('LINE官方帳號與MessagingAPI', name => ['01-line.gs', '02-webhook.gs', '06-users.gs'].includes(name)),
  ...inCode('LINE智慧客服機器人', name => ['02-memory.gs', '05-chat-log.gs'].includes(name))];
const projects = {
  'lunch/gas（「LINE 訂便當」）': inCode('LINE官方帳號與MessagingAPI'),
  'lunch/gas（「LINE 智慧客服」）': [...inCode('LINE官方帳號與MessagingAPI'), ...gemini, ...inCode('LINE智慧客服機器人')],
  'repair/gas（「設備報修系統」）': [...gemini, ...shared, ...inCode('設備報修系統')],
};
const merged = {};
for (const [title, files] of Object.entries(projects)) {
  const project = new Map(files.map(file => [basename(file), read(file)]));
  const source = [...project.values()].join('\n');
  new Script(source, { filename: title });
  const names = new Set();
  for (const [, name] of source.matchAll(/^(?:function|const|let|var)\s+(\w+)/gm)) {
    assert(!names.has(name), title + ' 重複宣告 ' + name);
    names.add(name);
  }
  // 選單項目和觸發器要指到存在的函式
  for (const [, name] of source.matchAll(/(?:addItem\('[^']+', |newTrigger\()'(\w+)'/g)) {
    assert(names.has(name), title + ' 找不到函式 ' + name);
  }
  merged[title] = project;
}
console.log(count + ' 個指令碼通過語法檢查，lunch 與 repair 專案無重複宣告');

// 即使模型判定無須轉接，也不能把未確認的草稿傳給真實使用者。
for (const [title, file] of [['lunch/gas（「LINE 智慧客服」）', '03-ai-chat.gs'], ['repair/gas（「設備報修系統」）', '17-ai-chat.gs']])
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
    runInNewContext(merged[title].get(file), context);
    const event = { source: { userId: test ? 'U_TEST_USER' : '範例使用者' }, replyToken: test ? 'TEST' : '模擬權杖' };
    context.handleAiMessage(event, '範例問題');
    assert.deepEqual(calls, test ? ['記憶', '紀錄', '回覆'] : ['動畫', '紀錄', '審核', '回覆']);
  }
}
console.log('兩個專案的客服模擬與人工審核組合均通過');

// 移動系統欄位時，不可覆蓋使用者插入的備註。
for (const moved of [false, true]) {
  const headers = moved ? ['場次', '狀態', '備註', '通知時間', '報名編號']
                        : ['場次', '備註', '報名編號', '狀態', '通知時間'];
  const row = headers.map(name => ({ 場次: '測試場', 備註: '保留' })[name] || '');
  const context = {
    REG_CONFIG: { sessions: { 測試場: 2 } },
    getColumnMap: () => Object.fromEntries(headers.map((name, i) => [name, i + 1])),
  };
  runInNewContext(read('課程教材/辦公自動化/觸發器與Google表單/code/04-form-auto-reply.gs'), context);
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

// 「HtmlService 內部工具」：用模擬試算表檢查領用與三題練習，並解析網頁內的程式。
{
  const unit = unitOf('用HtmlService做內部小工具');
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
  console.log(`「HtmlService 內部工具」的 ${pages.length} 個網頁與領用、借用、訪客、待辦規則通過檢查`);
}

// 用模擬試算表執行整個專案，信件與推播只記下來，不會送出。
const loadProject = (extra = [], title = 'lunch/gas（「LINE 訂便當」）') => {
  const sheets = {}, props = {}, pushed = [], mails = [];
  const clock = { day: '2027-01-05', time: '09:00', weekday: '2' };
  const makeSheet = name => {
    const rows = [];
    const lastRow = () => rows.reduce((n, row, i) => (row.some(v => v !== '' && v !== undefined) ? i + 1 : n), 0);
    const data = () => rows.slice(0, lastRow()).map(row => [...row]);
    const range = (r, c, h = 1, w = 1) => ({
      setValues(values) {
        assert(values.length === h && values.every(row => row.length === w), name + ' 寫入範圍大小不符');
        values.forEach((row, i) => row.forEach((value, k) => {
          while (rows.length < r + i) rows.push([]);
          rows[r - 1 + i][c - 1 + k] = value;
        }));
        return this;
      },
      setValue(value) { return this.setValues([[value]]); },
      clearContent() { rows.splice(r - 1, h); return this; },
      setFontWeight() { return this; }, setBackground() { return this; }, setNumberFormat() { return this; },
    });
    return {
      rows, getRange: range, getLastRow: lastRow, getMaxRows: () => 1000, setFrozenRows() {}, setColumnWidth() {},
      clear() { rows.length = 0; }, appendRow: row => rows.push([...row]),
      getDataRange: () => ({ getValues: data, getDisplayValues: () => data().map(row => row.map(String)) }),
    };
  };
  const ss = { getId: () => 'TEST', toast() {}, getSheetByName: name => sheets[name] || null,
    insertSheet: name => (sheets[name] = makeSheet(name)) };
  const context = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => props[key] ?? null,
      setProperty: (key, value) => { props[key] = value; } }) },
    MailApp: { sendEmail: (...args) => { mails.push(args.length === 1 ? args[0] : { to: args[0], subject: args[1], body: args[2] }); } },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'me@example.com' }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { createTextOutput: text => text },
    Utilities: { formatDate: (date, zone, format) => ({ 'yyyy-MM-dd': clock.day, 'HH:mm': clock.time,
      u: clock.weekday, 'yyyy-MM-dd HH:mm': clock.day + ' ' + clock.time })[format] },
    console: { log() {}, warn() {}, error() {} },
  };
  const source = [...merged[title].values(), ...extra.map(read)].join('\n');
  runInNewContext(source + '\nthis.lastReply = () => lastTestReply;', context);
  context.linePush = (userId, message) => pushed.push([userId, message.text]);
  const say = text => { context.simulateText(text); return context.lastReply(); };
  return { context, sheets, props, pushed, mails, clock, say };
};

// 「LINE 訂便當」、「LINE 智慧客服」：用模擬試算表檢查訂便當的規則、提醒名單與知識庫。
{
  const { context: lunch, sheets, props, pushed, clock, say } = loadProject();
  lunch.setup08();
  lunch.setup08(); // 再執行一次不可清掉資料
  assert.equal(sheets['訂單'].getLastRow(), 4);
  assert.equal(lunch.listMenu().length, 5);
  assert.match(say('菜單'), /5 種便當，23:59 截止/);
  assert.match(say('訂 A 2'), /已訂：雞腿便當 × 2，共 220 元/);
  assert.match(say('訂b餐'), /已改成：排骨便當 × 1，共 100 元/);
  assert.equal(sheets['訂單'].getLastRow(), 5); // 改單不新增列
  assert.equal(sheets['訂單'].rows[4][0], 'L001');
  for (const [text, reason] of [['訂 E 1', /沒有供應滷肉飯/], ['訂 Z 1', /沒有「Z」/], ['訂 A 0', /1 到 10/],
    ['訂 A 11', /1 到 10/], ['訂便當', /你可以傳/], ['訂閱', /已訂閱/], ['我的訂單', /排骨便當 × 1，共 100 元/]]) {
    assert.match(say(text), reason);
  }
  lunch.writeTodaySummary();
  assert.deepEqual(sheets['今日統計'].rows.map(row => row.join()), ['代號,品名,數量,小計',
    'A,雞腿便當,3,330', 'B,排骨便當,3,300', '合計,2027-01-05,6,630']);
  sheets['訂餐設定'].rows[1][1] = '8:30';
  assert.match(say('訂 A 1'), /8:30 截止/);
  assert.match(say('取消訂單'), /8:30 截止/);
  sheets['訂餐設定'].rows[1][1] = '10:30';
  assert.match(say('取消訂單'), /已取消：排骨便當 × 1/);
  assert.match(say('取消訂單'), /還沒有訂便當/);
  assert.match(say('訂 A'), /已訂：雞腿便當 × 1/);
  assert.equal(sheets['訂單'].rows[5][0], 'L002');

  // 提醒：測試甲已訂、測試丁沒訂、測試戊沒訂閱、模擬帳號不算
  for (const [id, name, sub] of [['U_DEMO_1', '測試甲', '是'], ['U_DEMO_4', '測試丁', '是'], ['U_DEMO_5', '測試戊', '']]) {
    sheets['使用者'].appendRow([id, name, '', '好友', sub, '']);
  }
  assert.deepEqual([...lunch.getReminderTargets()].map(u => u.顯示名稱), ['測試丁']);
  clock.weekday = '6'; lunch.dailyLunchReminder(); assert.equal(pushed.length, 0);
  clock.weekday = '2'; lunch.dailyLunchReminder(); lunch.dailyLunchReminder();
  assert.deepEqual(pushed.map(p => p[0]), ['U_DEMO_4']);
  clock.time = '11:00'; clock.day = '2027-01-06'; lunch.remindNotOrdered();
  assert.equal(pushed.length, 1); // 截止後不提醒
  assert.equal(lunch.getReminderTargets().length, 2); // 隔天重新計算
  lunch.createSampleOrders08();
  assert.equal(lunch.getTodaySummary().份數, 5);

  // 沒有轉送憑證、憑證錯誤或收件帳號不符，都不處理
  Object.assign(props, { LINE_RELAY_TOKEN: 'relay', LINE_BOT_USER_ID: 'U123' });
  const post = body => lunch.doPost({ postData: { contents: JSON.stringify(body) } });
  const event = { destination: 'U123', events: [] };
  assert.equal(post(event), 'ignored');
  assert.equal(post({ ...event, relayToken: 'wrong' }), 'ignored');
  assert.equal(post({ ...event, destination: 'U999', relayToken: 'relay' }), 'ignored');
  assert.equal(post({ ...event, relayToken: 'relay' }), 'OK');
  assert.equal(post(null), 'ignored');

  // 課後練習答案與課堂練習 B
  const extra = loadProject([join(unitOf('LINE官方帳號與MessagingAPI'), 'exercises/answers-unit08.gs'), join(unitOf('LINE官方帳號與MessagingAPI'), 'code/practice/22-extension.gs')]);
  extra.context.setup08();
  extra.context.handleTextMessage = (original => (e, text) => extra.context.handleExtraCommands(e, text) || original(e, text))(extra.context.handleTextMessage);
  assert.match(extra.say('我的訂閱'), /沒有訂閱/);
  extra.say('訂 B 1');
  assert.match(extra.say('我的訂單'), /我的訂單：排骨便當 × 1/);
  assert.match(extra.say('熱門'), /雞腿便當 3 份\n排骨便當 3 份/);
  assert.match(extra.say('統計'), /你可以傳/);
  extra.props.ADMIN_USER_ID = 'U_TEST_USER';
  assert.match(extra.say('統計'), /合計 6 份，630 元/);

  // 「LINE 智慧客服」：知識庫包含菜單，未知文字交給 AI
  const chat = loadProject([], 'lunch/gas（「LINE 智慧客服」）');
  const cache = {};
  chat.context.CacheService = { getScriptCache: () => ({ get: k => cache[k] || null,
    put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) };
  chat.context.setup08(); chat.context.setup09();
  assert.equal(chat.sheets['知識庫'].getLastRow(), 14);
  const knowledge = chat.context.getKnowledgeText();
  assert.match(knowledge, /1 樓茶水間/);
  assert.match(knowledge, /E｜滷肉飯｜70 元｜今天沒有供應/);
  const asked = [];
  chat.context.askGeminiJson = (question, schema, options) => {
    asked.push(options.history.length);
    return { 回答: '測試回答', 意圖: '取餐', 需要真人: false };
  };
  chat.context.simulateConversation();
  assert.deepEqual(asked, [0, 2]);
  chat.say('菜單'); chat.say('訂 A 1');
  assert.equal(asked.length, 2); // 指令不經過 AI
  assert.equal(chat.sheets['對話紀錄'].getLastRow(), 3);
  console.log('「LINE 訂便當」、「LINE 智慧客服」的訂餐、截止、提醒、轉送憑證與知識庫規則通過檢查');
}

// 「設備報修系統」：用模擬試算表檢查報修規則、通知、LINE 指令、AI 分類與課堂練習。
{
  const unit = unitOf('設備報修系統');
  const title = 'repair/gas（「設備報修系統」）';
  const files = ['code/practice/40-practice-common.gs', 'code/practice/41-keeper.gs', 'code/practice/42-record.gs',
    'code/practice/43-weekly.gs', 'exercises/answers-unit10.gs'].map(file => join(unit, file));
  const { context: repair, sheets, props, pushed, mails, clock, say } = loadProject(files, title);
  const cell = (id, name) => {
    const [header, ...rows] = sheets['報修'].rows;
    return rows.find(row => row[0] === id)[header.indexOf(name)];
  };
  repair.Utilities.getUuid = () => 'uuid-' + Object.keys(props).length;
  repair.setup10();
  const key = props.API_KEY;
  repair.setup10(); // 再執行一次不可清掉資料，也不換金鑰
  assert.equal(props.API_KEY, key);
  assert.notEqual(props.LINE_RELAY_TOKEN, key);
  assert.equal(sheets['報修'].getLastRow(), 4);

  const post = body => JSON.parse(repair.doPost({ postData: { contents: JSON.stringify(body) } }));
  const api = (action, data) => post({ ...data, action, key });
  repair.ContentService = { MimeType: {}, createTextOutput: text => Object.assign(Object(text), { setMimeType: () => text }) };
  const equipment = JSON.parse(repair.doGet({ parameter: { action: 'equipment' } }));
  assert.deepEqual(equipment.data[0], { 編號: 'EQ01', 名稱: '投影機', 地點: '3樓會議室' }); // 沒有保管人
  assert.equal(equipment.data.length, 5);
  assert.match(post({ action: 'list' }).error, /金鑰/);
  assert.match(post(null).error || '', /./);
  assert.match(api('toString').error, /不支援/);
  assert.deepEqual(api('stats').data, { 全部: 3, 未結案: 2, 已完成: 1 });

  // 新增：驗證、同一台只能一筆、不接受網頁指定 userId
  const input = { equipmentId: 'eq01', problem: '沒有畫面', name: '測試丁', email: 'Me@Example.com', userId: 'U_BAD' };
  for (const [data, reason] of [[{ equipmentId: 'EQ06' }, /不接受報修/], [{ equipmentId: 'EQ99' }, /找不到/],
    [{ problem: '=1+1' }, /開頭/], [{ problem: '壞' }, /2 到 200/], [{ name: '' }, /姓名/], [{ email: 'abc' }, /Email/],
    [{ email: '' }, /Email/], [{ email: '+a@example.com' }, /Email/], [{ equipmentId: 'EQ03' }, /已有人報修（F001，待處理）/]]) {
    assert.match(api('create', { ...input, ...data }).error, reason);
  }
  assert.equal(mails.length, 0);
  const created = api('create', input).data;
  assert.equal(created.編號, 'F004');
  assert.equal(created.確認信, '已寄出');
  assert(!('Email' in created) && !('LINE userId' in created));
  assert.equal(cell('F004', 'LINE userId'), '');
  assert.match(mails[0].body, /綁定 F004 me@example.com/);
  assert.match(api('query', { id: 'F004', email: 'x@example.com' }).error, /不正確/);
  assert.match(api('query', { id: 'F004', email: '' }).error, /不正確/);
  assert.equal(api('query', { id: 'f004', email: 'ME@example.com' }).data.狀態, '待處理');
  assert.match(api('cancel', { id: 'F002', email: 'me@example.com' }).error, /處理中，不能取消/);

  // 狀態：完成要寫說明，結案後不能再改。沒綁定的寄 Email
  assert.match(api('update', { id: 'F004', status: '已完成', note: '' }).error, /處理說明/);
  assert.match(api('update', { id: 'F004', status: '已取消', note: '' }).error, /只能改成/);
  assert.equal(api('update', { id: 'F004', status: '處理中', note: '等零件' }).data.通知, 'Email');
  assert.match(api('update', { id: 'F004', status: '處理中', note: '' }).error, /已經是/);
  assert.equal(api('update', { id: 'F004', status: '已完成', note: '已換線' }).data.通知, 'Email');
  assert.match(api('update', { id: 'F004', status: '處理中', note: '' }).error, /不能再修改/);
  assert.equal(api('list').data[0].編號, 'F004');
  assert(!('Email' in api('list').data[0]));

  // LINE 指令
  assert.match(say('設備'), /EQ05 門禁讀卡機/);
  assert.match(say('報修 EQ01'), /請加上問題描述/);
  assert.match(say('報修 EQ01 沒有畫面'), /已報修 F005/);
  assert.match(say('報修 eq01 又壞了'), /已有人報修（F005/);
  assert.match(say('我的報修'), /F005｜投影機/);
  assert.match(say('取消 F002'), /請先綁定/);
  assert.match(say('取消 F005'), /確定要取消/);
  assert.equal(cell('F005', '狀態'), '待處理');
  assert.match(say('確定取消 F005'), /已取消/);
  assert.match(say('綁定 F001 wrong@example.com'), /不正確/);
  assert.match(say('綁定 F001 ME@example.com'), /綁定成功/);
  assert.equal(cell('F001', 'LINE userId'), 'U_TEST_USER');
  assert.equal(repair.updateTicket('F001', '處理中', '').通知, 'Email'); // 模擬帳號不推播
  sheets['報修'].rows[2][8] = 'U_REAL';
  assert.equal(repair.updateTicket('F002', '已完成', '已修好').通知, 'LINE');
  assert.equal(pushed.length, 1);

  // 逾期：只有滿 3 天的 F001，提醒過就不再提醒
  mails.length = 0;
  repair.remindOverdue(); repair.remindOverdue();
  assert.equal(mails.length, 1);
  assert.match(mails[0].body, /F001/);
  assert.equal(cell('F001', '已提醒'), '2027-01-05');
  repair.dailySummary();
  assert.match(mails[1].body, /未結案 1 筆，已完成 3 筆\n逾期 1 筆/);

  // AI 分類：不送出個資，只接受正確的編號與選項
  let sent;
  repair.askGeminiJson = prompt => {
    sent = prompt;
    return { 結果: [{ 編號: 'F001', 類別: '需要維修', 急迫性: '中', 建議: '=檢查濾網' },
      { 編號: 'F999', 類別: '其他', 急迫性: '低', 建議: '' }] };
  };
  repair.classifyTickets();
  assert(!/example\.com|測試甲|U_TEST/.test(sent));
  assert.equal(cell('F001', 'AI類別'), '需要維修');
  assert.equal(cell('F001', 'AI建議'), '檢查濾網');
  assert.equal(cell('F001', '狀態'), '處理中'); // AI 不改狀態
  const knowledge = repair.getKnowledgeText();
  assert.match(knowledge, /分機 501/);
  assert(!/碎紙機|測試甲/.test(knowledge));

  // LINE 事件要有轉送憑證
  props.LINE_BOT_USER_ID = 'U123';
  const line = body => String(repair.doPost({ postData: { contents: JSON.stringify({ destination: 'U123', events: [], ...body }) } }));
  assert.equal(line({}), 'ignored');
  assert.equal(line({ relayToken: props.LINE_RELAY_TOKEN }), 'OK');

  // 課堂練習與課後答案
  mails.length = 0;
  say('報修 EQ05 刷卡沒反應');
  repair.setupKeepers10x();
  repair.notifyKeepers10x();
  assert.equal(mails.length, 1);
  assert.match(mails[0].body, /測試資訊[\s\S]*F006/);
  repair.setTicketFields_({ row: 7 }, { 已通知保管人: '是' });
  assert.deepEqual(Object.keys(repair.groupByKeeper10x()), []);
  repair.Utilities.newBlob = html => ({ getAs: () => ({ setName: name => ({ html, name }) }) });
  mails.length = 0;
  repair.testRecord10x();
  assert.match(mails[0].attachments[0].html, /&lt;b&gt;亂碼/);
  repair.sendRepairRecords10x();
  assert.equal(mails.length, 4); // 測試信 1 封，加上 F002、F003、F004
  const logs = [];
  repair.console.log = text => logs.push(text);
  repair.testWeeklyStats10x();
  assert.deepEqual(logs, ['期間：2026-01-05～2026-01-11', '上週新增 3，其中已完成 1，前一週 1，目前未結案 3',
    '各設備：印表機 2 次、投影機 1 次', '摘要中的未知數字：99']);
  assert.equal(repair.findFrequentFaults10(30, 2).length, 0);
  assert.deepEqual([...repair.findFrequentFaults10(30, 1)].map(e => e.編號), ['EQ01', 'EQ02', 'EQ03', 'EQ04', 'EQ05']);
  assert.equal(repair.averageRepairDays10(), 0.7);
  repair.setupRating10();
  assert.throws(() => repair.rateCommand10('U_TEST_USER', '評分 F006 5'), /修好之後/);
  repair.updateTicket('F006', '已完成', '已重開機');
  assert.throws(() => repair.rateCommand10('U_TEST_USER', '評分 F006 9'), /1 到 5/);
  assert.match(repair.rateCommand10('U_TEST_USER', '評分 F006 5').text, /5 分/);
  assert.throws(() => repair.rateCommand10('U_TEST_USER', '評分 F006 4'), /已經評分/);
  assert.equal(repair.rateCommand10('U_TEST_USER', '你好'), null);
  clock.day = '2027-01-08';
  assert.equal(repair.repairToday(), '2027-01-08');

  for (const page of ['index.html', 'admin.html']) {
    const [, script] = read(join(unit, 'code/web/public', page)).match(/<script>([\s\S]*)<\/script>/);
    new Script(script, { filename: page });
  }
  console.log('「設備報修系統」的報修、通知、LINE 指令、AI 分類與課堂練習規則通過檢查');
}
