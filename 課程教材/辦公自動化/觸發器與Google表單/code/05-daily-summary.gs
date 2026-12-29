/**
 * 「觸發器與表單」 ｜ 實作：每日報名彙整（時間驅動觸發器）
 * 每天早上由觸發器執行，統計「昨天」新增的報名與各場次目前狀況，寄給主辦人。
 * 也可以從選單「報名系統 → 立即寄送每日彙整」手動執行。
 */

function dailySummary() {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  const rows = sheet.getDataRange().getValues().slice(1)
    .filter(r => r[0] instanceof Date); // 第 1 欄是表單的時間戳記

  // 昨天 00:00 ～ 今天 00:00
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const newRows = rows.filter(r => r[0] >= yesterday && r[0] < today);

  // 各場次統計
  const counts = countBySession(sheet);
  const sessionRows = Object.keys(REG_CONFIG.sessions).map(s => {
    const cap = REG_CONFIG.sessions[s];
    const c = counts[s];
    return `<tr><td>${s}</td><td>${c.正取} / ${cap}</td><td>${c.候補}</td><td>${Math.max(cap - c.正取, 0)}</td></tr>`;
  }).join('');

  // 昨日新增名單
  const newList = newRows.length === 0
    ? '<p>昨天沒有新的報名。</p>'
    : '<ul>' + newRows.map(r =>
        `<li>${r[cols['報名編號'] - 1]} ${r[cols['姓名'] - 1]}（${r[cols['場次'] - 1]}，${r[cols['狀態'] - 1]}）</li>`
      ).join('') + '</ul>';

  const html = `
    <h2>📊 報名每日彙整（${formatDate(yesterday, 'yyyy-MM-dd')}）</h2>
    <p>昨日新增 <b>${newRows.length}</b> 筆，累計 <b>${rows.length}</b> 筆。</p>
    <table border="1" cellpadding="6" style="border-collapse:collapse;">
      <tr style="background:#cfe2f3;"><th>場次</th><th>正取 / 名額</th><th>候補</th><th>剩餘名額</th></tr>
      ${sessionRows}
    </table>
    <h3>昨日新增名單</h3>
    ${newList}`;

  MailApp.sendEmail({
    to: getOrganizerEmail(),
    subject: `【報名彙整】昨日新增 ${newRows.length} 筆，累計 ${rows.length} 筆`,
    htmlBody: html,
    name: REG_CONFIG.senderName,
  });
  console.log(`每日彙整已寄出：昨日 ${newRows.length} 筆，累計 ${rows.length} 筆`);
}
