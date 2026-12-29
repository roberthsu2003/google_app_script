/**
 * 「LINE 訂便當」 ｜ 訂便當的資料：菜單、訂單、統計
 *
 *   菜單      代號 | 品名 | 價格 | 供應 | 說明
 *   訂單      編號 | 日期 | userId | 姓名 | 代號 | 品名 | 單價 | 數量 | 小計 | 狀態 | 更新時間
 *   訂餐設定  項目 | 內容（截止時間、每人上限）
 *
 * 規則：每人每天一筆訂單。再訂一次就取代原本的內容，截止後不能再改。
 */

const MENU_SHEET = '菜單';
const ORDER_SHEET = '訂單';
const LUNCH_CONFIG_SHEET = '訂餐設定';
const ORDER_HEADER = ['編號', '日期', 'userId', '姓名', '代號', '品名', '單價', '數量', '小計', '狀態', '更新時間'];

// 由 Worker 觸發時沒有「目前開啟的試算表」，所以用 ID 開啟
function getCourseSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先從選單執行「① 建立範例資料」');
  return SpreadsheetApp.openById(id);
}

// 建立範例資料。已有「菜單」時停止，不會清掉你的資料
function setup08() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  if (ss.getSheetByName(MENU_SHEET)) return showLineResult('「菜單」已存在，沒有覆蓋');

  createLunchSheet_(ss, MENU_SHEET, [
    ['代號', '品名', '價格', '供應', '說明'],
    ['A', '雞腿便當', 110, '是', '滷雞腿，附三樣配菜'],
    ['B', '排骨便當', 100, '是', '炸排骨，附三樣配菜'],
    ['C', '鯖魚便當', 120, '是', '烤鯖魚，附三樣配菜'],
    ['D', '素食便當', 95, '是', '蛋奶素'],
    ['E', '滷肉飯', 70, '否', '附燙青菜'],
    ['F', '雞胸沙拉', 130, '是', '和風醬'],
  ]);
  createLunchSheet_(ss, LUNCH_CONFIG_SHEET, [
    ['項目', '內容'],
    ['截止時間', '23:59'],   // 練習時整天都能訂，正式使用改成 10:30
    ['每人上限', '10'],
  ]);
  createLunchSheet_(ss, ORDER_SHEET, [ORDER_HEADER]);
  createSampleOrders08();
  showLineResult('已建立 6 種便當與 3 筆測試訂單');
}

// 建立一張工作表。全部存成文字格式，避免日期和時間被自動轉換；數字欄另外處理
function createLunchSheet_(ss, name, rows) {
  const sheet = ss.insertSheet(name);
  sheet.getRange(1, 1, sheet.getMaxRows(), rows[0].length).setNumberFormat('@');
  rows[0].forEach((title, i) => {
    if (['價格', '單價', '數量', '小計'].includes(title)) {
      sheet.getRange(1, i + 1, sheet.getMaxRows(), 1).setNumberFormat('0');
    }
  });
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold').setBackground('#d9ead3');
  sheet.setFrozenRows(1);
  return sheet;
}

// 重建今天的 3 筆測試訂單。只移除測試同事的舊訂單，其他訂單保留
function createSampleOrders08() {
  const sheet = getOrderSheet_();
  const kept = sheet.getDataRange().getValues().slice(1)
    .filter(r => r[0] !== '' && !String(r[2]).startsWith('U_DEMO_'));
  const today = lunchToday();
  const demo = [
    ['L901', today, 'U_DEMO_1', '測試甲', 'A', '雞腿便當', 110, 1, 110, '已訂', today + ' 09:00'],
    ['L902', today, 'U_DEMO_2', '測試乙', 'B', '排骨便當', 100, 2, 200, '已訂', today + ' 09:05'],
    ['L903', today, 'U_DEMO_3', '測試丙', 'A', '雞腿便當', 110, 2, 220, '已訂', today + ' 09:10'],
  ];
  const rows = kept.concat(demo);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, ORDER_HEADER.length).clearContent();
  }
  sheet.getRange(2, 1, rows.length, ORDER_HEADER.length).setValues(rows);
  showLineResult('已建立今天的 3 筆測試訂單');
}

// ===== 讀取 =====

function lunchToday() {
  return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
}

// 讀取菜單。預設只列出「供應」是「是」的品項
function listMenu(includeStopped) {
  const sheet = getCourseSpreadsheet().getSheetByName(MENU_SHEET);
  if (!sheet) throw new Error('找不到「菜單」，請先建立範例資料');
  return sheet.getDataRange().getValues().slice(1)
    .filter(r => r[0] !== '')
    .map(r => ({ 代號: String(r[0]).trim().toUpperCase(), 品名: r[1], 價格: Number(r[2]), 供應: r[3] === '是', 說明: r[4] }))
    .filter(m => includeStopped || m.供應);
}

// 讀取設定，例如 getLunchConfig('截止時間')
function getLunchConfig(name) {
  const sheet = getCourseSpreadsheet().getSheetByName(LUNCH_CONFIG_SHEET);
  const rows = sheet ? sheet.getDataRange().getDisplayValues() : [];
  const row = rows.find(r => r[0] === name);
  if (!row || row[1] === '') throw new Error(`「訂餐設定」缺少「${name}」`);
  return row[1].trim();
}

