/**
 * 「觸發器與表單」 ｜ 用程式安裝、查看、移除觸發器
 *
 * 也可以手動設定：編輯器左側「⏰ 觸發條件」→「新增觸發條件」。
 * 用程式安裝的好處：可以重複執行、不會漏設，也方便分享給別人使用。
 */

// 安裝本單元需要的兩個觸發器（重複執行不會重複安裝）
function setupTriggers() {
  removeTriggersFor(['handleFormSubmit', 'dailySummary']); // 先移除舊的

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. 表單送出時 → handleFormSubmit
  ScriptApp.newTrigger('handleFormSubmit')
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();

  // 2. 每天早上 → dailySummary（實際執行時間會在該小時內的某個時間點）
  ScriptApp.newTrigger('dailySummary')
    .timeBased()
    .everyDays(1)
    .atHour(REG_CONFIG.summaryHour)
    .create();

  listTriggers();
}

// 列出目前專案的所有觸發器
function listTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  const names = triggers.map(t => `${t.getHandlerFunction()}（${t.getEventType()}）`);
  showResult(`目前共有 ${triggers.length} 個觸發器：${names.join('、') || '無'}`);
}

// 移除指定函式的觸發器
function removeTriggersFor(handlerNames) {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (handlerNames.indexOf(t.getHandlerFunction()) !== -1) {
      ScriptApp.deleteTrigger(t);
    }
  });
}

// 移除所有觸發器（練習結束時使用）
function removeAllTriggers() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  showResult('已移除所有觸發器');
}

// ===== 其他時間觸發器的寫法（參考用，需要時複製到自己的安裝函式）=====
//
// 每小時：
//   ScriptApp.newTrigger('函式名稱').timeBased().everyHours(1).create();
// 每 15 分鐘（只能用 1、5、10、15、30）：
//   ScriptApp.newTrigger('函式名稱').timeBased().everyMinutes(15).create();
// 每週一 9 點：
//   ScriptApp.newTrigger('函式名稱').timeBased()
//     .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).create();
// 指定時間執行一次（這裡是 24 小時後）：
//   ScriptApp.newTrigger('函式名稱').timeBased()
//     .at(new Date(Date.now() + 24 * 60 * 60 * 1000)).create();
