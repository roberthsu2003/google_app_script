/**
 * 「Apps Script 入門」 ｜ 實作 B：今日待辦清單範本
 * 每次執行，會新增一張以「今天日期」命名的工作表，內含時段、勾選框與格式。
 *
 * 使用方式：選擇 createTodayTodo 後按「執行」。
 */

// 可以修改的設定：每天的時段
const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

function createTodayTodo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. 用今天日期當作工作表名稱，例如 2026-12-05
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');

  // 2. 如果今天的工作表已經存在，就不要重複建立
  if (ss.getSheetByName(today)) {
    console.log('今天的待辦清單已經存在：' + today);
    return; // 結束函式
  }

  // 3. 新增工作表
  const sheet = ss.insertSheet(today);

  // 4. 準備資料：標題列 + 每個時段一列
  const rows = [['完成', '時間', '事項', '備註']];
  TIME_SLOTS.forEach(function (time) {
    rows.push([false, time, '', '']);
  });

  // 5. 一次寫入
  sheet.getRange(1, 1, rows.length, 4).setValues(rows);

  // 6. 第 A 欄（標題以外）變成勾選框
  sheet.getRange(2, 1, TIME_SLOTS.length, 1).insertCheckboxes();

  // 7. 格式：標題加粗上色、凍結第一列、調整欄寬
  sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#d9ead3');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(3, 300); // 事項欄寬一點
  sheet.setColumnWidth(4, 200);

  console.log('已建立今日待辦清單：' + today);
}
