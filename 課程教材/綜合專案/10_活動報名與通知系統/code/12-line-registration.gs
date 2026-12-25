/**
 * 單元 10 ｜ LINE 報名指令
 *
 *   報名 E001                 → 提供報名網址
 *   綁定 R0001 me@gmail.com   → 把報名綁定到這個 LINE 帳號（之後用 LINE 提醒）
 *   我的報名                  → 列出已綁定的報名
 *   取消 R0001                → 先確認，再取消（只能取消綁定在自己 LINE 的報名）
 *
 * 04-bot-commands.gs 的 handleTextMessage() 最前面會先呼叫這裡。
 * 回傳 true 表示已經處理，false 表示不是報名指令。
 */
function handleRegistrationCommands(event, text) {
  const userId = event.source.userId;
  const reply = messages => lineReply(event.replyToken, messages);
  let m;

  // 報名 E001
  if ((m = text.match(/^報名\s*(E\d{3})$/i))) {
    const e = listEvents().find(x => x['編號'] === m[1].toUpperCase());
    if (!e) { reply(textMessage('找不到這個活動，傳「活動」看看有哪些活動吧')); return true; }
    if (e['剩餘名額'] <= 0) { reply(textMessage(`「${e['名稱']}」已額滿 😢`, ['活動'])); return true; }
    const site = PropertiesService.getScriptProperties().getProperty('SITE_URL');
    reply(textMessage(
      `📝 報名「${e['名稱']}」（剩餘 ${e['剩餘名額']} 位）\n` +
      (site ? `請到這裡填寫：\n${site}?event=${e['編號']}\n\n` : '請到活動網站報名。\n\n') +
      `報名後傳「綁定 報名編號 Email」，就能用 LINE 收到提醒！`));
    return true;
  }

  // 綁定 R0001 me@gmail.com
  if ((m = text.match(/^綁定\s*(R\d{4})\s+(\S+@\S+)$/i))) {
    try {
      const reg = bindLine(m[1], m[2], userId);
      reply(textMessage(`✅ 綁定成功！\n活動：${reg['活動名稱']}\n活動前一天會用 LINE 提醒你。`, ['我的報名', '活動']));
    } catch (err) {
      reply(textMessage('❌ ' + err.message + '\n格式：綁定 R0001 你的Email'));
    }
    return true;
  }
  if (text.startsWith('綁定')) {
    reply(textMessage('格式：綁定 報名編號 Email\n例如：綁定 R0001 me@gmail.com\n（報名編號在報名確認信中）'));
    return true;
  }

  // 我的報名
  if (text === '我的報名') {
    const regs = findRegistrationsByLine(userId);
    if (regs.length === 0) {
      reply(textMessage('目前沒有綁定的報名。\n報名後傳「綁定 報名編號 Email」即可在這裡查詢。', ['活動']));
      return true;
    }
    const events = {};
    listEvents().forEach(e => { events[e['編號']] = e; });
    const lines = regs.map(r => {
      const e = events[r['活動編號']] || {};
      return `${r['報名編號']}｜${r['活動名稱']}\n　📅 ${e['日期'] || ''}　📍 ${e['地點'] || ''}`;
    });
    reply(textMessage('📋 你的報名：\n' + lines.join('\n') + '\n\n要取消請傳「取消 報名編號」'));
    return true;
  }

  // 取消 R0001 → 先確認
  if ((m = text.match(/^取消\s*(R\d{4})$/i))) {
    const reg = findRegistrationsByLine(userId).find(r => r['報名編號'] === m[1].toUpperCase());
    if (!reg) { reply(textMessage('找不到這筆報名（只能取消已綁定在這個 LINE 帳號的報名）')); return true; }
    reply(textMessage(`確定要取消「${reg['活動名稱']}」的報名嗎？`, ['確定取消 ' + reg['報名編號'], '不用了']));
    return true;
  }

  // 確定取消 R0001
  if ((m = text.match(/^確定取消\s*(R\d{4})$/i))) {
    const reg = findRegistrationsByLine(userId).find(r => r['報名編號'] === m[1].toUpperCase());
    if (!reg) { reply(textMessage('找不到這筆報名，可能已經取消了')); return true; }
    cancelRegistration(reg['報名編號'], reg['Email']);
    reply(textMessage(`已取消「${reg['活動名稱']}」的報名。`, ['活動', '我的報名']));
    return true;
  }

  if (text === '不用了') {
    reply(textMessage('好的，報名保留 👍'));
    return true;
  }

  return false;
}

// ===== 模擬測試 =====
// 用自己的信箱報名 E005，再模擬綁定與查詢。重複執行會沿用同一筆報名。
function simulateRegister() {
  const email = Session.getEffectiveUser().getEmail().toLowerCase();
  const old = readRegistrations().find(r =>
    r['活動編號'] === 'E005' && r['Email'] === email && r['狀態'] === '已報名');
  const id = old ? old['報名編號'] : registerForEvent({ eventId: 'E005', name: '測試學員', email: email })['報名編號'];
  simulateText(`綁定 ${id} ${email}`);
  simulateText('我的報名');
  showLineResult((old ? '沿用原本的報名\n' : '') + lastTestReply);
}
