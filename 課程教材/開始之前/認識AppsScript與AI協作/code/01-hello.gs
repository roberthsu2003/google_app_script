/**
 * 「Apps Script 入門」 ｜ 範例 1：第一支程式
 * 用途：先讀取「訂單」並印出筆數，再把文字和時間寫進「工作表1」。
 *
 * 使用方式：
 *   1. 先在試算表建立「訂單」工作表
 *   2. 在上方函式選單選擇 countOrders，按「執行」
 *      → 第一次會要求授權，完成後「執行記錄」會印出筆數
 *   3. 改選 writeCheckTime，按「執行」
 *      → 「工作表1」的 A1、A2 會出現文字和時間
 */

// 範例 1-1：數一數訂單有幾筆（只讀取，不會改動資料）
function countOrders() {
  // 依名稱找到「訂單」工作表
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName('訂單');

  // 一次讀出整張表，第一列是標題，其他列是訂單
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const orders = values.slice(1);

  // 用標題的文字找到「付款狀態」在哪一欄
  const statusColumn = header.indexOf('付款狀態');

  // 只留下「未付款」的訂單
  const unpaidOrders = orders.filter(row => row[statusColumn] === '未付款');

  const total = orders.length;
  const unpaid = unpaidOrders.length;
  console.log('訂單總筆數：' + total + '，未付款：' + unpaid);
}

// 範例 1-2：把文字和時間寫進「工作表1」
function writeCheckTime() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName('工作表1');

  // 一次寫入兩格：A1 是文字，A2 是現在的日期時間
  sheet.getRange('A1:A2').setValues([
    ['訂單檢查完成'],
    [new Date()]
  ]);
}
