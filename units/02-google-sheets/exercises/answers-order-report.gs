/**
 * 單元 02 ｜ 練習題 C 參考答案：訂單資料整理
 * 需要同一個專案中有 00-sample-data.gs（範例資料）與 02-rows-to-objects.gs（getRecords）。
 */

// C1：計算金額，寫入 H 欄
function calcAmount() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('訂單');
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const qtyCol = header.indexOf('數量');
  const priceCol = header.indexOf('單價');

  const amounts = values.slice(1).map(row => [row[qtyCol] * row[priceCol]]);

  sheet.getRange(1, 8).setValue('金額').setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(2, 8, amounts.length, 1).setValues(amounts);
}

// C2：未付款清單，含合計
function listUnpaid() {
  const unpaid = getRecords('訂單').filter(o => o['付款狀態'] === '未付款');

  const rows = [['訂單編號', '客戶', '金額']];
  let total = 0;
  unpaid.forEach(o => {
    const amount = o['數量'] * o['單價'];
    rows.push([o['訂單編號'], o['客戶'], amount]);
    total += amount;
  });
  rows.push(['合計', unpaid.length + ' 筆', total]);

  const sheet = getOrCreateSheet('未付款');
  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold');
  sheet.getRange(rows.length, 1, 1, 3).setFontWeight('bold');
}

// C3：依商品統計數量與金額，金額由高到低
function productSummary() {
  const summary = {}; // 例如 { 筆記本: { qty: 77, amount: 3465 } }
  getRecords('訂單').forEach(o => {
    const name = o['商品'];
    if (!summary[name]) summary[name] = { qty: 0, amount: 0 };
    summary[name].qty += o['數量'];
    summary[name].amount += o['數量'] * o['單價'];
  });

  const rows = Object.keys(summary)
    .map(name => [name, summary[name].qty, summary[name].amount])
    .sort((a, b) => b[2] - a[2]);
  rows.unshift(['商品', '數量', '金額']); // 標題加在最前面

  const sheet = getOrCreateSheet('商品統計');
  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold');
}

// C4：金額前三名，印在執行記錄
function top3Orders() {
  getRecords('訂單')
    .map(o => ({ id: o['訂單編號'], amount: o['數量'] * o['單價'] }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .forEach((o, i) => console.log(`第 ${i + 1} 名：${o.id} ${o.amount} 元`));
}

/**
 * C5：自訂函式，滿 1000 元打 9 折
 * @param {number} amount 金額
 * @return 折扣後金額
 * @customfunction
 */
function DISCOUNT(amount) {
  if (Array.isArray(amount)) {
    return amount.map(row => row.map(cell => DISCOUNT(cell)));
  }
  if (amount === '') return '';
  return amount >= 1000 ? Math.round(amount * 0.9) : amount;
}

// C7（挑戰）：依客戶統計消費總額，找出最大客戶
function customerSummary() {
  const totals = {};
  getRecords('訂單').forEach(o => {
    totals[o['客戶']] = (totals[o['客戶']] || 0) + o['數量'] * o['單價'];
  });
  const ranking = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  ranking.forEach(([name, total]) => console.log(name + '：' + total));
  console.log('最大客戶：' + ranking[0][0]);
}
