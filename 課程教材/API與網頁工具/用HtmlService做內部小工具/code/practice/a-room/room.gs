/**
 * 「HtmlService 內部工具」 ｜ 課堂練習 A 參考程式：會議室借用登記
 * 和同資料夾的 index.html 一起放進 unit05A-practice/gs。先執行 setupRoom。
 */
const ROOMS = ['大會議室', '小會議室'];

// 建立工作表並記住試算表 ID。已有資料時停止，不會清空
function setupRoom() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('借用紀錄')) {
    throw new Error('已經有「借用紀錄」，不會重建');
  }
  const sheet = ss.insertSheet('借用紀錄');
  // 全部使用純文字格式，日期和時間才不會被自動轉換
  sheet.getRange(1, 1, sheet.getMaxRows(), 5).setNumberFormat('@');
  sheet.getRange(1, 1, 1, 5).setValues([['日期', '開始', '結束', '會議室', '借用人']]).setFontWeight('bold');
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「借用紀錄」');
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('會議室借用登記')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 列出某一天的借用，依會議室和時間排列
function listBookings(date) {
  return getSheet_().getDataRange().getDisplayValues().slice(1)
    .filter(row => row[0] === date)
    .map(([, start, end, room, person]) => ({
      開始: start, 結束: end, 會議室: room, 借用人: person,
    }))
    .sort((a, b) => (a['會議室'] + a['開始']).localeCompare(b['會議室'] + b['開始']));
}

// 新增借用。data 範例：
// { date: '2027-01-05', start: '09:00', end: '10:00', room: '大會議室', person: '測試甲' }
function addBooking(data) {
  const { date, start, end, room } = data || {};
  const person = checkText_(data && data.person, '借用人', 20);
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('請選擇日期');
  if (date < today) throw new Error('不能登記過去的日期');
  if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) {
    throw new Error('請選擇開始和結束時間');
  }
  if (start >= end) throw new Error('結束時間要晚於開始時間');
  if (!ROOMS.includes(room)) throw new Error('請選擇會議室');

  return withLock_(() => {
    // 開始早於對方結束，而且結束晚於對方開始，就是時間重疊
    const hit = listBookings(date).find(item =>
      item['會議室'] === room && start < item['結束'] && end > item['開始']);
    if (hit) {
      throw new Error(`${room} ${hit['開始']}～${hit['結束']} 已由${hit['借用人']}借用`);
    }
    addRow_([date, start, end, room, person]);
    return `已登記：${date} ${start}～${end} ${room}`;
  });
}

// 名稱以底線結尾，網頁不能直接呼叫
function getSheet_() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 setupRoom');
  return SpreadsheetApp.openById(id).getSheetByName('借用紀錄');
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
