/**
 * 「試算表自動化」 ｜ 課堂練習 A 參考程式：業務業績統計
 * 需要同一個專案中有 00-sample-data.gs（writeSampleSheet）與 02-rows-to-objects.gs（getRecords）。
 *
 * 使用方式：先執行 createSalesOrders 建立範例資料，再執行 salesReport。
 * 選單請加在 03-sales-report.gs 原有的 onOpen 裡，不要再寫一個 onOpen。
 */

// 建立「業務訂單」工作表：4 位業務、15 筆虛構訂單（已存在會清空重建）
function createSalesOrders() {
  writeSampleSheet('業務訂單', [
    ['訂單編號', '日期', '客戶名稱', '業務姓名', '商品', '數量', '單價', '付款狀態'],
    ['S001', '2026-11-02', '測試客戶甲', '林志明', '碳粉匣', 5, 2200, '已付款'],
    ['S002', '2026-11-03', '測試客戶乙', '陳美華', '影印紙', 10, 650, '未付款'],
    ['S003', '2026-11-04', '測試客戶丙', '王美玲', '碳粉匣', 8, 2200, '已付款'],
    ['S004', '2026-11-05', '測試客戶丁', '張家傑', '滑鼠', 6, 450, '已付款'],
    ['S005', '2026-11-06', '測試客戶甲', '林志明', '影印紙', 12, 650, '未付款'],
    ['S006', '2026-11-09', '測試客戶乙', '陳美華', '滑鼠', 20, 450, '已付款'],
    ['S007', '2026-11-10', '測試客戶丙', '王美玲', '影印紙', 6, 650, '已付款'],
    ['S008', '2026-11-11', '測試客戶丁', '張家傑', '碳粉匣', 2, 2200, '未付款'],
    ['S009', '2026-11-12', '測試客戶甲', '林志明', '滑鼠', 4, 450, '已付款'],
    ['S010', '2026-11-13', '測試客戶乙', '陳美華', '碳粉匣', 3, 2200, '已付款'],
    ['S011', '2026-11-16', '測試客戶丙', '王美玲', '滑鼠', 10, 450, '未付款'],
    ['S012', '2026-11-17', '測試客戶丁', '張家傑', '影印紙', 8, 650, '已付款'],
    ['S013', '2026-11-18', '測試客戶甲', '林志明', '碳粉匣', 1, 2200, '已付款'],
    ['S014', '2026-11-19', '測試客戶乙', '陳美華', '影印紙', 4, 650, '未付款'],
    ['S015', '2026-11-20', '測試客戶丙', '王美玲', '影印紙', 2, 650, '已付款'],
  ]);
  console.log('已建立「業務訂單」，共 15 筆');
}

// 依業務統計訂單數、銷售額、未收款，寫入「業績統計」工作表
function salesReport() {
  // 1. 一次讀取所有訂單，每筆訂單是一個物件
  const orders = getRecords('業務訂單');

  // 2. 依業務姓名累加。summary 例如 { 林志明: { count: 4, ... } }
  const summary = {};
  orders.forEach(order => {
    const name = order['業務姓名'];
    const amount = order['數量'] * order['單價'];
    if (!summary[name]) {
      summary[name] = { count: 0, amount: 0, unpaid: 0 };
    }
    summary[name].count += 1;
    summary[name].amount += amount;
    if (order['付款狀態'] === '未付款') summary[name].unpaid += amount;
  });

  // 3. 依銷售額由高到低排序，再加上名次
  const rows = Object.keys(summary)
    .sort((a, b) => summary[b].amount - summary[a].amount)
    .map((name, i) => {
      const s = summary[name];
      return [i + 1, name, s.count, s.amount, s.unpaid];
    });

  // 4. 一次寫入（工作表不存在就建立，存在就先清空）
  const header = ['排名', '業務姓名', '訂單數', '銷售額', '未收款金額'];
  writeSampleSheet('業績統計', [header].concat(rows));

  // 5. 金額加千分位，第一名整列標示底色
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName('業績統計');
  if (rows.length > 0) {
    sheet.getRange(2, 4, rows.length, 2).setNumberFormat('#,##0');
    sheet.getRange(2, 1, 1, 5).setBackground('#fff2cc');
  }
  console.log(`業績統計完成：共 ${rows.length} 位業務`);
}
