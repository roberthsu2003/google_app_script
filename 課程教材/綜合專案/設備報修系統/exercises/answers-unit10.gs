/**
 * 「設備報修系統」 ｜ 課後練習 C1～C3 參考答案
 * 放在 repair/gas 專案。
 *
 * C2 要讓 LINE 看得懂新指令，在 15-bot-commands.gs 的 runCommand_ 最後，
 * return null 的上一行加入：
 *   const rated = rateCommand10(userId, text);
 *   if (rated) return rated;
 */

// ===== C1. 常故障設備 =====

// 最近 days 天內，報修 times 次以上的設備。已取消的不算
function findFrequentFaults10(days, times) {
  const from = shiftDay_(repairToday(), -days);
  const count = {};
  listTickets()
    .filter(t => t.狀態 !== '已取消' && t.報修時間.slice(0, 10) >= from)
    .forEach(t => { count[t.設備編號] = (count[t.設備編號] || 0) + 1; });
  return readRepairSheet_(EQUIPMENT_SHEET)
    .filter(e => count[e.編號] >= times)
    .map(e => ({ 編號: e.編號, 名稱: e.名稱, 地點: e.地點, 次數: count[e.編號] }))
    .sort((a, b) => b.次數 - a.次數);
}

function showFrequentFaults10() {
  const list = findFrequentFaults10(30, 2);
  showLineResult(list.length
    ? '30 天內報修 2 次以上：\n' + list.map(e => `${e.名稱}（${e.地點}）${e.次數} 次`).join('\n')
    : '30 天內沒有設備報修 2 次以上');
}

// ===== C2. 結案後評分 =====

// 在「報修」最右邊加上「評分」欄，已經有就不重複加
function setupRating10() {
  const sheet = getCourseSpreadsheet().getSheetByName(TICKET_SHEET);
  const header = sheet.getDataRange().getDisplayValues()[0];
  if (!header.includes('評分')) sheet.getRange(1, header.length + 1).setValue('評分').setFontWeight('bold');
  showLineResult('「報修」已有「評分」欄');
}

// 評分 F004 5。不是這個指令時回傳 null，交給後面的程式處理
function rateCommand10(userId, text) {
  const m = text.match(/^評分\s*(F\d{3,})\s+(\S+)$/i);
  if (!m) return null;
  if (!/^[1-5]$/.test(m[2])) throw new Error('評分請填 1 到 5');
  const ticket = withRepairLock_(() => {
    const own = findOwnTicket_(m[1], { userId: userId });
    if (own.狀態 !== '已完成') throw new Error('修好之後才能評分');
    if (own.評分) throw new Error('這筆報修已經評分過');
    return setTicketFields_(own, { 評分: m[2] });
  });
  return textMessage(`謝謝你的評分：${ticket.設備名稱} ${ticket.評分} 分`, MAIN_MENU);
}

// ===== C3. 平均處理天數 =====

// 已完成的報修，從報修到完成平均幾天。沒有資料時回傳 null
function averageRepairDays10() {
  const days = listTickets()
    .filter(t => t.狀態 === '已完成')
    .map(t => (new Date(t.更新時間.slice(0, 10)) - new Date(t.報修時間.slice(0, 10))) / 86400000);
  if (days.length === 0) return null;
  return Math.round(days.reduce((sum, d) => sum + d, 0) / days.length * 10) / 10;
}

function showAverageDays10() {
  const avg = averageRepairDays10();
  showLineResult(avg === null ? '還沒有已完成的報修' : `平均處理 ${avg} 天`);
}
