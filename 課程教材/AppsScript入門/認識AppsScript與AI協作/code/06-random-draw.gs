/**
 * 「Apps Script 入門」 ｜ 挑戰題參考答案：隨機抽籤
 * 在 A1 輸入「名單」，A2 以下輸入姓名，執行 drawLots 後會隨機抽出一人寫在 D1。
 */

function drawLots() {
  const sheet = SpreadsheetApp.getActiveSheet();

  // 1. 找出最後一列有資料的位置
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    console.log('請先在 A2 以下輸入名單');
    return;
  }

  // 2. 讀取 A2 到最後一列（二維陣列，每列只有一格）
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();

  // 3. 轉成一維陣列，並去掉空白格
  const names = values
    .map(function (row) { return row[0]; })
    .filter(function (name) { return name !== ''; });

  if (names.length === 0) {
    console.log('名單是空的');
    return;
  }

  // 4. 產生 0 ～ names.length-1 之間的隨機整數
  const index = Math.floor(Math.random() * names.length);
  const winner = names[index];

  // 5. 寫入結果
  sheet.getRange('C1').setValue('抽中：');
  sheet.getRange('D1').setValue(winner).setFontWeight('bold').setFontColor('#cc0000');

  console.log(`共 ${names.length} 人，抽中第 ${index + 1} 位：${winner}`);
}