// 現在是否還能訂餐。把時間轉成當天的第幾分鐘再比較，9:30 和 09:30 都可以
function isLunchOpen() {
  const minutes = text => {
    const m = text.match(/^(\d{1,2}):(\d{2})/);
    if (!m) throw new Error('「截止時間」請寫成 10:30 這種格式');
    return Number(m[1]) * 60 + Number(m[2]);
  };
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'HH:mm');
  return minutes(now) <= minutes(getLunchConfig('截止時間'));
}

// 今天有效的訂單。row 是工作表的列號，修改時會用到
function listTodayOrders() {
  const today = lunchToday();
  return getOrderSheet_().getDataRange().getValues()
    .map((r, i) => {
      const order = { row: i + 1 };
      ORDER_HEADER.forEach((title, c) => { order[title] = r[c]; });
      return order;
    })
    .filter(o => o.狀態 === '已訂' && String(o.日期) === today);
}

function findMyOrder(userId) {
  return listTodayOrders().find(o => o.userId === userId) || null;
}

// ===== 訂餐與取消：都回傳 { ok, message }，message 直接回覆給使用者 =====

function placeOrder(userId, code, qty) {
  const item = listMenu(true).find(m => m.代號 === code);
  if (!item) return { ok: false, message: `沒有「${code}」這個代號，請先看菜單` };
  if (!item.供應) return { ok: false, message: `今天沒有供應${item.品名}，請改選其他便當` };
  const max = Number(getLunchConfig('每人上限'));
  if (!Number.isInteger(qty) || qty < 1 || qty > max) {
    return { ok: false, message: `數量請填 1 到 ${max}` };
  }

  // 同時有人訂餐時排隊處理，避免編號重複
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!isLunchOpen()) return { ok: false, message: closedMessage_() };
    const sheet = getOrderSheet_();
    const mine = findMyOrder(userId);
    const total = item.價格 * qty;
    const values = [
      mine ? mine.編號 : nextOrderId_(sheet), lunchToday(), userId, findLunchUserName_(userId),
      item.代號, item.品名, item.價格, qty, total, '已訂',
      Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'),
    ];
    const row = mine ? mine.row : sheet.getLastRow() + 1;
    sheet.getRange(row, 1, 1, values.length).setValues([values]);
    SpreadsheetApp.flush();
    return { ok: true, message: `✅ ${mine ? '已改成' : '已訂'}：${item.品名} × ${qty}，共 ${total} 元` };
  } finally {
    lock.releaseLock();
  }
}

function cancelMyOrder(userId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const mine = findMyOrder(userId);
    if (!mine) return { ok: false, message: '你今天還沒有訂便當' };
    if (!isLunchOpen()) return { ok: false, message: closedMessage_() };
    setOrderStatus_(mine.row, '已取消');
    return { ok: true, message: `已取消：${mine.品名} × ${mine.數量}` };
  } finally {
    lock.releaseLock();
  }
}

// ===== 今日統計：打電話訂餐時使用 =====

function getTodaySummary() {
  const groups = {};
  listTodayOrders().forEach(o => {
    const g = groups[o.代號] || (groups[o.代號] = { 代號: o.代號, 品名: o.品名, 數量: 0, 小計: 0 });
    g.數量 += Number(o.數量);
    g.小計 += Number(o.小計);
  });
  const items = Object.values(groups).sort((a, b) => a.代號.localeCompare(b.代號));
  return {
    items: items,
    份數: items.reduce((sum, g) => sum + g.數量, 0),
    金額: items.reduce((sum, g) => sum + g.小計, 0),
  };
}

function writeTodaySummary() {
  const s = getTodaySummary();
  const rows = [['代號', '品名', '數量', '小計']]
    .concat(s.items.map(g => [g.代號, g.品名, g.數量, g.小計]))
    .concat([['合計', lunchToday(), s.份數, s.金額]]);
  const ss = getCourseSpreadsheet();
  const sheet = ss.getSheetByName('今日統計') || ss.insertSheet('今日統計');
  sheet.clear();
  sheet.getRange(1, 1, rows.length, 4).setValues(rows);
  sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#d9ead3');
  showLineResult(`今天共 ${s.份數} 份，${s.金額} 元`);
}

// ===== 內部函式 =====

function getOrderSheet_() {
  const sheet = getCourseSpreadsheet().getSheetByName(ORDER_SHEET);
  if (!sheet) throw new Error('找不到「訂單」，請先建立範例資料');
  return sheet;
}

function setOrderStatus_(row, status) {
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm');
  getOrderSheet_().getRange(row, 10, 1, 2).setValues([[status, now]]);
  SpreadsheetApp.flush();
}

// 測試訂單使用 L901 之後的編號，所以略過
function nextOrderId_(sheet) {
  const numbers = sheet.getDataRange().getValues().slice(1)
    .filter(r => !String(r[2]).startsWith('U_DEMO_'))
    .map(r => Number(String(r[0]).slice(1)) || 0);
  return 'L' + String(Math.max(0, ...numbers) + 1).padStart(3, '0');
}

function closedMessage_() {
  return `今天的訂餐已在 ${getLunchConfig('截止時間')} 截止，需要協助請洽總務`;
}

// 加入好友或傳訊息時，06-users.gs 已把名稱記在「使用者」
function findLunchUserName_(userId) {
  const row = getUserSheet().getDataRange().getValues().find(r => r[0] === userId);
  return row ? row[1] : '';
}
