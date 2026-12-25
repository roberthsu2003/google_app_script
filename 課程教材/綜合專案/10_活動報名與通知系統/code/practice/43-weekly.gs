/**
 * 單元 10 ｜ 課堂練習 C 參考程式：主管週報自動寄送
 * 放在 event-system 專案，需要單元 06 的 01-gemini.gs。
 *
 * 使用方式：testWeeklyStats10x（假資料，不寄信）→ weeklyManagerReport10x → setupWeeklyTrigger10x
 * 收件者：指令碼屬性 MANAGER_EMAIL，沒有設定時寄給自己。
 */

// 以 yyyy-MM-dd 計算前後幾天，只用日期文字，不受時區影響
function shiftDate10x(ymd, days) {
  const d = new Date(ymd + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 上週是「今天所在那一週」的前一週，從週一到週日
function lastWeek10x(today) {
  const weekday = new Date(today + 'T00:00:00Z').getUTCDay() || 7;  // 1＝週一，7＝週日
  const start = shiftDate10x(today, 1 - weekday - 7);
  return { 起: start, 訖: shiftDate10x(start, 6) };
}

/**
 * 計算週報數字，只整理資料，不寄信。
 * @param {Array} events 活動（編號、名稱、日期、名額、已報名）
 * @param {Array} regs 報名（日期 yyyy-MM-dd、狀態）
 * @param {string} today yyyy-MM-dd
 */
function buildWeeklyStats10x(events, regs, today) {
  const week = lastWeek10x(today);
  const before = { 起: shiftDate10x(week.起, -7), 訖: shiftDate10x(week.訖, -7) };
  const inWeek = w => regs.filter(r => r.日期 >= w.起 && r.日期 <= w.訖);
  const now = inWeek(week), last = inWeek(before);
  const rates = events.map(e => ({
    編號: e['編號'], 名稱: e['名稱'], 日期: e['日期'],
    報名率: Number(e['名額']) ? Math.round(Number(e['已報名']) / Number(e['名額']) * 100) : 0,
  }));
  return {
    期間: `${week.起}～${week.訖}`,
    上週新增: now.length,
    上週報名中已取消: now.filter(r => r.狀態 === '已取消').length,
    前一週新增: last.length,
    增減: now.length - last.length,
    各活動: rates,
    需要加強宣傳: rates.filter(e => e.報名率 < 50 && e.日期 >= today && e.日期 <= shiftDate10x(today, 14)),
  };
}

// 找出 AI 摘要中，統計資料沒有的數字
function unknownNumbers10x(text, stats) {
  const known = new Set((JSON.stringify(stats).match(/\d+/g) || []).map(Number));
  return [...new Set((text.match(/\d+/g) || []).map(Number))].filter(n => !known.has(n));
}

function weeklyManagerReport10x() {
  const regs = readRegistrations()
    .filter(r => r['報名時間'] instanceof Date)
    .map(r => ({ 日期: formatDateTime(r['報名時間']).slice(0, 10), 狀態: r['狀態'] }));
  const stats = buildWeeklyStats10x(listEvents(), regs, daysFromToday(0));

  let summary;
  try {
    summary = askGemini(`請根據以下報名統計，寫一段 100 字以內的重點摘要給主管。
只能使用資料中的數字，不要推測原因，不要使用 Markdown 符號。

${JSON.stringify(stats)}`);
    const unknown = unknownNumbers10x(summary, stats);
    if (unknown.length) summary += `\n（請核對：摘要中的 ${unknown.join('、')} 不在統計資料中）`;
  } catch (err) {
    console.error(err.message);
    summary = 'AI 摘要暫時無法產生，請直接看下方數字。';  // AI 失敗時，週報仍要寄出
  }

  const row = cells => `<tr>${cells.map(c => `<td>${escapeHtml10(c)}</td>`).join('')}</tr>`;
  const table = rows => `<table border="1" cellpadding="6" style="border-collapse:collapse">${rows.map(row).join('')}</table>`;
  const html = `<h2>報名週報（${stats.期間}）</h2>
    <p>${escapeHtml10(summary).replace(/\n/g, '<br>')}</p>
    ${table([['上週新增', '上週報名中已取消', '前一週新增', '增減'],
      [stats.上週新增, stats.上週報名中已取消, stats.前一週新增, stats.增減]])}
    <h3>各活動報名率</h3>
    ${table([['活動', '日期', '報名率']].concat(stats.各活動.map(e => [e.名稱, e.日期, e.報名率 + '%'])))}
    <h3>需要加強宣傳（兩週內舉辦、報名率低於 50%）</h3>
    <p>${stats.需要加強宣傳.map(e => escapeHtml10(`${e.名稱}（${e.報名率}%）`)).join('、') || '沒有'}</p>`;
  const to = PropertiesService.getScriptProperties().getProperty('MANAGER_EMAIL') || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({ to: to, subject: `【報名週報】${stats.期間}`, htmlBody: html });
  showLineResult(`週報已寄出（${stats.期間}），上週新增 ${stats.上週新增} 筆`);
  return stats;
}

// 用固定的假資料核對計算。今天假設是 2026-01-14（週三）
function testWeeklyStats10x() {
  const events = [
    { 編號: 'E001', 名稱: '測試活動一', 日期: '2026-01-20', 名額: 20, 已報名: 5 },
    { 編號: 'E002', 名稱: '測試活動二', 日期: '2026-01-22', 名額: 20, 已報名: 18 },
    { 編號: 'E003', 名稱: '測試活動三', 日期: '2026-03-01', 名額: 20, 已報名: 2 },
  ];
  const regs = [
    { 日期: '2026-01-04', 狀態: '已報名' },   // 前一週的週日
    { 日期: '2026-01-05', 狀態: '已報名' },   // 上週一
    { 日期: '2026-01-08', 狀態: '已取消' },
    { 日期: '2026-01-11', 狀態: '已報名' },   // 上週日
    { 日期: '2026-01-12', 狀態: '已報名' },   // 本週一，不列入
  ];
  const s = buildWeeklyStats10x(events, regs, '2026-01-14');
  console.log(`期間：${s.期間}`);
  console.log(`上週新增 ${s.上週新增}，其中已取消 ${s.上週報名中已取消}，前一週 ${s.前一週新增}，增減 ${s.增減}`);
  console.log('各活動報名率：' + s.各活動.map(e => `${e.編號} ${e.報名率}%`).join('、'));
  console.log('需要加強宣傳：' + s.需要加強宣傳.map(e => e.名稱).join('、'));
  console.log('摘要中的未知數字：' + unknownNumbers10x('上週新增 3 筆，預估下週 99 筆', s).join('、'));
}

// 每週一早上 8 點，先移除舊的觸發器
function setupWeeklyTrigger10x() {
  removeWeeklyTrigger10x();
  ScriptApp.newTrigger('weeklyManagerReport10x')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(8)
    .create();
  showLineResult('已安裝：每週一早上 8 點到 9 點之間寄出週報');
}

function removeWeeklyTrigger10x() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'weeklyManagerReport10x')
    .forEach(t => ScriptApp.deleteTrigger(t));
}
