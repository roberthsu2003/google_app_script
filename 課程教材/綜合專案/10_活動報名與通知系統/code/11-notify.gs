/**
 * 單元 10 ｜ 通知：確認信、活動前一天提醒、每日彙整
 *
 * 提醒的管道：有綁定 LINE 的用 LINE 推播，沒有的寄 Email。
 */

// 「加入 Google 日曆」連結：使用者點了就會開啟新增活動的畫面（不需要任何權限）
function calendarLink(event) {
  const start = String(event['日期']).replace(/-/g, '');
  const next = new Date(event['日期'] + 'T00:00:00Z');
  next.setUTCDate(next.getUTCDate() + 1);
  const end = next.toISOString().slice(0, 10).replace(/-/g, '');
  const params = {
    action: 'TEMPLATE',
    text: event['名稱'],
    dates: `${start}/${end}`,          // 全天活動：結束日是隔天
    location: event['地點'] || '',
    details: event['說明'] || '',
  };
  return 'https://calendar.google.com/calendar/render?' +
    Object.keys(params).map(k => k + '=' + encodeURIComponent(params[k])).join('&');
}

// 加入 LINE 好友的網址（setup10 時取得機器人的 basicId）
function lineFriendUrl() {
  const basicId = PropertiesService.getScriptProperties().getProperty('LINE_BASIC_ID');
  return basicId ? 'https://line.me/R/ti/p/' + encodeURIComponent(basicId) : '';
}

// 姓名、活動名稱放進 HTML 信件前先轉換，避免被當成標籤或連結
function escapeHtml10(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return String(text).replace(/[&<>"]/g, c => map[c]);
}

// 報名確認信
function sendConfirmation(reg, event) {
  const friend = lineFriendUrl();
  const html = `
    <p>${escapeHtml10(reg['姓名'])} 您好：</p>
    <p>您已成功報名「<b>${escapeHtml10(event['名稱'])}</b>」。</p>
    <table cellpadding="6" style="border-collapse:collapse;border:1px solid #ddd">
      <tr><td>報名編號</td><td><b>${reg['報名編號']}</b></td></tr>
      <tr><td>日期</td><td>${event['日期']}</td></tr>
      <tr><td>地點</td><td>${escapeHtml10(event['地點'] || '未定')}</td></tr>
    </table>
    <p>📅 <a href="${calendarLink(event)}">加入 Google 日曆</a></p>
    ${friend ? `<p>💬 想用 LINE 收到活動提醒？<a href="${friend}">加入 LINE 官方帳號</a>，傳送：<br>
      <code>綁定 ${reg['報名編號']} ${escapeHtml10(reg['Email'])}</code></p>` : ''}
    <p>需要取消時，請到活動網站輸入報名編號與 Email。</p>`;
  MailApp.sendEmail({ to: reg['Email'], subject: `【報名成功】${event['名稱']}`, htmlBody: html });
}

/**
 * 活動前一天提醒（每天早上由觸發器執行）。
 * 「已提醒」欄有值的不會重複提醒。
 */
function remindTomorrow() {
  const tz = Session.getScriptTimeZone();
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
  const key = Utilities.formatDate(tomorrow, tz, 'yyyy-MM-dd');
  const events = {};
  readEvents().forEach(e => { if (e['日期'] === key) events[e['編號']] = e; });

  const sheet = getRegSheet();
  let line = 0, mail = 0;
  readRegistrations()
    .filter(r => events[r['活動編號']] && r['狀態'] === '已報名' && !r['已提醒'])
    .forEach(r => {
      const e = events[r['活動編號']];
      try {
        if (r['LINE userId'] && r['LINE userId'] !== 'U_TEST_USER') { // 模擬測試綁定的帳號改寄 Email
          linePush(r['LINE userId'], textMessage(
            `⏰ 明天就是「${e['名稱']}」囉！\n📅 ${e['日期']}\n📍 ${e['地點'] || '未定'}\n報名編號：${r['報名編號']}`));
          sheet.getRange(r._row, COL['已提醒'] + 1).setValue('LINE');
          line++;
        } else {
          MailApp.sendEmail(r['Email'], `【明天】${e['名稱']} 活動提醒`,
            `${r['姓名']} 您好：\n\n提醒您，明天（${e['日期']}）是「${e['名稱']}」，地點：${e['地點'] || '未定'}。\n報名編號：${r['報名編號']}\n\n期待與您見面！`);
          sheet.getRange(r._row, COL['已提醒'] + 1).setValue('Email');
          mail++;
        }
      } catch (err) {
        console.error(`提醒 ${r['報名編號']} 失敗：${err.message}`); // 這筆沒標記，明天不會再試（活動已過），請手動處理
      }
    });
  showLineResult(`明天（${key}）的活動提醒：LINE ${line} 位、Email ${mail} 位`);
  return { 日期: key, LINE: line, Email: mail };
}

/**
 * 每日彙整：寄給管理者（指令碼屬性 ADMIN_EMAIL，未設定時寄給自己）。
 */
function dailySummary() {
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const regs = readRegistrations();
  const fresh = regs.filter(r => r['報名時間'] instanceof Date && r['報名時間'] >= since);
  const stats = getDashboardStats();

  const lines = [
    `過去 24 小時新增報名：${fresh.filter(r => r['狀態'] === '已報名').length} 筆`,
    `（其中已取消：${fresh.filter(r => r['狀態'] === '已取消').length} 筆）`,
    `LINE 綁定率：${regs.length ? Math.round(regs.filter(r => r['LINE userId']).length / regs.length * 100) : 0}%`,
    '',
    `整體報名率：${stats.整體報名率}%（${stats.總報名人數} / ${stats.總名額}）`,
    ...stats.各活動.map(e => `・${e.編號} ${e.名稱}（${e.日期}）：${e.報名率}%`),
  ];
  const to = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL') || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(to, '【每日彙整】活動報名狀況', lines.join('\n'));
  console.log(lines.join('\n'));
  showLineResult('每日彙整已寄出，收件者是管理者信箱');
  return lines;
}

// 安裝觸發器：每天 8 點彙整、9 點提醒（重複執行不會裝兩次）
function setupTriggers10() {
  const handlers = ['remindTomorrow', 'dailySummary'];
  ScriptApp.getProjectTriggers()
    .filter(t => handlers.indexOf(t.getHandlerFunction()) !== -1)
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailySummary').timeBased().everyDays(1).atHour(8).create();
  ScriptApp.newTrigger('remindTomorrow').timeBased().everyDays(1).atHour(9).create();
  showLineResult('已安裝：每天 8 點每日彙整、9 點活動提醒');
}
