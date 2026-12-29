/**
 * 「Web App 與 API 基礎」 ｜ 課堂練習 C 參考程式：簡易打卡 API
 * 放在 unit05-practice 專案。同一個專案只能有一個 doGet 與 doPost，不要和其他題並存。
 *
 * 使用方式：先執行 createSampleStaff、testPunch、testToday，再部署為 Web App。
 *   POST 網址  { "action": "punch", "id": "S001", "code": "482913", "type": "in" }
 *   GET  網址?action=today
 *
 * 打卡碼放在 POST 的內容，不放在 GET 網址。網址會留在瀏覽紀錄，
 * 也容易被截圖或轉傳，打卡碼就會外洩。
 */

const PUNCH_TYPES = { in: '上班', out: '下班' };

// 建立「員工」與「打卡紀錄」，並記住試算表 ID（已存在會清空重建）
function createSampleStaff() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const write = (name, rows) => {
    let sheet = ss.getSheetByName(name);
    if (sheet) sheet.clear(); else sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, rows.length, rows[0].length)
      .setNumberFormat('@') // 純文字，避免打卡碼開頭的 0 消失
      .setValues(rows);
  };
  write('員工', [
    ['員工編號', '姓名', '打卡碼'],
    ['S001', '測試甲', '482913'],
    ['S002', '測試乙', '075621'],
    ['S003', '測試丙', '936408'],
    ['S004', '測試丁', '214785'],
    ['S005', '測試戊', '650392'],
  ]);
  write('打卡紀錄', [['日期', '時間', '員工編號', '姓名', '類別']]);
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「員工」5 位與「打卡紀錄」');
}

// Web App 在背景執行，依已儲存的 ID 開啟試算表
function getPunchSheet(name) {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 createSampleStaff');
  return SpreadsheetApp.openById(id).getSheetByName(name);
}

// 台北時區的現在時間
function taipeiNow(pattern) {
  return Utilities.formatDate(new Date(), 'Asia/Taipei', pattern);
}

// 今天的打卡紀錄
function readTodayPunches() {
  const today = taipeiNow('yyyy-MM-dd');
  return getPunchSheet('打卡紀錄').getDataRange().getValues().slice(1)
    .filter(row => row[0] === today)
    .map(row => ({ time: row[1], id: row[2], label: row[4] }));
}

// 打卡：先核對身分，再檢查今天是否打過
function punch(id, code, type) {
  const label = PUNCH_TYPES[type];
  if (!label) throw new Error("type 請使用 'in' 或 'out'");
  const staff = getPunchSheet('員工').getDataRange().getValues().slice(1)
    .find(row => row[0] === id && String(row[2]) === String(code));
  // 不說明是編號還是打卡碼錯，避免別人逐一猜測
  if (!staff) throw new Error('員工編號或打卡碼錯誤');

  // 鎖定：連按兩次時一筆一筆處理，避免重複寫入
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const done = readTodayPunches().find(p => p.id === id && p.label === label);
    if (done) {
      return { 姓名: staff[1], 類別: label, 時間: done.time, 說明: '今天已打過卡' };
    }
    const time = taipeiNow('HH:mm');
    const sheet = getPunchSheet('打卡紀錄');
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, 5)
      .setNumberFormat('@')
      .setValues([[taipeiNow('yyyy-MM-dd'), time, id, staff[1], label]]);
    SpreadsheetApp.flush(); // 確定資料已寫入，才輪到下一筆
    return { 姓名: staff[1], 類別: label, 時間: time, 說明: '打卡成功' };
  } finally {
    lock.releaseLock();
  }
}

// 今天每位員工的上下班時間，不包含打卡碼
function listToday() {
  const punches = readTodayPunches();
  const find = (id, label) => {
    const record = punches.find(p => p.id === id && p.label === label);
    return record ? record.time : '';
  };
  return getPunchSheet('員工').getDataRange().getValues().slice(1)
    .map(([id, name]) => ({
      員工編號: id, 姓名: name, 上班: find(id, '上班'), 下班: find(id, '下班'),
    }));
}

// 共用的回應格式：執行 action，成功或失敗都包成 JSON
function respond(action) {
  let result;
  try {
    result = { ok: true, data: action() };
  } catch (err) {
    result = { ok: false, error: err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  return respond(() => {
    if (params.action === 'today') return listToday();
    throw new Error('action 請使用 today');
  });
}

function doPost(e) {
  return respond(() => {
    const body = JSON.parse(e.postData.contents);
    if (body.action !== 'punch') throw new Error('action 請使用 punch');
    return punch(body.id, body.code, body.type);
  });
}

// ===== 不用部署就能測試 =====
function testPunch() {
  [
    { action: 'punch', id: 'S001', code: '000000', type: 'in' },
    { action: 'punch', id: 'S001', code: '482913', type: 'in' },
    { action: 'punch', id: 'S001', code: '482913', type: 'in' },
    { action: 'punch', id: 'S002', code: '075621', type: 'in' },
    { action: 'punch', id: 'S001', code: '482913', type: 'out' },
  ].forEach(body => {
    const e = { postData: { contents: JSON.stringify(body) } };
    console.log(doPost(e).getContent());
  });
}

function testToday() {
  console.log(doGet({ parameter: { action: 'today' } }).getContent());
}
