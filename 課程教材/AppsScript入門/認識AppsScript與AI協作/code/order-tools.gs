/**
 * 「Apps Script 入門」｜ 實作 A：一鍵整理訂單與業績總表（自訂選單）
 * 貼到「程式入門練習」綁定專案的 order-tools.gs 中使用。
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('訂單工具')
    .addItem('整理訂單並產出業績總表', 'buildSalesSummary')
    .addToUi();
}

function buildSalesSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const orderSheet = ss.getSheetByName('訂單');
  if (!orderSheet) {
    SpreadsheetApp.getUi().alert('找不到「訂單」工作表，請先確認工作表名稱。');
    return;
  }

  const lastRow = orderSheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert('「訂單」工作表目前沒有資料。');
    return;
  }

  // 一次讀取 A 到 I 欄（含標題列）
  const values = orderSheet.getRange(1, 1, lastRow, 9).getValues();
  const header = values[0];

  const salesIdx = header.indexOf('業務姓名');
  const qtyIdx = header.indexOf('數量');
  const priceIdx = header.indexOf('單價');
  const statusIdx = header.indexOf('付款狀態');
  if ([salesIdx, qtyIdx, priceIdx, statusIdx].includes(-1)) {
    SpreadsheetApp.getUi().alert('缺少必要欄位：業務姓名、數量、單價或付款狀態。');
    return;
  }

  // I 欄標題補上「小計」
  const subtotals = [['小計']];
  const rowColors = [];
  const summaryMap = {};

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const sales = String(row[salesIdx] || '未填寫').trim();
    const qty = Number(row[qtyIdx]) || 0;
    const price = Number(row[priceIdx]) || 0;
    const status = String(row[statusIdx] || '').trim();
    const subtotal = qty * price;

    subtotals.push([subtotal]);

    // 未付款整列標淺紅色，已付款清回白色
    const bgColor = status === '未付款' ? '#f4cccc' : '#ffffff';
    rowColors.push(new Array(9).fill(bgColor));

    if (!summaryMap[sales]) {
      summaryMap[sales] = { paid: 0, unpaid: 0 };
    }
    if (status === '已付款') {
      summaryMap[sales].paid += subtotal;
    } else if (status === '未付款') {
      summaryMap[sales].unpaid += subtotal;
    }
  }

  // 批次寫回 I 欄小計與整列底色
  orderSheet.getRange(1, 9, subtotals.length, 1).setValues(subtotals);
  orderSheet.getRange(2, 1, rowColors.length, 9).setBackgrounds(rowColors);

  // 整理「業績彙總」資料並依總業績由高到低排序
  const summaryRows = Object.keys(summaryMap).map(name => {
    const paid = summaryMap[name].paid;
    const unpaid = summaryMap[name].unpaid;
    return [name, paid, unpaid, paid + unpaid];
  });
  summaryRows.sort((a, b) => b[3] - a[3]);

  let summarySheet = ss.getSheetByName('業績彙總');
  if (!summarySheet) {
    summarySheet = ss.insertSheet('業績彙總');
  } else {
    summarySheet.clear();
  }

  const output = [['業務姓名', '已付款金額', '未付款金額', '總業績'], ...summaryRows];
  summarySheet.getRange(1, 1, output.length, 4).setValues(output);
  summarySheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#cfe2f3');
  if (summaryRows.length > 0) {
    summarySheet.getRange(2, 2, summaryRows.length, 3).setNumberFormat('#,##0');
  }
  summarySheet.autoResizeColumns(1, 4);

  console.log(`業績彙總已更新，共統計 ${summaryRows.length} 位業務。`);
}
