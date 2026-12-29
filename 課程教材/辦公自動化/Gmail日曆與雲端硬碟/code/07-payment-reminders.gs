/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 課堂練習 A 參考程式：應收帳款催款信
 * 需要同一個專案中有 00-sample-data.gs（writeSheet03）與 02-template.gs（fillTemplate）。
 *
 * 使用方式：先執行 createSampleOrders03 建立範例訂單，再執行 sendPaymentReminders。
 * ⚠️ 測試模式開啟時，所有信都只寄給你自己。
 */

// 測試模式：true 時全部寄給自己。確定要寄給客戶時才改成 false
const REMINDER_TEST_MODE = true;

const REMINDER_SUBJECT = '【付款提醒】訂單 {{訂單編號}}';
const REMINDER_HTML = `
  <p>{{客戶名稱}} 您好：</p>
  <p>以下訂單尚未收到款項，請您協助確認：</p>
  <ul>
    <li>訂單編號：{{訂單編號}}</li>
    <li>訂單日期：{{日期}}</li>
    <li>商品：{{商品}}</li>
    <li>金額：NT$ {{金額文字}}</li>
  </ul>
  <p>如已付款，請忽略本通知。謝謝！</p>`;

// 建立「訂單」工作表：5 筆虛構訂單，其中 3 筆未付款（已存在會清空重建）
function createSampleOrders03() {
  const daysAgo = days => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - days);
    return date;
  };
  // example.com 是保留給範例使用的網域，不會寄到真實的人
  writeSheet03('訂單', [
    ['訂單編號', '日期', '客戶名稱', '聯絡人Email', '商品', '金額', '付款狀態', '催款狀態'],
    ['P001', daysAgo(40), '測試客戶甲', 'a@example.com', '碳粉匣', 11000, '未付款', ''],
    ['P002', daysAgo(35), '測試客戶乙', 'b@example.com', '影印紙', 6500, '已付款', ''],
    ['P003', daysAgo(30), '測試客戶丙', 'c@example.com', '無線滑鼠', 2250, '未付款', ''],
    ['P004', daysAgo(25), '測試客戶丁', 'd@example.com', '檔案夾', 600, '已付款', ''],
    ['P005', daysAgo(20), '測試客戶戊', 'e@example.com', '白板筆', 1800, '未付款', ''],
  ]);
  console.log('已建立「訂單」，共 5 筆，未付款 3 筆');
}

// 對未付款、而且還沒催過的訂單寄出提醒
function sendPaymentReminders() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('訂單');
  if (!sheet) throw new Error('找不到「訂單」，請先執行 createSampleOrders03');

  // 1. 一次讀取，把每一列轉成物件，並記住它在第幾列
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const statusCol = header.indexOf('催款狀態') + 1;
  if (statusCol === 0) throw new Error('找不到「催款狀態」欄位');
  const orders = values.slice(1).map((row, i) => {
    const data = {};
    header.forEach((title, j) => data[title] = row[j]);
    return { row: i + 2, data: data };
  });

  // 2. 只留下未付款、催款狀態空白的訂單
  const todo = orders.filter(order =>
    order.data['付款狀態'] === '未付款' && order.data['催款狀態'] === '');
  console.log(`待寄送 ${todo.length} 筆`);

  // 3. 額度不足就先停止，一封都不寄
  const quota = MailApp.getRemainingDailyQuota();
  if (todo.length > quota) {
    throw new Error(`今日只能再寄 ${quota} 封，不足 ${todo.length} 封`);
  }

  // 4. 逐筆寄出，每寄一封就立刻記錄
  const me = Session.getEffectiveUser().getEmail();
  todo.forEach(order => {
    const data = Object.assign({}, order.data, {
      金額文字: Number(order.data['金額']).toLocaleString('en-US'),
    });
    const subject = fillTemplate(REMINDER_SUBJECT, data);
    let status;
    try {
      MailApp.sendEmail({
        to: REMINDER_TEST_MODE ? me : data['聯絡人Email'],
        subject: (REMINDER_TEST_MODE ? '【測試】' : '') + subject,
        htmlBody: fillTemplate(REMINDER_HTML, data),
      });
      const time = Utilities.formatDate(
        new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
      status = (REMINDER_TEST_MODE ? '測試已寄出 ' : '已寄出 ') + time;
    } catch (err) {
      status = '失敗：' + err.message;
    }
    sheet.getRange(order.row, statusCol).setValue(status);
  });
}
