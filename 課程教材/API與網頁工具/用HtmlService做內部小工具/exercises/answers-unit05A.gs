/**
 * 「HtmlService 內部工具」 ｜ 練習題 C 參考答案
 * 複製到 unit05A/gs 使用。C1 只改 index.html，寫在 answers.md。
 */

// C2：歸還用品，庫存加回去，紀錄的數量寫成負數
function returnSupply(data) {
  const { id, qty, person } = checkRequest_(data);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_('用品');
    const rows = sheet.getDataRange().getValues();
    const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
    if (index === -1) throw new Error('找不到用品：' + id);
    const [, name, unit, stock] = rows[index];
    sheet.getRange(index + 1, 4).setValue(stock + qty);
    getSheet_('領用紀錄').appendRow([new Date(), id, name, -qty, person]);
    SpreadsheetApp.flush();
    return `已歸還：${name} ${qty} ${unit}，現在有 ${stock + qty} ${unit}`;
  } finally {
    lock.releaseLock();
  }
}

// C3：在試算表的選單開啟同一個網頁，不需要部署
function onOpen() {
  SpreadsheetApp.getUi().createMenu('用品管理')
    .addItem('開啟領用登記', 'openSupplyDialog')
    .addToUi();
}

function openSupplyDialog() {
  const page = HtmlService.createHtmlOutputFromFile('index')
    .setWidth(560).setHeight(640);
  SpreadsheetApp.getUi().showModalDialog(page, '辦公用品領用登記');
}
