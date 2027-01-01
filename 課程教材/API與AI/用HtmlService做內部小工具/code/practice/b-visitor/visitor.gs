/**
 * 「HtmlService 內部工具」 ｜ 課堂練習 B 參考程式：訪客登記
 * 和同資料夾的 index.html 一起放進 unit05A-practice/gs。先執行 setupVisitor。
 */
// 建立工作表並記住試算表 ID。已有資料時停止，不會清空
function setupVisitor() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('訪客紀錄')) {
    throw new Error('已經有「訪客紀錄」，不會重建');
  }
  const sheet = ss.insertSheet('訪客紀錄');
  // 全部使用純文字格式，日期和時間才不會被自動轉換
  sheet.getRange(1, 1, sheet.getMaxRows(), 5).setNumberFormat('@');
  sheet.getRange(1, 1, 1, 5).setValues([['編號', '進場時間', '離場時間', '訪客', '拜訪對象']]).setFontWeight('bold');
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「訪客紀錄」');
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('訪客登記')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function now_() {
  return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm');
}

// 只列出還沒離場的訪客
function listVisitors() {
  return getSheet_().getDataRange().getDisplayValues().slice(1)
    .filter(row => row[0] && !row[2])
    .map(([id, enter, , visitor, host]) => ({
      編號: id, 進場時間: enter, 訪客: visitor, 拜訪對象: host,
    }));
}

// 登記進場。data 範例：{ visitor: '訪客甲', host: '測試乙' }
function checkIn(data) {
  const visitor = checkText_(data && data.visitor, '訪客', 20);
  const host = checkText_(data && data.host, '拜訪對象', 20);
  return withLock_(() => {
    const sheet = getSheet_();
    const id = 'V' + String(sheet.getLastRow()).padStart(3, '0');
    addRow_([id, now_(), '', visitor, host]);
    return `${visitor}已進場，編號 ${id}`;
  });
}

// 登記離場。已離場的不能再登記一次
function checkOut(id) {
  return withLock_(() => {
    const sheet = getSheet_();
    const rows = sheet.getDataRange().getDisplayValues();
    const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
    if (index === -1) throw new Error('找不到訪客：' + id);
    if (rows[index][2]) throw new Error('這位訪客已經離場');
    sheet.getRange(index + 1, 3).setValue(now_());
    return `${rows[index][3]}已離場`;
  });
}

// 名稱以底線結尾，網頁不能直接呼叫
function getSheet_() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 setupVisitor');
  return SpreadsheetApp.openById(id).getSheetByName('訪客紀錄');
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
