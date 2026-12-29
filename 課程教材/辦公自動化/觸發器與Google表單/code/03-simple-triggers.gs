/**
 * 「觸發器與表單」 ｜ 簡單觸發器：onOpen 與 onEdit
 *
 * 簡單觸發器只要「函式名稱」正確就會自動執行，不需要設定。
 * 限制：不能做需要授權的事（例如寄信），執行時間最多 30 秒。
 */

// 試算表開啟時：建立「報名系統」選單
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('報名系統')
    .addItem('① 建立報名表單', 'createRegistrationForm')
    .addItem('② 安裝觸發器', 'setupTriggers')
    .addSeparator()
    .addItem('顯示表單網址', 'showFormUrl')
    .addItem('立即寄送每日彙整', 'dailySummary')
    .addItem('建立待辦事項範例（onEdit）', 'createTodoSheet')
    .addSeparator()
    .addItem('列出觸發器', 'listTriggers')
    .addItem('移除所有觸發器', 'removeAllTriggers')
    .addToUi();
}

/**
 * 儲存格被編輯時自動執行。
 * 事件物件 e 包含：
 *   e.range    被編輯的範圍
 *   e.value    新的值（只編輯一格時）
 *   e.oldValue 原本的值（只編輯一格時）
 *   e.source   這份試算表
 */
function onEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== '待辦事項') return; // 只處理「待辦事項」工作表
  if (e.range.getColumn() !== 2) return;      // 只處理第 2 欄「狀態」
  if (e.range.getRow() === 1) return;         // 標題列不處理

  // 在右邊一格（更新時間）寫入現在時間
  e.range.offset(0, 1).setValue(new Date());

  // 狀態改成「完成」時整列變綠色，其他狀態恢復白色
  const rowRange = sheet.getRange(e.range.getRow(), 1, 1, 3);
  rowRange.setBackground(e.value === '完成' ? '#d9ead3' : null);
}

// 建立 onEdit 練習用的工作表
function createTodoSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('待辦事項');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('待辦事項');

  sheet.getRange(1, 1, 4, 3).setValues([
    ['事項', '狀態', '更新時間'],
    ['準備講義', '', ''],
    ['租借場地', '', ''],
    ['寄送邀請', '', ''],
  ]);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#cfe2f3');
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(['未開始', '進行中', '完成']).build();
  sheet.getRange('B2:B20').setDataValidation(rule);
  sheet.getRange('C2:C20').setNumberFormat('yyyy-mm-dd hh:mm');
  sheet.setColumnWidth(3, 150);
  showResult('已建立「待辦事項」，試著修改 B 欄的狀態');
}
