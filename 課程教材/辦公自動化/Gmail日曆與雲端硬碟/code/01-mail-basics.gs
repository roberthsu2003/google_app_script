/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 範例 1：寄信基本功
 * 所有範例都只寄給「你自己」，可以放心執行。
 *
 * MailApp：只能寄信，權限較小（推薦用於單純寄通知）
 * GmailApp：可以寄信、讀信、搜尋、建立草稿、加標籤（權限較大）
 */

// 1-1：寄一封純文字信
function demoTextMail() {
  const me = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(me, '【測試】我的第一封程式寄出的信', '你好！\n這封信是 Apps Script 寄出的。');
  console.log('已寄出，請到 Gmail 收信');
}

// 1-2：寄一封 HTML 格式的信，並設定寄件者名稱
function demoHtmlMail() {
  const me = Session.getEffectiveUser().getEmail();
  const html = `
    <h2 style="color:#1a73e8;">活動通知</h2>
    <p>您好，以下是本週活動：</p>
    <ul>
      <li><b>週三</b> 社團博覽會</li>
      <li><b>週五</b> 期末成果展</li>
    </ul>
    <p style="color:#888;">— 本信由系統自動寄出</p>
  `;
  MailApp.sendEmail({
    to: me,
    subject: '【測試】HTML 格式的信',
    htmlBody: html,          // HTML 內容
    name: '活動小幫手',       // 寄件者顯示名稱
    // cc: '...', bcc: '...', replyTo: '...'  ← 其他可用選項
  });
  console.log('已寄出 HTML 信');
}

// 1-3：附加檔案 —— 把試算表的某張工作表轉成 PDF 附上
function demoAttachment() {
  const me = Session.getEffectiveUser().getEmail();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pdf = ss.getAs(MimeType.PDF).setName(ss.getName() + '.pdf'); // 整份試算表轉 PDF

  MailApp.sendEmail({
    to: me,
    subject: '【測試】含附件的信',
    body: '附件是這份試算表的 PDF。',
    attachments: [pdf],
  });
  console.log('已寄出含附件的信');
}

// 1-4：查詢今天還能寄幾封
function demoQuota() {
  console.log('今天剩餘可寄送的收件人數：' + MailApp.getRemainingDailyQuota());
  // 一般 Gmail 帳號每天約 100 位收件人；Google Workspace 帳號較多
}

// 1-5：建立草稿（不直接寄出，讓人檢查後再手動寄）
function demoDraft() {
  const me = Session.getEffectiveUser().getEmail();
  GmailApp.createDraft(me, '【測試】這是一封草稿', '請檢查後再寄出。');
  console.log('已建立草稿，請到 Gmail「草稿」查看');
}

// 1-6：讀信 —— 搜尋最近 5 封信的主旨（搜尋語法和 Gmail 搜尋框相同）
function demoSearch() {
  const threads = GmailApp.search('in:inbox', 0, 5); // 從第 0 筆開始取 5 筆
  threads.forEach(thread => {
    const msg = thread.getMessages()[0];
    console.log(`${msg.getDate().toLocaleString()} | ${msg.getFrom()} | ${msg.getSubject()}`);
  });
}
