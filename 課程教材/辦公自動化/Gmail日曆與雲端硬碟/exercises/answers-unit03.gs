/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 練習題 C 參考答案
 * 需要同一專案中有 code/ 的 00、02、03、05 檔案。
 */

// C1：數字加上千分位 —— 修改 02-template.gs 的 fillTemplate，在日期判斷下方加入：
//
//     if (typeof value === 'number') {
//       return value.toLocaleString('zh-TW');   // 1200 → 1,200
//     }
//
// 並在 03-send-notifications.gs 的 htmlTemplate 中加入一行：
//     <p>繳費帳號：台灣銀行（004）012-345678</p>

// C2：寄送完成後，寄一封摘要信給自己
function sendSummaryToMe() {
  const records = getNotifyRecords();
  let total = 0;
  const rows = records.map(r => {
    total += r.data['金額'];
    const color = String(r.data['寄送狀態']).startsWith('失敗') ? '#d93025' : '#188038';
    return `<tr>
      <td>${r.data['姓名']}</td>
      <td style="text-align:right;">${r.data['金額']}</td>
      <td style="color:${color};">${r.data['寄送狀態'] || '未寄送'}</td>
    </tr>`;
  }).join('');

  const html = `
    <h3>繳費通知寄送摘要</h3>
    <table border="1" cellpadding="6" style="border-collapse:collapse;">
      <tr style="background:#cfe2f3;"><th>姓名</th><th>金額</th><th>寄送狀態</th></tr>
      ${rows}
      <tr><td><b>合計</b></td><td style="text-align:right;"><b>${total}</b></td><td>${records.length} 人</td></tr>
    </table>`;

  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: `【摘要】繳費通知寄送結果（${records.length} 人）`,
    htmlBody: html,
  });
  console.log('摘要已寄出，合計 ' + total + ' 元');
}

// C3：在日曆建立一個「繳費截止日」全天活動，說明中列出名單
function addDueDateToCalendar() {
  const records = getNotifyRecords();
  if (records.length === 0) return;
  const due = records[0].data['截止日'];
  const total = records.reduce((sum, r) => sum + r.data['金額'], 0);
  const list = records.map(r => `${r.data['姓名']}：${r.data['金額']} 元`).join('\n');

  CalendarApp.getDefaultCalendar().createAllDayEvent(
    `繳費截止日（${records.length} 人，共 ${total} 元）`,
    due,
    { description: list }
  );
  console.log('已建立日曆活動');
}

// C4：重新寄送失敗的信件
function retryFailed() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOTIFY_CONFIG.sheetName);
  const records = getNotifyRecords();
  const failed = records.filter(r => String(r.data['寄送狀態']).startsWith('失敗'));
  console.log(`找到 ${failed.length} 筆失敗紀錄`);

  failed.forEach(r => {
    let status;
    try {
      sendOne(r.data['Email'], r.data);
      status = '已補寄 ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    } catch (err) {
      status = '失敗：' + err.message;
    }
    sheet.getRange(r.row, records.statusCol + 1).setValue(status);
  });
}

// C5：把收件匣最近 10 封信整理到「收件匣摘要」工作表
function logInbox() {
  const threads = GmailApp.search('in:inbox', 0, 10);
  const rows = [['日期', '寄件者', '主旨', '未讀']];
  threads.forEach(t => {
    const msg = t.getMessages()[0];
    rows.push([msg.getDate(), msg.getFrom(), msg.getSubject(), t.isUnread() ? '是' : '']);
  });
  writeSheet03('收件匣摘要', rows);
  console.log(`已整理 ${threads.length} 封信`);
}

// C6：把「繳費通知單」資料夾中的 PDF 列到「檔案清單」工作表
function listPdfFiles() {
  let folder = null;
  '郵件日曆練習/繳費通知單'.split('/').forEach(name => folder = getOrCreateFolder(name, folder));

  const rows = [['檔名', '網址', '建立時間']];
  const files = folder.getFilesByType(MimeType.PDF);
  while (files.hasNext()) {
    const f = files.next();
    rows.push([f.getName(), f.getUrl(), f.getDateCreated()]);
  }
  writeSheet03('檔案清單', rows);
  console.log(`共 ${rows.length - 1} 個 PDF`);
}
