/**
 * 「Apps Script 入門」 ｜ 實作 A：報價速查表
 * 這是用「prompts/01-first-program.md」的提示詞請 AI 產生、再整理過的參考答案。
 *
 * 情境：業務常被客戶問「買 20 個多少錢？」，每次都要拿計算機算單價 × 數量 × 折扣。
 * 這支程式把「商品 × 購買數量」的金額一次算好，做成一張速查表。
 *
 * 使用方式：在試算表中開啟 Apps Script，貼上程式，選擇 createQuoteTable 後按「執行」。
 * 注意：會覆蓋目前工作表左上角的內容，請在空白工作表中執行。
 */

// 商品清單：每一項是 [商品名稱, 單價]（改這裡就能換成你自己的商品）
const PRODUCTS = [
  ['A4 影印紙（箱）', 650],
  ['碳粉匣', 2200],
  ['無線滑鼠', 450],
  ['白板筆（盒）', 180],
  ['檔案夾（打）', 120],
];

// 購買數量，以及每個數量對應的折扣（兩個陣列的位置要一一對應）
const QUANTITIES = [1, 5, 10, 20, 50];
const DISCOUNTS  = [1, 1, 0.95, 0.9, 0.85]; // 10 個以上 95 折、20 個以上 9 折、50 個以上 85 折

function createQuoteTable() {
  // 1. 取得目前開啟的工作表
  const sheet = SpreadsheetApp.getActiveSheet();

  // 2. 準備一個空陣列，用來存放整張表（二維陣列）
  const table = [];

  // 3. 第一列：標題列（左上角寫說明，後面是各個購買數量）
  const header = ['商品 ＼ 數量'];
  for (let j = 0; j < QUANTITIES.length; j++) {
    header.push(QUANTITIES[j] + ' 個');
  }
  table.push(header);

  // 4. 外層迴圈：每一個商品產生一列
  for (let i = 0; i < PRODUCTS.length; i++) {
    const name = PRODUCTS[i][0];  // 商品名稱
    const price = PRODUCTS[i][1]; // 單價
    const row = [name];           // 每列第一格是商品名稱

    // 內層迴圈：每一個購買數量，算出 單價 × 數量 × 折扣
    for (let j = 0; j < QUANTITIES.length; j++) {
      const amount = Math.round(price * QUANTITIES[j] * DISCOUNTS[j]); // 四捨五入到整數
      row.push(amount);
    }
    table.push(row); // 把這一列加進表格
  }

  // 5. 一次把整張表寫入工作表（列數、欄數由陣列大小決定，不寫死）
  const rows = table.length;
  const cols = table[0].length;
  sheet.getRange(1, 1, rows, cols).setValues(table);

  // 6. 美化：標題列與商品欄加粗、上底色；金額加千分位；欄寬自動調整
  sheet.getRange(1, 1, 1, cols).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(1, 1, rows, 1).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(2, 2, rows - 1, cols - 1).setNumberFormat('#,##0').setHorizontalAlignment('right');
  sheet.autoResizeColumns(1, cols);

  console.log('報價速查表完成！共 ' + PRODUCTS.length + ' 項商品、' + QUANTITIES.length + ' 種數量');
}
