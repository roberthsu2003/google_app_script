/**
 * 「Apps Script 入門」 ｜ 課堂練習 A 參考程式：會議記錄範本
 * 每次執行，會新增一張「會議記錄_今天日期」工作表，格式都排好。
 *
 * 使用方式：選擇 createMeetingNote 後按「執行」。
 */

// 可以修改的設定：待辦事項的狀態選項、待辦事項要留幾列
const MEETING_STATUS = ['未開始', '進行中', '完成'];
const MEETING_TODO_ROWS = 5;

function createMeetingNote() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. 用今天日期組成工作表名稱
  const today = Utilities.formatDate(
    new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const sheetName = '會議記錄_' + today;

  // 2. 已經有同名工作表，就切換過去並結束（不重複建立）
  const oldSheet = ss.getSheetByName(sheetName);
  if (oldSheet) {
    ss.setActiveSheet(oldSheet);
    console.log('今天的會議記錄已經存在：' + sheetName);
    return;
  }

  // 3. 新增工作表
  const sheet = ss.insertSheet(sheetName);

  // 4. 準備上半部：每列兩格，左邊是項目，右邊留給你填
  const info = [
    ['會議主題', ''],
    ['日期', today],
    ['時間', ''],
    ['地點', ''],
    ['與會者', ''],
    ['議題', ''],
    ['', ''],
    ['', ''],
    ['決議', ''],
    ['', ''],
    ['', ''],
  ];
  sheet.getRange(1, 1, info.length, 2).setValues(info);

  // 5. 待辦事項表格：和上半部空一列
  const headerRow = info.length + 2;
  const header = [['項目', '負責人', '期限', '狀態']];
  sheet.getRange(headerRow, 1, 1, 4).setValues(header);

  // 6. 狀態欄加上下拉選單，先填入「未開始」
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(MEETING_STATUS)
    .build();
  sheet.getRange(headerRow + 1, 4, MEETING_TODO_ROWS, 1)
    .setDataValidation(rule)
    .setValue(MEETING_STATUS[0]);

  // 7. 格式：項目欄與待辦標題加粗、加底色，調整欄寬
  sheet.getRange(1, 1, info.length, 1)
    .setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(headerRow, 1, 1, 4)
    .setFontWeight('bold').setBackground('#d9ead3');
  sheet.setColumnWidth(1, 200);
  sheet.setColumnWidth(2, 300);

  console.log('已建立會議記錄：' + sheetName);
}
