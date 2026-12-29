/**
 * 「設備報修系統」 ｜ 通知：確認信、進度通知、逾期提醒與每日彙整
 *
 * 進度通知：有綁定 LINE 的用推播，沒有的寄 Email。
 * 逾期提醒與每日彙整：寄給總務（指令碼屬性 ADMIN_EMAIL，沒有設定時寄給自己）。
 */

const OVERDUE_DAYS = 3;   // 報修滿幾天還沒結案，就算逾期

// 報修確認信。寄信失敗不影響報修，只回報結果
function sendReceipt_(ticket) {
  if (!ticket.Email) return '沒有 Email，不寄確認信';
  try {
    MailApp.sendEmail(ticket.Email, `【報修 ${ticket.編號}】${ticket.設備名稱}`, [
      `${ticket.姓名} 您好：`, '',
      '已收到你的報修，總務會盡快處理。', '',
      `編號：${ticket.編號}`,
      `設備：${ticket.設備名稱}（${ticket.地點}）`,
      `問題：${ticket.問題}`, '',
      '想用 LINE 收到進度，請傳這段文字給報修小幫手：',
      `綁定 ${ticket.編號} ${ticket.Email}`,
    ].join('\n'));
    return '已寄出';
  } catch (err) {
    console.error(`確認信 ${ticket.編號} 失敗：${err.message}`);
    return '寄送失敗';
  }
}

// 狀態改變時通知報修人，回傳使用的方式
function notifyReporter_(ticket) {
  const text = [
    `報修 ${ticket.編號}：${ticket.設備名稱}（${ticket.地點}）`,
    `目前狀態：${ticket.狀態}`,
  ].concat(ticket.處理說明 ? [`處理說明：${ticket.處理說明}`] : []).join('\n');
  try {
    // U_TEST_USER 是選單模擬用的帳號，不能真的推播
    if (ticket['LINE userId'] && ticket['LINE userId'] !== 'U_TEST_USER') {
      linePush(ticket['LINE userId'], textMessage('🔧 ' + text));
      return 'LINE';
    }
    if (ticket.Email) {
      MailApp.sendEmail(ticket.Email, `【報修 ${ticket.編號}】${ticket.狀態}`, `${ticket.姓名} 您好：\n\n${text}`);
      return 'Email';
    }
    return '沒有可用的聯絡方式';
  } catch (err) {
    console.error(`通知 ${ticket.編號} 失敗：${err.message}`);
    return '通知失敗';
  }
}

// ===== 從試算表選單更新狀態 =====

function markProcessing() {
  updateSelectedTicket_('處理中');
}

function markDone() {
  updateSelectedTicket_('已完成');
}

function updateSelectedTicket_(status) {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveRange().getRow();
  const ticket = sheet.getName() === TICKET_SHEET && listTickets().find(t => t.row === row);
  if (!ticket) return ui.alert(`請先到「${TICKET_SHEET}」工作表，選取要處理的那一列。`);

  const res = ui.prompt(`${ticket.編號} 改成「${status}」`, '處理說明（報修人會看到）：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  try {
    const result = updateTicket(ticket.編號, status, res.getResponseText());
    ui.alert(`✅ 已更新，通知方式：${result.通知}`);
  } catch (err) {
    ui.alert('❌ ' + err.message);
  }
}

// ===== 逾期提醒 =====

// 報修當天算第 0 天，滿 OVERDUE_DAYS 天還沒結案就是逾期
function isOverdue(ticket) {
  return isOpenTicket(ticket) && ticket.報修時間.slice(0, 10) <= shiftDay_(repairToday(), -OVERDUE_DAYS);
}

// 逾期而且還沒提醒過的報修
function findOverdueToRemind() {
  return listTickets().filter(t => isOverdue(t) && !t.已提醒);
}

function ticketLine_(t) {
  return `${t.編號}｜${t.設備名稱}（${t.地點}）｜${t.狀態}｜${t.報修時間.slice(0, 10)} 報修｜${t.問題}`;
}

function previewOverdue() {
  const list = findOverdueToRemind();
  console.log(list.map(ticketLine_).join('\n'));
  showLineResult(`需要提醒 ${list.length} 筆${list.length ? '：' + list.map(t => t.編號).join('、') : ''}`);
}

function remindOverdue() {
  const list = findOverdueToRemind();
  if (list.length === 0) return showLineResult('沒有需要提醒的報修');
  MailApp.sendEmail(repairAdminEmail_(), `【逾期報修】${list.length} 筆`,
    `下列報修已滿 ${OVERDUE_DAYS} 天還沒結案：\n\n${list.map(ticketLine_).join('\n')}`);
  // 信寄出後才記錄。寄信失敗時程式會停在上一行，下次仍會提醒
  list.forEach(t => setTicketFields_(t, { 已提醒: repairToday() }));
  showLineResult(`已提醒 ${list.length} 筆逾期報修`);
}

// ===== 每日彙整 =====

function dailySummary() {
  const stats = getRepairStats();
  const open = listTickets().filter(isOpenTicket);
  MailApp.sendEmail(repairAdminEmail_(), `【報修彙整】未結案 ${stats.未結案} 筆`, [
    `全部 ${stats.全部} 筆，未結案 ${stats.未結案} 筆，已完成 ${stats.已完成} 筆`,
    `逾期 ${open.filter(isOverdue).length} 筆`, '',
    ...open.map(ticketLine_),
  ].join('\n'));
  showLineResult(`每日彙整已寄出，未結案 ${stats.未結案} 筆`);
}

function repairAdminEmail_() {
  return PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL') || Session.getEffectiveUser().getEmail();
}

// 每天早上 8 點寄彙整、9 點寄逾期提醒。先移除舊的，重複安裝也只會各有一個
function setupTriggers10() {
  removeTriggers10();
  ScriptApp.newTrigger('dailySummary').timeBased().everyDays(1).atHour(8).create();
  ScriptApp.newTrigger('remindOverdue').timeBased().everyDays(1).atHour(9).create();
  showLineResult('已安裝：每天 8 點每日彙整、9 點逾期提醒');
}

function removeTriggers10() {
  ScriptApp.getProjectTriggers()
    .filter(t => ['dailySummary', 'remindOverdue'].includes(t.getHandlerFunction()))
    .forEach(t => ScriptApp.deleteTrigger(t));
  showLineResult('已移除每日彙整與逾期提醒的觸發器');
}
