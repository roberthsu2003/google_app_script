/**
 * 「設備報修系統」 ｜ 報修的資料與規則
 *
 * 網頁、LINE 和試算表選單都呼叫這裡的函式，所以規則只要寫一次。
 *
 * 規則：
 *   1. 同一台設備只能有一筆「未結案」的報修（待處理、處理中）
 *   2. 查詢、取消要核對身分：網頁用編號＋Email，LINE 用綁定的帳號
 *   3. 只有「待處理」可以由報修人取消
 *   4. 「已完成」「已取消」不能再修改，改成「已完成」要寫處理說明
 */

const OPEN_STATUS = ['待處理', '處理中'];

// 可以公開的設備欄位。「保管人」不在清單裡，所以網頁看不到
const PUBLIC_EQUIPMENT = ['編號', '名稱', '地點'];

// 回傳給報修人的欄位，沒有 Email 與 LINE userId
const PUBLIC_TICKET = ['編號', '報修時間', '設備名稱', '地點', '問題', '狀態', '處理說明', '更新時間'];

// ===== 讀取 =====

function repairToday() {
  return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
}

function repairNow_() {
  return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm');
}

// 從某一天往前或往後推算，例如 shiftDay_('2027-01-05', -1) 是 2027-01-04
function shiftDay_(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// 讀取整張工作表，每列轉成 { 欄位名稱: 內容 }，row 是工作表的列號
function readRepairSheet_(name) {
  const sheet = getCourseSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error(`找不到「${name}」，請先建立範例資料`);
  const [header, ...rows] = sheet.getDataRange().getDisplayValues();
  return rows
    .map((r, i) => {
      const item = { row: i + 2 };
      header.forEach((title, c) => { item[title] = r[c]; });
      return item;
    })
    .filter(item => item.編號);
}

function pick_(item, fields) {
  const result = {};
  fields.forEach(name => { result[name] = item[name]; });
  return result;
}

function listEquipment() {
  return readRepairSheet_(EQUIPMENT_SHEET)
    .filter(e => e.可報修 === '是')
    .map(e => pick_(e, PUBLIC_EQUIPMENT));
}

function listTickets() {
  return readRepairSheet_(TICKET_SHEET);
}

function isOpenTicket(ticket) {
  return OPEN_STATUS.includes(ticket.狀態);
}

// 這個 LINE 帳號還沒結案的報修
function listMyTickets(userId) {
  return listTickets().filter(t => userId && t['LINE userId'] === userId && isOpenTicket(t));
}

function queryTicket(id, email) {
  return pick_(findOwnTicket_(id, { email: email }), PUBLIC_TICKET);
}

function getRepairStats() {
  const list = listTickets().filter(t => t.狀態 !== '已取消');
  return {
    全部: list.length,
    未結案: list.filter(isOpenTicket).length,
    已完成: list.filter(t => t.狀態 === '已完成').length,
  };
}

// ===== 新增與修改 =====

/**
 * 新增一筆報修。
 * @param {Object} input { equipmentId, problem, name, email, userId }
 *   網頁要填 email，LINE 會帶入 userId
 */
function createTicket(input) {
  const data = checkTicketInput_(input || {});
  const ticket = withRepairLock_(() => {
    const item = listEquipment().find(e => e.編號 === data.equipmentId);
    if (!item) throw new Error('找不到這項設備，或它不接受報修');

    // 拿到鎖之後才檢查，兩個人同時報修時，後面的人會看到前面那一筆
    const tickets = listTickets();
    const same = tickets.find(t => t.設備編號 === item.編號 && isOpenTicket(t));
    if (same) throw new Error(`${item.地點}的${item.名稱}已有人報修（${same.編號}，${same.狀態}），不用重複報修`);

    const now = repairNow_();
    const values = {
      編號: nextTicketId_(tickets), 報修時間: now, 設備編號: item.編號, 設備名稱: item.名稱, 地點: item.地點,
      問題: data.problem, 姓名: data.name, Email: data.email, 'LINE userId': data.userId,
      狀態: '待處理', 更新時間: now,
    };
    const sheet = getCourseSpreadsheet().getSheetByName(TICKET_SHEET);
    const row = sheet.getLastRow() + 1;
    sheet.getRange(row, 1, 1, TICKET_HEADER.length)
      .setValues([TICKET_HEADER.map(title => values[title] || '')]);
    return Object.assign({ row: row, 處理說明: '' }, values);
  });

  // 寄信比較慢，放在鎖的外面，不讓其他人等
  const result = pick_(ticket, PUBLIC_TICKET);
  result.確認信 = sendReceipt_(ticket);
  return result;
}

// 報修人取消。who 是 { email } 或 { userId }
function cancelTicket(id, who) {
  return withRepairLock_(() => {
    const ticket = findOwnTicket_(id, who);
    if (ticket.狀態 !== '待處理') throw new Error(`這筆報修${ticket.狀態}，不能取消`);
    return pick_(setTicketFields_(ticket, { 狀態: '已取消', 更新時間: repairNow_() }), PUBLIC_TICKET);
  });
}

// 總務更新狀態，並通知報修人
function updateTicket(id, status, note) {
  const text = checkText_(note, '處理說明', 0, 200);
  if (!['處理中', '已完成'].includes(status)) throw new Error('狀態只能改成「處理中」或「已完成」');
  if (status === '已完成' && !text) throw new Error('改成「已完成」前，請填寫處理說明');

  const ticket = withRepairLock_(() => {
    const old = listTickets().find(t => t.編號 === normalizeId_(id));
    if (!old) throw new Error('找不到這筆報修');
    if (!isOpenTicket(old)) throw new Error(`這筆報修${old.狀態}，不能再修改`);
    if (old.狀態 === status) throw new Error(`這筆報修已經是「${status}」`);
    return setTicketFields_(old, { 狀態: status, 處理說明: text || old.處理說明, 更新時間: repairNow_() });
  });
  return { 編號: ticket.編號, 狀態: ticket.狀態, 通知: notifyReporter_(ticket) };
}

// 把網頁的報修綁定到 LINE 帳號，之後用 LINE 通知
function bindTicket(id, email, userId) {
  return withRepairLock_(() => {
    const ticket = findOwnTicket_(id, { email: email });
    if (!isOpenTicket(ticket)) throw new Error(`這筆報修${ticket.狀態}，不用綁定`);
    return setTicketFields_(ticket, { 'LINE userId': userId });
  });
}

// ===== 內部函式 =====

// 同一時間只讓一個人修改，避免編號重複或同一台設備出現兩筆
function withRepairLock_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const result = work();
    SpreadsheetApp.flush();   // 釋放鎖之前，確定資料已寫入
    return result;
  } finally {
    lock.releaseLock();
  }
}

