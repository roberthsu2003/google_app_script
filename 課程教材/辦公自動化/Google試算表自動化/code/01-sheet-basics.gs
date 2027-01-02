/**
 * 「試算表自動化」 ｜ 範例 1：試算表基本操作
 * 先執行 00-sample-data.gs 的 createSampleData() 建立範例資料，再逐一執行下列函式。
 *
 * 試算表的階層：
 *   SpreadsheetApp（服務）→ Spreadsheet（整份試算表）→ Sheet（工作表）→ Range（範圍）
 */

// 1-1：取得試算表與工作表
function demoGetSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();   // 目前這份試算表
  console.log('試算表名稱：' + ss.getName());

  const sheets = ss.getSheets();                      // 所有工作表（陣列）
  sheets.forEach(function (sheet) {
    console.log('工作表：' + sheet.getName());
  });

  const salesSheet = ss.getSheetByName('業績');       // 依名稱取得工作表
  if (!salesSheet) {                                  // 找不到時說明原因，不往下做
    console.log('找不到「業績」工作表，請先執行 createSampleData，並確認名稱一字不差');
    return;
  }
  console.log('「業績」有 ' + salesSheet.getLastRow() + ' 列、' + salesSheet.getLastColumn() + ' 欄資料');
}

// 1-2：指定範圍的四種寫法
function demoGetRange() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('業績');

  const a = sheet.getRange('B2');           // 寫法 1：A1 表示法，單一儲存格
  const b = sheet.getRange('B2:E4');        // 寫法 2：A1 表示法，一個區塊
  const c = sheet.getRange(2, 2);           // 寫法 3：(列, 欄) → 第 2 列第 2 欄 = B2
  const d = sheet.getRange(2, 2, 3, 4);     // 寫法 4：(起始列, 起始欄, 幾列, 幾欄) → B2:E4

  console.log(a.getA1Notation()); // B2
  console.log(b.getA1Notation()); // B2:E4
  console.log(c.getA1Notation()); // B2
  console.log(d.getA1Notation()); // B2:E4

  // 最常用：整張表有資料的範圍
  console.log(sheet.getDataRange().getA1Notation()); // A1:E13
}

// 1-3：讀取資料 —— getValue（一格）與 getValues（一區，二維陣列）
function demoRead() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('業績');

  if (!sheet) {                            // 找不到時說明原因，不往下做
    console.log('找不到「業績」工作表，請先執行 createSampleData，並確認名稱一字不差');
    return;
  }

  const name = sheet.getRange('B2').getValue();
  console.log('B2 是：' + name); // 林志明

  const values = sheet.getDataRange().getValues();
  console.log('共 ' + values.length + ' 列（含標題）');
  console.log('標題列：' + values[0]);           // 員編,姓名,10月,11月,12月
  console.log('第一位業務：' + values[1]);        // 1,林志明,85,92,78
  console.log('王美玲的 12 月業績：' + values[3][4]); // 91
}

// 1-4：寫入資料 —— setValue（一格）、setValues（一區）、appendRow（加在最後）
function demoWrite() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('練習區') || ss.insertSheet('練習區'); // 沒有就建立

  sheet.clear();
  sheet.getRange('A1').setValue('單格寫入');

  // setValues：資料必須是二維陣列，而且大小要和範圍一樣（3 列 × 2 欄）
  const data = [
    ['品項', '價格'],
    ['A4 影印紙', 650],
    ['碳粉匣', 2200],
  ];
  sheet.getRange(3, 1, data.length, data[0].length).setValues(data);

  // appendRow：加在最後一列的下一列，參數是一維陣列
  sheet.appendRow(['白板筆', 180]);

  console.log('已寫入「練習區」');
}

// 1-5：格式設定
function demoFormat() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('練習區');
  if (!sheet) {
    console.log('請先執行 demoWrite');
    return;
  }
  sheet.getRange('A3:B3')
    .setFontWeight('bold')          // 粗體
    .setBackground('#fff2cc')       // 底色
    .setHorizontalAlignment('center'); // 置中
  sheet.getRange('B4:B6').setNumberFormat('$#,##0'); // 數字格式
  sheet.autoResizeColumns(1, 2);    // 自動調整欄寬
}
