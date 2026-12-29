/**
 * 「試算表自動化」 ｜ 範例 5：為什麼要「批次讀寫」？
 * 兩個函式都寫入 200 列資料，比較執行時間（看執行記錄）。
 * 一般結果：一格一格寫要數十秒，批次寫入不到 1 秒。
 */

const TEST_ROWS = 200;

// ❌ 慢：每一格都呼叫一次 setValue（和 Google 伺服器來回 400 次）
function slowWrite() {
  const sheet = getTestSheet();
  const start = Date.now();
  for (let i = 1; i <= TEST_ROWS; i++) {
    sheet.getRange(i, 1).setValue('第 ' + i + ' 列');
    sheet.getRange(i, 2).setValue(i * 10);
  }
  console.log('一格一格寫入：' + (Date.now() - start) + ' 毫秒');
}

// ✅ 快：先在程式裡組好二維陣列，再一次 setValues（只來回 1 次）
function fastWrite() {
  const sheet = getTestSheet();
  const start = Date.now();
  const data = [];
  for (let i = 1; i <= TEST_ROWS; i++) {
    data.push(['第 ' + i + ' 列', i * 10]);
  }
  sheet.getRange(1, 1, data.length, 2).setValues(data);
  console.log('批次寫入：' + (Date.now() - start) + ' 毫秒');
}

function getTestSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('效能測試') || ss.insertSheet('效能測試');
  sheet.clear();
  return sheet;
}
