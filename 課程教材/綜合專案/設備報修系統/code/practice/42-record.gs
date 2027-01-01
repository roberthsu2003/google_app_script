/**
 * 「設備報修系統」 ｜ 課堂練習 B 參考程式：完工後寄出維修紀錄 PDF
 * 放在 repair/gas/gs，需要 40-practice-common.gs。
 *
 * 使用方式：testRecord10x（假資料）→ sendRepairRecords10x → setupRecordTrigger10x
 */

const RECORD_TEST_MODE = true;   // true：只寄給自己，也不記錄寄出時間
const RECORD_COLUMN = '紀錄寄出時間';

// 用 HTML 排版，再轉成 PDF
function buildRecordPdf10x(ticket) {
  const html = `<h1>維修紀錄 ${escapeHtml10x(ticket.編號)}</h1>` + htmlTable10x([
    ['設備', `${ticket.設備名稱}（${ticket.地點}）`],
    ['問題', ticket.問題],
    ['報修時間', ticket.報修時間],
    ['完成時間', ticket.更新時間],
    ['處理說明', ticket.處理說明],
  ]);
  return Utilities.newBlob(html, 'text/html', '維修紀錄.html')
    .getAs('application/pdf').setName(`維修紀錄_${ticket.編號}.pdf`);
}

// 已完成、有 Email，而且還沒寄過的報修
function findRecordsToSend10x() {
  return listTickets().filter(t => t.狀態 === '已完成' && t.Email && !t[RECORD_COLUMN]);
}

function sendRepairRecords10x() {
  ensureTicketColumns10x([RECORD_COLUMN]);
  const list = findRecordsToSend10x();
  list.forEach(t => {
    MailApp.sendEmail({
      to: RECORD_TEST_MODE ? Session.getEffectiveUser().getEmail() : t.Email,
      subject: `${RECORD_TEST_MODE ? '【測試】' : ''}【維修紀錄】${t.編號} ${t.設備名稱}`,
      body: '你報修的設備已修好，維修紀錄如附件。',
      attachments: [buildRecordPdf10x(t)],
    });
    if (!RECORD_TEST_MODE) setTicketFields_(t, { [RECORD_COLUMN]: repairNow_() });
  });
  showLineResult(`${RECORD_TEST_MODE ? '【測試模式】' : ''}已寄出 ${list.length} 份維修紀錄`);
}

// 用假資料產生一份 PDF 寄給自己。問題欄故意放入 < >，確認會原樣顯示
function testRecord10x() {
  const pdf = buildRecordPdf10x({
    編號: 'F999', 設備名稱: '測試投影機', 地點: '測試會議室', 問題: '畫面出現 <b>亂碼</b>',
    報修時間: '2027-01-04 09:00', 更新時間: '2027-01-05 15:00', 處理說明: '已更換 HDMI 線',
  });
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(), subject: '【測試】維修紀錄 F999',
    body: '這是用假資料產生的維修紀錄。', attachments: [pdf],
  });
  showLineResult('測試用的維修紀錄已寄到你的信箱');
}

// 每天下午 5 點寄出當天完成的紀錄
function setupRecordTrigger10x() {
  removeRecordTrigger10x();
  ScriptApp.newTrigger('sendRepairRecords10x').timeBased().everyDays(1).atHour(17).create();
  showLineResult('已安裝：每天 17 點寄出維修紀錄');
}

function removeRecordTrigger10x() {
  removeTriggers10x(['sendRepairRecords10x']);
}
