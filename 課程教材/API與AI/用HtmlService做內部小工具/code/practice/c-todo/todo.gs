/**
 * 「HtmlService 內部工具」 ｜ 課堂練習 C 參考程式：個人待辦清單
 * 和同資料夾的 index.html 一起放進 unit05A-practice/gs。先執行 setupTodo。
 * 部署時「誰可以存取」選「只有我自己」。
 */
// 建立工作表並記住試算表 ID。已有資料時停止，不會清空
function setupTodo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('待辦')) {
    throw new Error('已經有「待辦」，不會重建');
  }
  const sheet = ss.insertSheet('待辦');
  // 全部使用純文字格式，日期和時間才不會被自動轉換
  sheet.getRange(1, 1, sheet.getMaxRows(), 4).setNumberFormat('@');
  sheet.getRange(1, 1, 1, 4).setValues([['編號', '事項', '到期日', '完成']]).setFontWeight('bold');
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「待辦」');
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('我的待辦清單')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 列出未完成的事項，到期日早的排前面，過期的加上 late: true
function listTodos() {
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  return getSheet_().getDataRange().getDisplayValues().slice(1)
    .filter(row => row[0] && row[3] !== '是')
    .map(([id, title, due]) => ({ 編號: id, 事項: title, 到期日: due, late: due < today }))
    .sort((a, b) => a['到期日'].localeCompare(b['到期日']));
}

// 新增待辦。data 範例：{ title: '寄報價單', due: '2027-01-05' }
function addTodo(data) {
  const title = checkText_(data && data.title, '事項', 50);
  const due = String((data && data.due) || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error('請選擇到期日');
  return withLock_(() => {
    const sheet = getSheet_();
    const id = 'T' + String(sheet.getLastRow()).padStart(3, '0');
    addRow_([id, title, due, '']);
    return `已新增：${title}`;
  });
}

// 標記完成，資料仍留在試算表
function finishTodo(id) {
  return withLock_(() => {
    const sheet = getSheet_();
    const rows = sheet.getDataRange().getDisplayValues();
    const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
    if (index === -1) throw new Error('找不到待辦：' + id);
    sheet.getRange(index + 1, 4).setValue('是');
    return `已完成：${rows[index][1]}`;
  });
}

// 名稱以底線結尾，網頁不能直接呼叫
function getSheet_() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 setupTodo');
  return SpreadsheetApp.openById(id).getSheetByName('待辦');
}

// 在最後一列下方新增資料，沿用純文字格式
function addRow_(values) {
  const sheet = getSheet_();
  sheet.getRange(sheet.getLastRow() + 1, 1, 1, values.length).setValues([values]);
}

// 檢查文字欄位：必填、長度，以及會被當成公式的開頭
function checkText_(value, label, max) {
  const text = String(value || '').trim();
  if (!text) throw new Error(`請填寫${label}`);
  if (text.length > max) throw new Error(`${label}請在 ${max} 個字以內`);
  if (/^[=+\-@]/.test(text)) throw new Error(`${label}不能以 =、+、-、@ 開頭`);
  return text;
}

// 一次只讓一個人寫入
function withLock_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const result = work();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}
