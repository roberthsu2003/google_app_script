/**
 * 「設備報修系統」 ｜ 課堂練習 A 參考程式：有新報修時通知保管人
 * 放在 repair/gas/gs，需要 40-practice-common.gs。
 *
 * 使用方式：setupKeepers10x → notifyKeepers10x → setupKeeperTrigger10x
 */

const KEEPER_TEST_MODE = true;   // true：只寄給自己，也不記錄已通知
const KEEPER_SHEET = '保管人';

// 建立「保管人」工作表。Email 都先填自己的
function setupKeepers10x() {
  ensureTicketColumns10x(['已通知保管人']);
  const ss = getCourseSpreadsheet();
  if (ss.getSheetByName(KEEPER_SHEET)) return showLineResult('「保管人」已存在，沒有覆蓋');
  const me = Session.getEffectiveUser().getEmail();
  createRepairSheet_(ss, KEEPER_SHEET, [['姓名', 'Email'], ['測試總務', me], ['測試資訊', me]]);
  showLineResult('已建立 2 位保管人');
}

// 找出還沒通知的新報修，依保管人分組。只整理資料，不寄信
function groupByKeeper10x() {
  const keeperOf = {}, emailOf = {}, groups = {};
  readRepairSheet_(EQUIPMENT_SHEET).forEach(e => { keeperOf[e.編號] = e.保管人; });
  const [, ...rows] = getCourseSpreadsheet().getSheetByName(KEEPER_SHEET).getDataRange().getDisplayValues();
  rows.forEach(([name, email]) => { emailOf[name] = email; });

  listTickets().filter(t => t.狀態 === '待處理' && !t.已通知保管人).forEach(t => {
    const name = keeperOf[t.設備編號];
    if (!emailOf[name]) return console.warn(`${t.編號}：找不到保管人「${name || ''}」的 Email`);
    (groups[name] = groups[name] || { email: emailOf[name], tickets: [] }).tickets.push(t);
  });
  return groups;
}

// 同一位保管人有好幾筆時，合併成一封信
function notifyKeepers10x() {
  const groups = groupByKeeper10x();
  const names = Object.keys(groups);
  let count = 0;
  names.forEach(name => {
    const { email, tickets } = groups[name];
    MailApp.sendEmail(
      KEEPER_TEST_MODE ? Session.getEffectiveUser().getEmail() : email,
      `${KEEPER_TEST_MODE ? '【測試】' : ''}【新報修】${tickets.length} 筆`,
      `${name} 您好：\n\n你保管的設備有新的報修：\n\n${tickets.map(ticketLine_).join('\n')}`);
    count += tickets.length;
    if (!KEEPER_TEST_MODE) tickets.forEach(t => setTicketFields_(t, { 已通知保管人: repairNow_() }));
  });
  showLineResult(`${KEEPER_TEST_MODE ? '【測試模式】' : ''}已通知 ${names.length} 位保管人，共 ${count} 筆`);
}

// 每 5 分鐘檢查一次
function setupKeeperTrigger10x() {
  removeKeeperTrigger10x();
  ScriptApp.newTrigger('notifyKeepers10x').timeBased().everyMinutes(5).create();
  showLineResult('已安裝：每 5 分鐘檢查新報修');
}

function removeKeeperTrigger10x() {
  removeTriggers10x(['notifyKeepers10x']);
}
