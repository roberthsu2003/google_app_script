/**
 * 單元 11 ｜ 提示詞 03 的參考程式：替明天的活動建立提醒信草稿
 * 放在獨立的 unit11 專案，資料來自「單元11 MCP 練習」試算表。
 *
 * 使用方式：savePracticeSpreadsheetId11（先填入練習試算表網址）
 *   → previewDrafts11（只列名單）→ draftReminders11（建立草稿）
 *   → setupTriggers11 → 測完執行 removeTriggers11
 *
 * 這支程式只建立草稿，不寄信，也不修改試算表。
 */

// 把練習試算表的 ID 存進指令碼屬性。執行前先把下一行的文字換成練習試算表網址
function savePracticeSpreadsheetId11() {
  const urlOrId = '在這裡貼上練習試算表網址';
  const match = urlOrId.match(/\/d\/([\w-]+)/);
  const id = match ? match[1] : urlOrId;
  if (!/^[\w-]{20,}$/.test(id)) {
    throw new Error('請先把 urlOrId 換成「單元11 MCP 練習」的網址');
  }
  const name = SpreadsheetApp.openById(id).getName(); // 順便確認打得開
  PropertiesService.getScriptProperties()
    .setProperty('PRACTICE_SPREADSHEET_ID', id);
  console.log(`已儲存，之後會讀取：${name}`);
}

// 一次讀取整張工作表，每列轉成 { 欄位名稱: 值 }
function readSheet11(sheetName) {
  const id = PropertiesService.getScriptProperties()
    .getProperty('PRACTICE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 savePracticeSpreadsheetId11');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(sheetName);
  if (!sheet) throw new Error(`找不到「${sheetName}」工作表`);
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  return values.slice(1)
    .filter(row => row[0] !== '')
    .map(row => {
      const record = {};
      header.forEach((name, i) => { record[name] = row[i]; });
      return record;
    });
}

// 日期統一轉成 yyyy-MM-dd 文字，才能比對
function dateKey11(value) {
  return value instanceof Date
    ? Utilities.formatDate(value, 'Asia/Taipei', 'yyyy-MM-dd')
    : String(value).trim();
}

// 找出明天舉辦的活動，以及狀態為「已報名」的人
function findReminders11() {
  const tomorrow = dateKey11(new Date(Date.now() + 24 * 3600 * 1000));
  const events = {};
  readSheet11('活動')
    .filter(e => dateKey11(e['日期']) === tomorrow)
    .forEach(e => { events[e['編號']] = e; });
  return readSheet11('報名')
    .filter(r => events[r['活動編號']] && r['狀態'] === '已報名')
    .map(r => ({
      email: r['Email'],
      name: r['姓名'],
      event: events[r['活動編號']]['名稱'],
      date: tomorrow,
      place: events[r['活動編號']]['地點'] || '另行通知',
    }));
}

// 只列出名單，不建立草稿
function previewDrafts11() {
  const list = findReminders11();
  console.log(`預計建立 ${list.length} 封草稿`);
  list.forEach(r => console.log(`${r.name}｜${r.event}｜${r.date}`));
}

// 每人建立一封 Gmail 草稿。重複執行會再建立一次
function draftReminders11() {
  const list = findReminders11();
  list.forEach(r => {
    const body = [
      `${r.name} 您好：`,
      '',
      `提醒您，明天（${r.date}）是「${r.event}」，地點：${r.place}。`,
      '期待與您見面！',
    ].join('\n');
    GmailApp.createDraft(r.email, `【活動提醒】${r.event}`, body);
  });
  console.log(`已建立 ${list.length} 封草稿，沒有寄出`);
}

// 每天早上 8 點左右執行。先移除舊的，重複執行也只會有一個
function setupTriggers11() {
  removeTriggers11();
  ScriptApp.newTrigger('draftReminders11')
    .timeBased().everyDays(1).atHour(8).create();
  console.log('已安裝每天早上 8 點的觸發器');
}

// 測試完請執行，避免每天產生草稿
function removeTriggers11() {
  const old = ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'draftReminders11');
  old.forEach(t => ScriptApp.deleteTrigger(t));
  console.log(`已移除 ${old.length} 個觸發器`);
}
