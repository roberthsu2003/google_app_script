/**
 * 單元 10 ｜ 報名服務：報名、取消、查詢、綁定 LINE
 *
 * 「報名」工作表：
 *   報名編號 | 報名時間 | 活動編號 | 活動名稱 | 姓名 | Email | LINE userId | 狀態 | 已提醒
 *
 * 和單元 05 的「活動服務」一樣，這裡只處理資料，不管請求從哪裡來：
 * 網頁（03-api.gs）和 LINE（12-line-registration.gs）都呼叫同一組函式。
 */

const REG_SHEET = '報名';
const REG_HEADER = ['報名編號', '報名時間', '活動編號', '活動名稱', '姓名', 'Email', 'LINE userId', '狀態', '已提醒'];
const COL = {}; REG_HEADER.forEach((h, i) => { COL[h] = i; }); // 欄位名稱 → 索引，例如 COL['狀態'] = 7

/**
 * 報名活動。
 * @param {{eventId: string, name: string, email: string}} data
 * @return {Object} 報名結果（給前端顯示）
 */
function registerForEvent(data) {
  const input = validateRegistration(data);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // 多人同時報名時，一次只處理一個，避免超賣
  let reg, event;
  try {
    event = readEvents().find(e => e['編號'] === input.eventId);
    if (!event) throw new Error('找不到活動：' + input.eventId);
    if (event['剩餘名額'] <= 0) throw new Error(`「${event['名稱']}」已額滿`);

    const dup = readRegistrations().find(r =>
      r['活動編號'] === input.eventId && r['Email'] === input.email && r['狀態'] === '已報名');
    if (dup) throw new Error(`這個 Email 已經報名過「${event['名稱']}」（報名編號 ${dup['報名編號']}）`);

    reg = {
      報名編號: nextRegistrationId(), 報名時間: new Date(), 活動編號: event['編號'], 活動名稱: event['名稱'],
      姓名: input.name, Email: input.email, 'LINE userId': '', 狀態: '已報名', 已提醒: '',
    };
    getRegSheet().appendRow(REG_HEADER.map(h => reg[h]));
    changeRegisteredCount(event, +1);
    SpreadsheetApp.flush(); // 先把資料真正寫入，再釋放鎖，下一個人才會讀到最新名額
  } finally {
    lock.releaseLock();
  }

  // 寄確認信放在鎖的外面：寄信比較慢，不要讓其他人等
  let mailed = true;
  try {
    sendConfirmation(reg, event);
  } catch (err) {
    mailed = false;
    console.error('確認信寄送失敗：' + err.message);
  }
  return Object.assign(toPublicRegistration(reg, event), { 確認信: mailed ? '已寄出' : '寄送失敗' });
}

/**
 * 取消報名。需要報名編號 + Email 都正確，避免別人亂取消。
 */
function cancelRegistration(regId, email) {
  if (!regId || !email) throw new Error('請提供報名編號與 Email');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const reg = readRegistrations().find(r => r['報名編號'] === String(regId).trim().toUpperCase());
    if (!reg || reg['Email'] !== String(email).trim().toLowerCase()) throw new Error('報名編號或 Email 不正確');
    if (reg['狀態'] !== '已報名') throw new Error('這筆報名已經取消了');

    getRegSheet().getRange(reg._row, COL['狀態'] + 1).setValue('已取消');
    const event = readEvents().find(e => e['編號'] === reg['活動編號']);
    if (event) changeRegisteredCount(event, -1);
    SpreadsheetApp.flush();
    reg['狀態'] = '已取消';
    return toPublicRegistration(reg, event);
  } finally {
    lock.releaseLock();
  }
}

/**
 * 綁定 LINE：報名編號 + Email 正確，就把 LINE userId 寫入這筆報名。
 * 之後提醒會改用 LINE 傳送，也可以在 LINE 查詢、取消。
 */
function bindLine(regId, email, userId) {
  const reg = readRegistrations().find(r => r['報名編號'] === String(regId).toUpperCase());
  if (!reg || reg['Email'] !== String(email).trim().toLowerCase()) throw new Error('報名編號或 Email 不正確');
  if (reg['狀態'] === '已取消') throw new Error('這筆報名已經取消了');
  getRegSheet().getRange(reg._row, COL['LINE userId'] + 1).setValue(userId);
  reg['LINE userId'] = userId;
  return reg;
}

// 某個 LINE 使用者綁定的報名（只列出「已報名」）
function findRegistrationsByLine(userId) {
  return readRegistrations().filter(r => r['LINE userId'] === userId && r['狀態'] === '已報名');
}

/**
 * 管理用：列出報名名單（需要 API 金鑰）。不回傳 LINE userId。
 * @param {string} eventId 省略時列出全部
 */
function listRegistrations(eventId) {
  return readRegistrations()
    .filter(r => !eventId || r['活動編號'] === eventId)
    .map(r => ({
      報名編號: r['報名編號'], 報名時間: formatDateTime(r['報名時間']), 活動編號: r['活動編號'], 活動名稱: r['活動名稱'],
      姓名: r['姓名'], Email: r['Email'], 已綁定LINE: !!r['LINE userId'], 狀態: r['狀態'],
    }));
}

// ===== 內部使用的函式 =====

function validateRegistration(data) {
  if (!data) throw new Error('缺少報名資料');
  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const eventId = String(data.eventId || '').trim().toUpperCase();
  const errors = [];
  if (!eventId) errors.push('請選擇活動');
  if (!name) errors.push('請填寫姓名');
  if (name.length > 30) errors.push('姓名太長');
  // 任何人都能送出報名。= + - @ 開頭的文字會被試算表當成公式，所以不接受
  if (/^[=+\-@]/.test(name) || /^[=+\-@]/.test(email)) errors.push('姓名與 Email 不能用 = + - @ 開頭');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email 格式不正確');
  if (errors.length) throw new Error(errors.join('；'));
  return { name, email, eventId };
}

function readRegistrations() {
  const values = getRegSheet().getDataRange().getValues();
  return values.slice(1).map((row, i) => {
    const r = { _row: i + 2 };
    REG_HEADER.forEach((h, j) => { r[h] = row[j]; });
    r['Email'] = String(r['Email']).toLowerCase();
    return r;
  });
}

// 報名編號：R0001、R0002…
function nextRegistrationId() {
  const max = readRegistrations().reduce((m, r) => Math.max(m, Number(String(r['報名編號']).slice(1)) || 0), 0);
  return 'R' + String(max + 1).padStart(4, '0');
}

// 更新「活動」工作表的已報名人數
function changeRegisteredCount(event, delta) {
  const sheet = getEventSheet();
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = header.indexOf('已報名') + 1;
  sheet.getRange(event._row, col).setValue(Math.max(0, Number(event['已報名']) + delta));
}

// 給前端看的報名資料（不含 LINE userId）
function toPublicRegistration(reg, event) {
  return {
    報名編號: reg['報名編號'], 活動編號: reg['活動編號'], 活動名稱: reg['活動名稱'], 姓名: reg['姓名'], 狀態: reg['狀態'],
    日期: event ? event['日期'] : '', 地點: event ? event['地點'] : '',
    日曆連結: event ? calendarLink(event) : '',
  };
}

function formatDateTime(d) {
  return d instanceof Date ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(d);
}

function getRegSheet() {
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName(REG_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(REG_SHEET);
    sheet.getRange(1, 1, 1, REG_HEADER.length).setValues([REG_HEADER])
      .setFontWeight('bold').setBackground('#ead1dc');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
