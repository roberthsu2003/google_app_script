/**
 * 「設備報修系統」 ｜ 課堂練習 C 參考程式：主管週報
 * 放在 repair/gas/gs，需要 40-practice-common.gs 與「Gemini 回饋分析」的 01-gemini.gs。
 *
 * 使用方式：testWeeklyStats10x（假資料，不寄信）→ weeklyReport10x → setupWeeklyTrigger10x
 * 收件者：指令碼屬性 MANAGER_EMAIL，沒有設定時寄給自己。
 */

// 上週是「今天所在那一週」的前一週，從週一到週日
function lastWeek10x(today) {
  const weekday = new Date(today + 'T00:00:00Z').getUTCDay() || 7;   // 1＝週一，7＝週日
  const start = shiftDay_(today, 1 - weekday - 7);
  return { 起: start, 訖: shiftDay_(start, 6) };
}

// 計算週報數字，只整理資料，不寄信。已取消的報修不列入
function buildWeeklyStats10x(tickets, today) {
  const week = lastWeek10x(today);
  const before = { 起: shiftDay_(week.起, -7), 訖: shiftDay_(week.訖, -7) };
  const inWeek = w => tickets.filter(t => {
    const day = t.報修時間.slice(0, 10);
    return t.狀態 !== '已取消' && day >= w.起 && day <= w.訖;
  });
  const now = inWeek(week);
  const count = {};
  now.forEach(t => { count[t.設備名稱] = (count[t.設備名稱] || 0) + 1; });
  return {
    期間: `${week.起}～${week.訖}`,
    上週新增: now.length,
    其中已完成: now.filter(t => t.狀態 === '已完成').length,
    前一週新增: inWeek(before).length,
    目前未結案: tickets.filter(isOpenTicket).length,
    各設備: Object.keys(count).map(name => ({ 名稱: name, 次數: count[name] })).sort((a, b) => b.次數 - a.次數),
  };
}

// 找出 AI 摘要中，統計資料沒有的數字
function unknownNumbers10x(text, stats) {
  const known = new Set((JSON.stringify(stats).match(/\d+/g) || []).map(Number));
  return [...new Set((text.match(/\d+/g) || []).map(Number))].filter(n => !known.has(n));
}

function weeklyReport10x() {
  const stats = buildWeeklyStats10x(listTickets(), repairToday());
  let summary;
  try {
    summary = askGemini(`請根據以下設備報修統計，寫一段 100 字以內的重點摘要給主管。
只能使用資料中的數字，不要推測原因，不要使用 Markdown 符號。

${JSON.stringify(stats)}`);
    const unknown = unknownNumbers10x(summary, stats);
    if (unknown.length) summary += `\n（請核對：摘要中的 ${unknown.join('、')} 不在統計資料中）`;
  } catch (err) {
    console.error(err.message);
    summary = 'AI 摘要暫時無法產生，請直接看下方數字。';   // AI 失敗時，週報仍要寄出
  }

  const html = `<h2>報修週報（${stats.期間}）</h2>
    <p>${escapeHtml10x(summary).replace(/\n/g, '<br>')}</p>
    ${htmlTable10x([['上週新增', '其中已完成', '前一週新增', '目前未結案'],
      [stats.上週新增, stats.其中已完成, stats.前一週新增, stats.目前未結案]])}
    <h3>各設備報修次數</h3>
    ${htmlTable10x([['設備', '次數']].concat(stats.各設備.map(e => [e.名稱, e.次數])))}`;
  const to = PropertiesService.getScriptProperties().getProperty('MANAGER_EMAIL') || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({ to: to, subject: `【報修週報】${stats.期間}`, htmlBody: html });
  showLineResult(`週報已寄出（${stats.期間}），上週新增 ${stats.上週新增} 筆`);
}

// 用固定的假資料核對計算。今天假設是 2026-01-14（週三）
function testWeeklyStats10x() {
  const tickets = [
    { 報修時間: '2026-01-04 10:00', 設備名稱: '印表機', 狀態: '已完成' },   // 前一週的週日
    { 報修時間: '2026-01-05 09:00', 設備名稱: '印表機', 狀態: '已完成' },   // 上週一
    { 報修時間: '2026-01-08 11:00', 設備名稱: '投影機', 狀態: '待處理' },
    { 報修時間: '2026-01-09 15:00', 設備名稱: '冷氣', 狀態: '已取消' },     // 已取消，不列入
    { 報修時間: '2026-01-11 17:00', 設備名稱: '印表機', 狀態: '處理中' },   // 上週日
    { 報修時間: '2026-01-12 09:00', 設備名稱: '冷氣', 狀態: '待處理' },     // 本週一，不列入
  ];
  const s = buildWeeklyStats10x(tickets, '2026-01-14');
  console.log(`期間：${s.期間}`);
  console.log(`上週新增 ${s.上週新增}，其中已完成 ${s.其中已完成}，前一週 ${s.前一週新增}，目前未結案 ${s.目前未結案}`);
  console.log('各設備：' + s.各設備.map(e => `${e.名稱} ${e.次數} 次`).join('、'));
  console.log('摘要中的未知數字：' + unknownNumbers10x('上週新增 3 筆，預估下週 99 筆', s).join('、'));
}

// 每週一早上 8 點
function setupWeeklyTrigger10x() {
  removeWeeklyTrigger10x();
  ScriptApp.newTrigger('weeklyReport10x').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  showLineResult('已安裝：每週一早上 8 點到 9 點之間寄出週報');
}

function removeWeeklyTrigger10x() {
  removeTriggers10x(['weeklyReport10x']);
}
