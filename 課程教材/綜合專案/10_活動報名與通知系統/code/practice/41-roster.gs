/**
 * 單元 10 ｜ 課堂練習 A 參考程式：活動前自動寄名單給講師
 * 放在 event-system 專案。
 *
 * 使用方式：createSampleSpeakers10x → testRoster10x（用假名單寄 PDF 給自己）
 *   → sendRosterToSpeaker10x → setupRosterTrigger10x
 *
 * 「講師」工作表：活動編號 | 講師姓名 | 講師Email | 名單已寄出
 * 講師 Email 不放在「活動」工作表，因為公開 API 會回傳「活動」的所有欄位。
 */

const SPEAKER_SHEET = '講師';
const ROSTER_TEST_MODE = true;  // true：只寄給自己，也不寫入「名單已寄出」

// 替每個活動建立一位虛構講師，Email 都先填自己的信箱（已存在會清空重建）
function createSampleSpeakers10x() {
  const me = Session.getEffectiveUser().getEmail();
  const rows = [['活動編號', '講師姓名', '講師Email', '名單已寄出']]
    .concat(listEvents().map((e, i) => [e['編號'], `測試講師 ${i + 1}`, me, '']));
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName(SPEAKER_SHEET);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(SPEAKER_SHEET);
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  showLineResult(`已建立「${SPEAKER_SHEET}」，共 ${rows.length - 1} 位`);
}

// 產生名單 PDF。只列出已報名的人，不放 Email 與 LINE userId
function buildRoster10x(event, registrations) {
  const list = registrations.filter(r => r['活動編號'] === event['編號'] && r['狀態'] === '已報名');
  const rows = list.map((r, i) =>
    `<tr><td>${i + 1}</td><td>${escapeHtml10(r['姓名'])}</td><td>${formatDateTime(r['報名時間'])}</td></tr>`).join('');
  const html = `<html><head><meta charset="UTF-8"></head><body style="font-family:sans-serif">
    <h2>${escapeHtml10(event['名稱'])} 報名名單</h2>
    <p>日期：${event['日期']}　地點：${escapeHtml10(event['地點'])}　人數：${list.length}</p>
    <table border="1" cellpadding="6" style="border-collapse:collapse">
      <tr><th>序號</th><th>姓名</th><th>報名時間</th></tr>${rows}
    </table></body></html>`;
  const name = `名單_${event['名稱']}_${event['日期'].replace(/-/g, '')}.pdf`;
  const pdf = Utilities.newBlob(html, 'text/html', 'roster.html').getAs('application/pdf').setName(name);
  return { pdf: pdf, count: list.length };
}

/**
 * 找出今天起 3 天內舉辦、還沒寄過名單的活動，寄給講師。
 * 用「3 天內」而不是「剛好第 3 天」，某天寄送失敗時，隔天還會再試。
 */
function sendRosterToSpeaker10x() {
  const sheet = getCourseSpreadsheet().getSheetByName(SPEAKER_SHEET);
  if (!sheet) throw new Error('找不到「講師」工作表，請先執行 createSampleSpeakers10x');
  const today = daysFromToday(0), limit = daysFromToday(3);
  const registrations = readRegistrations();
  const speakers = sheet.getDataRange().getValues().slice(1);
  let count = 0;

  listEvents().filter(e => e['日期'] >= today && e['日期'] <= limit).forEach(e => {
    const i = speakers.findIndex(s => s[0] === e['編號']);
    if (i === -1 || !speakers[i][2] || speakers[i][3]) return;  // 沒有講師，或已寄過
    try {
      const roster = buildRoster10x(e, registrations);
      MailApp.sendEmail({
        to: ROSTER_TEST_MODE ? Session.getEffectiveUser().getEmail() : speakers[i][2],
        subject: (ROSTER_TEST_MODE ? '【測試】' : '') + `【報名名單】${e['名稱']}（${roster.count} 人）`,
        body: `${speakers[i][1]} 您好：\n\n附上 ${e['日期']}「${e['名稱']}」的報名名單，共 ${roster.count} 人。`,
        attachments: [roster.pdf],
      });
      if (!ROSTER_TEST_MODE) sheet.getRange(i + 2, 4).setValue(new Date());
      count++;
    } catch (err) {
      console.error(`${e['編號']} 名單寄送失敗：${err.message}`);
    }
  });
  showLineResult((ROSTER_TEST_MODE ? '【測試模式】' : '') + `已寄出 ${count} 份名單`);
  return count;
}

// 用 3 筆假報名測試 PDF：2 人已報名、1 人已取消。不讀寫試算表
function testRoster10x() {
  const event = { 編號: 'E999', 名稱: '測試活動', 日期: daysFromToday(3), 地點: '測試教室' };
  const make = (name, status) => ({ 活動編號: 'E999', 姓名: name, 報名時間: new Date(), 狀態: status });
  const roster = buildRoster10x(event, [make('測試甲', '已報名'), make('測試乙', '已取消'), make('測試丙', '已報名')]);
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(), subject: '【測試】報名名單', body: '請打開附件核對。', attachments: [roster.pdf],
  });
  showLineResult(`名單共 ${roster.count} 人，已寄到自己的信箱`);
}

// 每天早上 9 點檢查，先移除舊的觸發器
function setupRosterTrigger10x() {
  removeRosterTrigger10x();
  ScriptApp.newTrigger('sendRosterToSpeaker10x').timeBased().everyDays(1).atHour(9).create();
  showLineResult('已安裝：每天早上 9 點到 10 點之間檢查名單');
}

function removeRosterTrigger10x() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'sendRosterToSpeaker10x')
    .forEach(t => ScriptApp.deleteTrigger(t));
}
