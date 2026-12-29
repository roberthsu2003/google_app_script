/**
 * 「Apps Script 入門」 ｜ 範例 1：第一支程式
 * 用途：確認 Apps Script 環境可以正常執行，並認識「執行記錄」與「授權」。
 *
 * 使用方式：
 *   1. 在上方函式選單選擇 hello，按「執行」→ 下方「執行記錄」會出現文字
 *   2. 選擇 helloSheet，按「執行」→ 第一次會要求授權，完成後 A1 會出現文字
 */

// 範例 1-1：在「執行記錄」印出文字（不需要授權）
function hello() {
  console.log('Hello, Apps Script!');
  console.log('今天是：' + new Date());
}

// 範例 1-2：把文字寫進目前的試算表（第一次執行需要授權）
function helloSheet() {
  // 取得「目前開啟的工作表」
  const sheet = SpreadsheetApp.getActiveSheet();

  // 在 A1 儲存格寫入文字
  sheet.getRange('A1').setValue('Hello, 這是程式寫入的文字！');

  // 在 A2 寫入目前時間
  sheet.getRange('A2').setValue(new Date());

  console.log('已寫入工作表：' + sheet.getName());
}