function checkTicketInput_(input) {
  const email = String(input.email || '').trim().toLowerCase();
  const userId = input.userId || '';
  if (!userId && !(/^[^\s@=+-][^\s@]*@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 100)) {
    throw new Error('Email 格式不正確');
  }
  return {
    equipmentId: normalizeId_(input.equipmentId),
    problem: checkText_(input.problem, '問題描述', 2, 200),
    name: checkText_(input.name, '姓名', 1, 30),
    email: email,
    userId: userId,
  };
}

// 檢查長度，並拒絕會被試算表當成公式的開頭
function checkText_(value, label, min, max) {
  const text = String(value === undefined || value === null ? '' : value).trim();
  if (text.length < min || text.length > max) throw new Error(`${label}請填 ${min} 到 ${max} 個字`);
  if (/^[=+\-@]/.test(text)) throw new Error(`${label}的開頭不能是 = + - @`);
  return text;
}

function normalizeId_(id) {
  return String(id || '').trim().toUpperCase();
}

// 編號和身分都正確才找得到。錯誤訊息不說明是哪一項錯，避免別人猜編號
function findOwnTicket_(id, who) {
  const email = String(who.email || '').trim().toLowerCase();
  const ticket = listTickets().find(t => t.編號 === normalizeId_(id) &&
    (who.userId ? t['LINE userId'] === who.userId : email !== '' && t.Email.toLowerCase() === email));
  if (!ticket) throw new Error(who.userId ? '找不到這筆報修，請先綁定' : '報修編號或 Email 不正確');
  return ticket;
}

// 依標題找到欄位再寫入，自己在右邊加欄位也不會寫錯格
function setTicketFields_(ticket, fields) {
  const sheet = getCourseSpreadsheet().getSheetByName(TICKET_SHEET);
  const header = sheet.getDataRange().getDisplayValues()[0];
  Object.keys(fields).forEach(name => {
    const col = header.indexOf(name) + 1;
    if (col === 0) throw new Error(`「報修」缺少「${name}」欄`);
    sheet.getRange(ticket.row, col).setValue(fields[name]);
  });
  return Object.assign({}, ticket, fields);
}

function nextTicketId_(tickets) {
  const last = Math.max(0, ...tickets.map(t => Number(t.編號.slice(1)) || 0));
  return 'F' + String(last + 1).padStart(3, '0');
}
