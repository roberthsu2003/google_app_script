/**
 * 單元 10 ｜ 延伸挑戰參考答案
 *
 * C1 候補名單：在 03-api.gs 的 ROUTES 中改成
 *        register: b => registerWithWaitlist(b.data),
 *        cancel: b => cancelWithPromotion(b.id, b.email),
 *     並把 12-line-registration.gs「確定取消」中的 cancelRegistration 改成 cancelWithPromotion
 * C2 簽到：在 12-line-registration.gs 的 handleRegistrationCommands() 最前面加入
 *        if (handleCheckin(event, text)) return true;
 * C3 活動後問卷：指令碼屬性 SURVEY_URL 設為 Google 表單網址，每天執行 sendSurveyAfterEvent()
 */

// 確保「報名」工作表有某個欄位（沒有就加在最後），回傳欄號（從 1 開始）
function ensureRegColumn(name) {
  const sheet = getRegSheet();
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  let col = header.indexOf(name) + 1;
  if (col === 0) {
    col = header.length + 1;
    sheet.getRange(1, col).setValue(name).setFontWeight('bold');
  }
  return col;
}

// 有綁定 LINE 就推播，否則寄信
function notifyRegistrant(reg, subject, text) {
  if (reg['LINE userId'] && reg['LINE userId'] !== 'U_TEST_USER') {
    linePush(reg['LINE userId'], textMessage(text));
  } else {
    MailApp.sendEmail(reg['Email'], subject, `${reg['姓名']} 您好：\n\n${text}`);
  }
}

// ===== C1：候補名單 =====
function registerWithWaitlist(data) {
  try {
    return registerForEvent(data);
  } catch (err) {
    if (!/已額滿/.test(err.message)) throw err;
  }
  // 額滿：登記為候補
  const input = validateRegistration(data);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const event = readEvents().find(e => e['編號'] === input.eventId);
    const regs = readRegistrations().filter(r => r['活動編號'] === input.eventId);
    if (regs.some(r => r['Email'] === input.email && r['狀態'] !== '已取消')) {
      throw new Error('這個 Email 已經報名或候補過這個活動');
    }
    const reg = {
      報名編號: nextRegistrationId(), 報名時間: new Date(), 活動編號: event['編號'], 活動名稱: event['名稱'],
      姓名: input.name, Email: input.email, 'LINE userId': '', 狀態: '候補', 已提醒: '',
    };
    getRegSheet().appendRow(REG_HEADER.map(h => reg[h]));
    const order = regs.filter(r => r['狀態'] === '候補').length + 1;
    return Object.assign(toPublicRegistration(reg, event), { 候補順位: order });
  } finally {
    lock.releaseLock();
  }
}

function cancelWithPromotion(regId, email) {
  const reg = readRegistrations().find(r => r['報名編號'] === String(regId).trim().toUpperCase());
  if (reg && reg['狀態'] === '候補' && reg['Email'] === String(email).trim().toLowerCase()) {
    getRegSheet().getRange(reg._row, COL['狀態'] + 1).setValue('已取消'); // 取消候補：不影響已報名人數
    reg['狀態'] = '已取消';
    return toPublicRegistration(reg, readEvents().find(e => e['編號'] === reg['活動編號']));
  }
  const result = cancelRegistration(regId, email);
  promoteWaitlist(result['活動編號']);
  return result;
}

// 有名額時，把最早的候補轉為正式報名並通知
function promoteWaitlist(eventId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const event = readEvents().find(e => e['編號'] === eventId);
    if (!event || event['剩餘名額'] <= 0) return null;
    const next = readRegistrations().find(r => r['活動編號'] === eventId && r['狀態'] === '候補');
    if (!next) return null;
    getRegSheet().getRange(next._row, COL['狀態'] + 1).setValue('已報名');
    changeRegisteredCount(event, +1);
    notifyRegistrant(next, `【候補成功】${event['名稱']}`,
      `🎉 你候補的「${event['名稱']}」有名額了，已為你轉為正式報名！\n📅 ${event['日期']}　📍 ${event['地點']}\n報名編號：${next['報名編號']}`);
    return next['報名編號'];
  } finally {
    lock.releaseLock();
  }
}

// ===== C2：活動當天 LINE 簽到 =====
function handleCheckin(event, text) {
  const m = text.match(/^簽到\s*(R\d{4})$/i);
  if (!m) return false;
  const userId = event.source.userId;
  const reg = findRegistrationsByLine(userId).find(r => r['報名編號'] === m[1].toUpperCase());
  const reply = msg => lineReply(event.replyToken, textMessage(msg));

  if (!reg) { reply('找不到這筆報名（需要先綁定 LINE）'); return true; }
  const ev = readEvents().find(e => e['編號'] === reg['活動編號']);
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  if (!ev || ev['日期'] !== today) { reply(`「${reg['活動名稱']}」不是今天的活動，活動當天才能簽到喔`); return true; }

  const col = ensureRegColumn('簽到時間');
  const cell = getRegSheet().getRange(reg._row, col);
  if (cell.getValues()[0][0]) { reply('你已經簽到過了 👍'); return true; }
  cell.setValue(new Date());
  reply(`✅ 簽到成功！歡迎參加「${reg['活動名稱']}」`);
  return true;
}

// ===== C3：活動隔天寄送滿意度問卷 =====
function sendSurveyAfterEvent() {
  const url = PropertiesService.getScriptProperties().getProperty('SURVEY_URL');
  if (!url) throw new Error('請先在指令碼屬性設定 SURVEY_URL（Google 表單網址）');
  const tz = Session.getScriptTimeZone();
  const yesterday = Utilities.formatDate(new Date(Date.now() - 24 * 3600 * 1000), tz, 'yyyy-MM-dd');
  const events = {};
  readEvents().forEach(e => { if (e['日期'] === yesterday) events[e['編號']] = e; });

  const col = ensureRegColumn('已寄問卷');
  const sheet = getRegSheet();
  const values = sheet.getDataRange().getValues();
  let count = 0;
  readRegistrations().forEach((r, i) => {
    if (!events[r['活動編號']] || r['狀態'] !== '已報名' || values[i + 1][col - 1]) return;
    try {
      notifyRegistrant(r, `【問卷】${r['活動名稱']} 滿意度調查`,
        `感謝參加「${r['活動名稱']}」！🙏\n請花 1 分鐘填寫問卷，幫助我們做得更好：\n${url}`);
      sheet.getRange(r._row, col).setValue(new Date());
      count++;
    } catch (err) {
      console.error(`${r['報名編號']} 問卷寄送失敗：${err.message}`);
    }
  });
  console.log(`已寄出 ${count} 份問卷`);
  return count;
}
