/**
 * 「Web App 與 API 基礎」 ｜ 課堂練習 A 參考程式：同事分機查詢 API
 * 放在 unit05-practice 專案。同一個專案只能有一個 doGet，不要和其他題並存。
 *
 * 使用方式：先執行 createSampleDirectory 與 testSearch，再部署為 Web App。
 *   GET 網址?action=search&q=業務
 *   GET 網址?action=departments
 */

// 可以公開的欄位。私人手機不在清單中，所以永遠不會回傳
const PUBLIC_FIELDS = ['姓名', '部門', '職稱', '分機', 'Email'];

// 建立「通訊錄」與 10 筆虛構資料，並記住試算表 ID（已存在會清空重建）
function createSampleDirectory() {
  const rows = [
    ['姓名', '部門', '職稱', '分機', 'Email', '私人手機'],
    ['測試甲', '業務部', '經理', 101, 'a@example.com', '0900-000-001'],
    ['測試乙', '業務部', '專員', 102, 'b@example.com', '0900-000-002'],
    ['測試丙', '業務部', '專員', 103, 'c@example.com', '0900-000-003'],
    ['測試丁', '行政部', '經理', 201, 'd@example.com', '0900-000-004'],
    ['測試戊', '行政部', '專員', 202, 'e@example.com', '0900-000-005'],
    ['測試己', '資訊部', '經理', 301, 'f@example.com', '0900-000-006'],
    ['測試庚', '資訊部', '工程師', 302, 'g@example.com', '0900-000-007'],
    ['測試辛', '資訊部', '工程師', 303, 'h@example.com', '0900-000-008'],
    ['測試壬', '財務部', '經理', 401, 'i@example.com', '0900-000-009'],
    ['測試癸', '財務部', '專員', 402, 'j@example.com', '0900-000-010'],
  ];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('通訊錄');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('通訊錄');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);

  // Web App 在背景執行，之後依這個 ID 開啟試算表
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「通訊錄」，共 10 筆');
}

// 讀取通訊錄，只留下可以公開的欄位
function readDirectory() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 createSampleDirectory');
  const values = SpreadsheetApp.openById(id)
    .getSheetByName('通訊錄').getDataRange().getValues();
  const header = values[0];
  return values.slice(1).map(row => {
    const person = {};
    PUBLIC_FIELDS.forEach(name => person[name] = row[header.indexOf(name)]);
    return person;
  });
}

// 依姓名或部門搜尋
function searchDirectory(q) {
  const keyword = String(q || '').trim();
  if (keyword === '') throw new Error('請輸入關鍵字，例如 ?action=search&q=業務');
  const found = readDirectory().filter(person =>
    person['姓名'].includes(keyword) || person['部門'].includes(keyword));
  if (found.length === 0) throw new Error(`找不到「${keyword}」，請換一個姓名或部門`);
  return found;
}

// 列出不重複的部門
function listDepartments() {
  return [...new Set(readDirectory().map(person => person['部門']))];
}

// 收到 GET 請求時執行
function doGet(e) {
  const params = (e && e.parameter) || {};
  let result;
  try {
    if (params.action === 'search') {
      result = { ok: true, data: searchDirectory(params.q) };
    } else if (params.action === 'departments') {
      result = { ok: true, data: listDepartments() };
    } else {
      throw new Error('action 請使用 search 或 departments');
    }
  } catch (err) {
    result = { ok: false, error: err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// 不用部署就能測試：模擬 5 種請求
function testSearch() {
  [
    { action: 'search', q: '業務' },
    { action: 'search', q: '不存在' },
    { action: 'search', q: '' },
    { action: 'departments' },
    {},
  ].forEach(parameter => {
    console.log(JSON.stringify(parameter));
    console.log(doGet({ parameter: parameter }).getContent());
  });
}
