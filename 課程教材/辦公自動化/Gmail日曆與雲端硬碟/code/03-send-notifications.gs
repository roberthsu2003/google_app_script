/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 實作：自動寄送個人化繳費通知信
 *
 * 功能：
 *   1. 讀取「通知名單」，對「寄送狀態」空白的人寄出 HTML 通知信
 *   2. 寄出後立刻寫入寄送時間，避免重複寄送
 *   3. 寄送失敗時記錄錯誤原因，不影響其他人
 *   4. 寄送前檢查每日配額
 *
 * 需要同一專案中有：00-sample-data.gs、02-template.gs（fillTemplate）
 * 使用方式：先執行 testSend() 寄一封給自己檢查格式，沒問題再執行 sendNotifications()。
 */

// ===== 設定區 =====
const NOTIFY_CONFIG = {
  sheetName: '通知名單',
  senderName: '總務處',
  subject: '【繳費通知】{{姓名}} 您好，本期費用 {{金額}} 元',
  // HTML 信件範本，{{欄位}} 會被替換成試算表中同名欄位的值
  htmlTemplate: `
    <div style="font-family:sans-serif; max-width:500px;">
      <h2 style="color:#1a73e8;">繳費通知</h2>
      <p>親愛的 <b>{{姓名}}</b> 您好：</p>
      <p>您本期應繳金額為 <b style="color:#d93025; font-size:1.2em;">NT$ {{金額}}</b>，
         請於 <b>{{截止日}}</b> 前完成繳費。</p>
      <p>如已繳費，請忽略本通知。謝謝！</p>
      <hr><p style="color:#888; font-size:0.9em;">本信由系統自動寄出，請勿直接回覆。</p>
    </div>`,
};

// 測試：只把「第一位」的信寄給自己，檢查內容與格式
function testSend() {
  const records = getNotifyRecords();
  if (records.length === 0) throw new Error('名單是空的');
  const me = Session.getEffectiveUser().getEmail();
  sendOne(me, records[0].data);
  console.log('測試信已寄給 ' + me);
}

// 正式寄送
function sendNotifications() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOTIFY_CONFIG.sheetName);
  const records = getNotifyRecords();
  const statusCol = records.statusCol + 1; // 轉成試算表欄號（從 1 開始）

  // 只處理還沒寄過的
  const todo = records.filter(r => r.data['寄送狀態'] === '');
  console.log(`共 ${records.length} 人，待寄送 ${todo.length} 人`);

  // 檢查配額
  const quota = MailApp.getRemainingDailyQuota();
  if (todo.length > quota) {
    throw new Error(`今日剩餘配額 ${quota}，不足以寄送 ${todo.length} 封，請明天再寄或分批處理`);
  }

  let success = 0;
  todo.forEach(r => {
    let status;
    try {
      sendOne(r.data['Email'], r.data);
      status = '已寄送 ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
      success++;
    } catch (err) {
      status = '失敗：' + err.message;
    }
    // ⚠️ 每寄一封就立刻寫入狀態（而不是全部寄完再一次寫入）
    //    萬一程式中途停止，已寄出的人也有紀錄，下次不會重複寄
    sheet.getRange(r.row, statusCol).setValue(status);
  });

  console.log(`完成：成功 ${success} 封，失敗 ${todo.length - success} 封`);
}

// 寄出一封信
function sendOne(to, data) {
  MailApp.sendEmail({
    to: to,
    subject: fillTemplate(NOTIFY_CONFIG.subject, data),
    htmlBody: fillTemplate(NOTIFY_CONFIG.htmlTemplate, data),
    name: NOTIFY_CONFIG.senderName,
  });
}

// 讀取名單，回傳 [{ row: 試算表列號, data: {姓名, Email, ...} }]
function getNotifyRecords() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOTIFY_CONFIG.sheetName);
  if (!sheet) throw new Error('找不到工作表「' + NOTIFY_CONFIG.sheetName + '」，請先執行 createSampleData03');

  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const statusCol = header.indexOf('寄送狀態');
  if (statusCol === -1) throw new Error('找不到「寄送狀態」欄位');

  const records = [];
  values.slice(1).forEach((row, i) => {
    if (row[header.indexOf('Email')] === '') return; // 沒有 Email 的列跳過
    const data = {};
    header.forEach((title, j) => data[title] = row[j]);
    records.push({ row: i + 2, data: data }); // i 從 0 開始，資料從第 2 列開始
  });
  records.statusCol = statusCol;
  return records;
}

// 重置：清空寄送狀態（方便重複練習）
function resetStatus() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOTIFY_CONFIG.sheetName);
  const records = getNotifyRecords();
  if (records.length > 0) {
    sheet.getRange(2, records.statusCol + 1, sheet.getLastRow() - 1, 1).clearContent();
  }
  console.log('已清空寄送狀態');
}
