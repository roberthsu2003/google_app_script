/**
 * 單元 01 ｜ 實作 A：九九乘法表
 * 這是用「prompts/01-first-program.md」的提示詞請 AI 產生、再整理過的參考答案。
 *
 * 使用方式：在試算表中開啟 Apps Script，貼上程式，選擇 createTable 後按「執行」。
 * 注意：會覆蓋目前工作表 A1:J10 的內容，請在空白工作表中執行。
 */

function createTable() {
  // 1. 取得目前開啟的工作表
  const sheet = SpreadsheetApp.getActiveSheet();

  // 2. 準備一個空陣列，用來存放整張表（二維陣列）
  const table = [];

  // 3. 第一列：標題列（左上角留空，後面是 1～9）
  const header = [''];
  for (let j = 1; j <= 9; j++) {
    header.push(j);
  }
  table.push(header);

  // 4. 外層迴圈：i 從 1 到 9，每一次產生一列
  for (let i = 1; i <= 9; i++) {
    const row = [i]; // 每列第一格是 i
    // 內層迴圈：j 從 1 到 9，算出 i × j
    for (let j = 1; j <= 9; j++) {
      row.push(i * j);
    }
    table.push(row); // 把這一列加進表格
  }

  // 5. 一次把整張表寫入工作表（10 列 × 10 欄）
  sheet.getRange(1, 1, table.length, table[0].length).setValues(table);

  // 6. 美化：標題列與標題欄加粗、上底色，全部置中
  sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(1, 1, 10, 1).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(1, 1, 10, 10).setHorizontalAlignment('center');

  console.log('九九乘法表完成！');
}
