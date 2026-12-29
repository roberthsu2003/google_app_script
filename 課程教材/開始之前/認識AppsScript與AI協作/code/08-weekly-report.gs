/**
 * 「Apps Script 入門」 ｜ 課堂練習 B 參考程式：週報範本
 * 每次執行，會新增「第N週週報」工作表，自動填好本週一到週五的日期。
 *
 * 使用方式：選擇 createWeeklyReport 後按「執行」。
 */

// 可以修改的設定：從週一開始要列出幾天（5 是到週五，6 是到週六）
const REPORT_DAYS = 5;
const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

function createWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. 算出本週一和週次，組成工作表名稱
  const monday = getMonday(new Date());
  const sheetName = '第' + getWeekNumber(monday) + '週週報';

  // 2. 已經有同名工作表，就結束（不重複建立）
  if (ss.getSheetByName(sheetName)) {
    console.log('本週的週報已經存在：' + sheetName);
    return;
  }

  // 3. 準備資料：標題列 + 每天一列
  const rows = [['日期', '本日完成事項', '遇到的問題', '明日計畫']];
  for (let i = 0; i < REPORT_DAYS; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i); // 週一加 i 天
    const text = Utilities.formatDate(
      day, Session.getScriptTimeZone(), 'MM/dd');
    rows.push([text + ' 星期' + WEEKDAY_NAMES[day.getDay()], '', '', '']);
  }

  // 4. 空一列，再加三個區塊
  rows.push(['', '', '', '']);
  const blockRow = rows.length + 1; // 第一個區塊在第幾列
  rows.push(['本週重點成果', '', '', '']);
  rows.push(['下週計畫', '', '', '']);
  rows.push(['需要主管協助的事項', '', '', '']);

  // 5. 新增工作表，一次寫入
  const sheet = ss.insertSheet(sheetName);
  sheet.getRange(1, 1, rows.length, 4).setValues(rows);

  // 6. 格式：標題加粗上色、凍結第一列、調整欄寬
  sheet.getRange(1, 1, 1, 4)
    .setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(blockRow, 1, 3, 1)
    .setFontWeight('bold').setBackground('#d9ead3');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 160);
  sheet.setColumnWidths(2, 3, 240);

  console.log('已建立週報：' + sheetName);
}

// 輸入任何一天，輸出那一週的星期一
function getMonday(date) {
  // getDay()：星期日是 0、星期一是 1……星期六是 6
  const daysFromMonday = (date.getDay() + 6) % 7;
  return new Date(
    date.getFullYear(), date.getMonth(), date.getDate() - daysFromMonday);
}

// 輸入星期一，輸出是今年第幾週
// 規則：一週從星期一開始，1 月 4 日所在的那一週是第 1 週
function getWeekNumber(monday) {
  // 這一週的星期四在哪一年，這一週就算哪一年
  const thursday = new Date(monday);
  thursday.setDate(monday.getDate() + 3);
  const firstMonday = getMonday(new Date(thursday.getFullYear(), 0, 4));
  const days = Math.round((monday - firstMonday) / (24 * 60 * 60 * 1000));
  return days / 7 + 1;
}
