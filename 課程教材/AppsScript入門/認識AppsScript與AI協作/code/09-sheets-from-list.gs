/**
 * 「Apps Script 入門」 ｜ 課堂練習 C 參考程式：依名單批次建立工作表
 * 讀取「名單」工作表 A2 以下的名稱，每個名稱各建立一張工作表。
 *
 * 使用方式：選擇 createSheetsFromList 後按「執行」。
 * 還沒有「名單」工作表時，會先建立並放入 3 個範例名稱。
 */

// 可以修改的設定：每張新工作表的標題
const LIST_HEADERS = ['日期', '項目', '金額', '備註'];

function createSheetsFromList() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. 取得「名單」工作表，不存在就先建立
  let listSheet = ss.getSheetByName('名單');
  if (!listSheet) {
    listSheet = ss.insertSheet('名單');
    listSheet.getRange(1, 1, 4, 1).setValues([
      ['名稱'], ['測試客戶甲'], ['測試客戶乙'], ['測試客戶丙'],
    ]);
  }

  // 2. 確認 A2 以下有資料
  const lastRow = listSheet.getLastRow();
  if (lastRow < 2) {
    console.log('請先在「名單」工作表 A2 以下輸入名稱');
    return;
  }

  // 3. 一次讀取所有名稱（二維陣列，每列只有一格）
  const values = listSheet.getRange(2, 1, lastRow - 1, 1).getValues();

  // 4. 逐一處理每個名稱
  let created = 0;
  let skipped = 0;
  for (const row of values) {
    const name = String(row[0]).trim(); // 轉成文字，去掉前後空白

    if (name === '') continue; // 空白列：直接看下一列

    if (ss.getSheetByName(name)) {
      skipped = skipped + 1; // 已經有同名工作表：跳過
      continue;
    }

    const sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, LIST_HEADERS.length)
      .setValues([LIST_HEADERS])
      .setFontWeight('bold')
      .setBackground('#cfe2f3');
    created = created + 1;
  }

  // 5. 印出結果
  console.log(`新增 ${created} 張、跳過 ${skipped} 張`);
}
