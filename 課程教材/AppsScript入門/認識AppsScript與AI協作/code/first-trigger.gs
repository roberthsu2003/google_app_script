/**
 * 「Apps Script 入門」｜ 第一個觸發器
 * 貼到「程式入門練習」綁定專案的 first-trigger.gs 中使用。
 * 測試完一定要執行 stopClock，否則每分鐘都會執行一次。
 */

// 記錄現在的時間和未付款筆數。由觸發器執行，也可以自己按執行
function recordTime() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 數一數「訂單」有幾筆未付款
  const orders = ss.getSheetByName('訂單').getDataRange().getValues();
  const statusColumn = orders[0].indexOf('付款狀態');
  const unpaid = orders.filter(row => row[statusColumn] === '未付款').length;

  // 第一次執行時，建立「觸發紀錄」並寫上標題
  let logSheet = ss.getSheetByName('觸發紀錄');
  if (!logSheet) {
    logSheet = ss.insertSheet('觸發紀錄');
    logSheet.appendRow(['執行時間', '未付款筆數']);
    logSheet.getRange('A:A').setNumberFormat('yyyy/mm/dd hh:mm:ss');
  }

  // 在最下面加一列
  logSheet.appendRow([new Date(), unpaid]);
}

// 建立觸發器：每分鐘執行一次 recordTime
function startClock() {
  stopClock(); // 先移除舊的，按很多次也只會有一個

  ScriptApp.newTrigger('recordTime')
    .timeBased()
    .everyMinutes(1)
    .create();

  console.log('已開始，每分鐘記錄一次');
}

// 移除觸發器：只移除 recordTime 的，不動別的觸發器
function stopClock() {
  let count = 0;
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'recordTime') {
      ScriptApp.deleteTrigger(trigger);
      count += 1;
    }
  });
  console.log('已移除 ' + count + ' 個觸發器');
}
