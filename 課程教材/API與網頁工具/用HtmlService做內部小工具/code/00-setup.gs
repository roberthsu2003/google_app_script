/**
 * 「HtmlService 內部工具」 ｜ 建立「用品」與「領用紀錄」
 *
 * 網頁可以呼叫專案中名稱沒有底線結尾的函式，
 * 所以 setup05A 遇到已有的工作表就停止，避免資料被清空。
 */
function setup05A() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('用品') || ss.getSheetByName('領用紀錄')) {
    throw new Error('已經有「用品」或「領用紀錄」，不會重建。要重來時，先自己刪除這兩個工作表');
  }

  const write = (name, rows) => {
    const sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  };
  write('用品', [
    ['編號', '名稱', '單位', '庫存', '安全庫存'],
    ['S001', '原子筆', '支', 20, 10],
    ['S002', '影印紙', '包', 5, 3],
    ['S003', '便利貼', '本', 12, 5],
    ['S004', '資料夾', '個', 1, 5],
    ['S005', '膠帶', '捲', 0, 2],
  ]);
  write('領用紀錄', [['時間', '用品編號', '名稱', '數量', '領用人']]);

  // 記住試算表 ID，網頁執行時用它開啟同一份試算表
  PropertiesService.getScriptProperties()
    .setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已建立「用品」5 項與「領用紀錄」');
}

// 名稱以底線結尾，網頁不能直接呼叫
function getSheet_(name) {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 setup05A');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(name);
  if (!sheet) throw new Error(`找不到「${name}」工作表`);
  return sheet;
}
