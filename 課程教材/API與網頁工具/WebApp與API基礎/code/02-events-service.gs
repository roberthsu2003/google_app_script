/**
 * 「Web App 與 API 基礎」 ｜ 資料層：活動資料的查詢、新增、修改、刪除
 *
 * 這個檔案只負責「操作試算表」，不管資料是從網頁、LINE 還是編輯器來的。
 * 03-api.gs 負責「接收網路請求」，再呼叫這裡的函式。
 * 這種分工讓同一套資料功能，之後可以同時給網頁介面和 LINE 機器人使用。
 */

const EDITABLE_FIELDS = ['名稱', '日期', '地點', '名額', '說明']; // 允許透過 API 修改的欄位

// 讀取所有活動（物件陣列），日期轉成文字，並加上「剩餘名額」
function readEvents() {
  const sheet = getEventSheet();
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  return values.slice(1)
    .map((row, i) => {
      const record = { _row: i + 2 }; // 記住在第幾列（內部使用，不回傳給前端）
      header.forEach((name, j) => {
        const v = row[j];
        record[name] = v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : v;
      });
      record['剩餘名額'] = Math.max(Number(record['名額']) - Number(record['已報名']), 0);
      return record;
    })
    .filter(record => record['編號'] !== ''); // 記好列號才略過空白列，否則會改到別的活動
}

// 移除內部欄位，準備回傳給 API 使用者
function toPublic(record) {
  const copy = Object.assign({}, record);
  delete copy._row;
  return copy;
}

/**
 * 查詢活動列表。
 * @param {string} keyword （可省略）在名稱、地點、說明中搜尋
 */
function listEvents(keyword) {
  let events = readEvents();
  if (keyword) {
    const k = String(keyword).toLowerCase();
    events = events.filter(e =>
      [e['名稱'], e['地點'], e['說明']].join(' ').toLowerCase().includes(k)
    );
  }
  return events.map(toPublic);
}

// 查詢單一活動，找不到時丟出錯誤
function getEvent(id) {
  const event = readEvents().find(e => e['編號'] === id);
  if (!event) throw new Error('找不到活動：' + id);
  return toPublic(event);
}

// 新增活動，回傳新增的活動
function addEvent(data) {
  validateEvent(data, true);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // 避免兩人同時新增拿到相同編號
  try {
    const events = readEvents();
    const maxNo = events.reduce((max, e) => Math.max(max, Number(String(e['編號']).slice(1)) || 0), 0);
    const id = 'E' + String(maxNo + 1).padStart(3, '0');
    getEventSheet().appendRow([id, data['名稱'], data['日期'], data['地點'] || '', Number(data['名額']), 0, data['說明'] || '']);
    return getEvent(id);
  } finally {
    lock.releaseLock();
  }
}

// 修改活動的部分欄位，回傳修改後的活動
function updateEvent(id, data) {
  validateEvent(data, false);
  const sheet = getEventSheet();
  const event = readEvents().find(e => e['編號'] === id);
  if (!event) throw new Error('找不到活動：' + id);

  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  Object.keys(data).forEach(field => {
    if (EDITABLE_FIELDS.indexOf(field) === -1) return; // 不允許修改的欄位（例如編號、已報名）直接忽略
    sheet.getRange(event._row, header.indexOf(field) + 1).setValue(data[field]);
  });
  return getEvent(id);
}

// 刪除活動
function deleteEvent(id) {
  const event = readEvents().find(e => e['編號'] === id);
  if (!event) throw new Error('找不到活動：' + id);
  getEventSheet().deleteRow(event._row);
  return { 編號: id };
}

/**
 * 檢查資料是否正確，錯誤時丟出清楚的中文訊息。
 * @param {Object} data 要檢查的資料
 * @param {boolean} isNew 是否為新增（新增時名稱、日期、名額為必填）
 */
function validateEvent(data, isNew) {
  if (!data || typeof data !== 'object') throw new Error('缺少 data 資料');
  if (isNew) {
    ['名稱', '日期', '名額'].forEach(f => {
      if (data[f] === undefined || data[f] === '') throw new Error(`「${f}」為必填`);
    });
  }
  if (data['日期'] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(data['日期'])) {
    throw new Error('「日期」格式必須是 yyyy-MM-dd，例如 2027-01-09');
  }
  if (data['名額'] !== undefined) {
    const n = Number(data['名額']);
    if (!Number.isInteger(n) || n <= 0) throw new Error('「名額」必須是正整數');
  }
}

function getEventSheet() {
  const sheet = getCourseSpreadsheet().getSheetByName(EVENT_SHEET);
  if (!sheet) throw new Error('找不到「' + EVENT_SHEET + '」工作表，請先執行 setup05()');
  return sheet;
}

// 在編輯器中直接測試資料層（不需要部署）
function testService() {
  console.log(listEvents().length + ' 筆活動');
  console.log(listEvents('線上').map(e => e['名稱']));
  console.log(getEvent('E003'));
}
