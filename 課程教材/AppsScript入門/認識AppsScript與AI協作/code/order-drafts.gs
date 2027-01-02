/**
 * 「Apps Script 入門」｜ 實作 B：一鍵建立未付款催款草稿（跨 Gmail）
 * 貼到「程式入門練習」綁定專案的 order-drafts.gs 中使用。
 * 注意：本程式只建立草稿，不會直接寄出信件。
 */

function createUnpaidDrafts() {
  // 練習時一律寄給自己；想改給其他測試信箱可直接填入字串
  const testEmail = Session.getActiveUser().getEmail();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const orderSheet = ss.getSheetByName('訂單');
  if (!orderSheet) {
    SpreadsheetApp.getUi().alert('找不到「訂單」工作表。');
    return;
  }

  const lastRow = orderSheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert('「訂單」工作表目前沒有資料。');
    return;
  }

  // 一次讀取 A 到 J 欄（I 欄為小計、J 欄為草稿狀態）
  const values = orderSheet.getRange(1, 1, lastRow, 10).getValues();
  const header = values[0];

  const idIdx = header.indexOf('訂單編號');
  const customerIdx = header.indexOf('客戶名稱');
  const productIdx = header.indexOf('商品');
  const qtyIdx = header.indexOf('數量');
  const priceIdx = header.indexOf('單價');
  const statusIdx = header.indexOf('付款狀態');
  const subtotalIdx = header.indexOf('小計');
  if ([idIdx, customerIdx, productIdx, qtyIdx, priceIdx, statusIdx].includes(-1)) {
    SpreadsheetApp.getUi().alert('缺少必要欄位，請確認「訂單」工作表標題。');
    return;
  }

  const draftStatuses = [['草稿狀態']];
  let createdCount = 0;

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const payStatus = String(row[statusIdx] || '').trim();
    const currentDraftStatus = String(row[9] || '').trim();

    if (payStatus === '未付款' && currentDraftStatus !== '已建草稿') {
      const orderId = row[idIdx];
      const customer = row[customerIdx];
      const product = row[productIdx];
      const subtotal = subtotalIdx !== -1 && row[subtotalIdx] !== ''
        ? Number(row[subtotalIdx])
        : (Number(row[qtyIdx]) || 0) * (Number(row[priceIdx]) || 0);

      const subject = `【付款提醒】訂單 ${orderId} - ${customer}`;
      const body = [
        `${customer} 您好：`,
        '',
        `提醒您，以下訂單尚未收到款項，煩請撥冗確認：`,
        `- 訂單編號：${orderId}`,
        `- 購買商品：${product}`,
        `- 應付金額：NT$ ${subtotal.toLocaleString('zh-TW')}`,
        '',
        '若您已完成匯款，請忽略本信或通知我們核對。謝謝！',
      ].join('\n');

      // 只建立草稿，不直接寄信
      GmailApp.createDraft(testEmail, subject, body);
      draftStatuses.push(['已建草稿']);
      createdCount += 1;
    } else {
      draftStatuses.push([currentDraftStatus]);
    }
  }

  // 批次更新 J 欄「草稿狀態」
  orderSheet.getRange(1, 10, draftStatuses.length, 1).setValues(draftStatuses);
  console.log(`本次共建立 ${createdCount} 封未付款催款草稿。`);
}
