/**
 * 「Web App 與 API 基礎」 ｜ 課堂練習 B 參考程式：庫存查詢與出貨 API
 * 放在 unit05-practice/gs。同一個專案只能有一個 doGet 與 doPost，不要和其他題並存。
 *
 * 使用方式：先執行 createSampleStock、testGet、testShip，再部署為 Web App。
 *   GET  網址?action=list
 *   GET  網址?action=get&id=P001
 *   POST 網址  { "action": "ship", "key": "金鑰", "id": "P001", "qty": 5 }
 */

// 建立「庫存」與「出貨紀錄」、產生金鑰並記住試算表 ID（已存在會清空重建）
function createSampleStock() {
  const now = new Date();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const write = (name, rows) => {
    let sheet = ss.getSheetByName(name);
    if (sheet) sheet.clear(); else sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  };
  write('庫存', [
    ['商品編號', '商品名稱', '庫存數量', '安全庫存', '更新時間'],
    ['P001', '碳粉匣', 20, 10, now],
    ['P002', '影印紙', 8, 15, now],
    ['P003', '無線滑鼠', 12, 10, now],
    ['P004', '檔案夾', 100, 30, now],
  ]);
  write('出貨紀錄', [['時間', '商品編號', '商品名稱', '數量', '剩餘庫存']]);

  const props = PropertiesService.getScriptProperties();
  props.setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  if (!props.getProperty('API_KEY')) {
    props.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  }
  console.log('已建立「庫存」4 筆與「出貨紀錄」');
}

// Web App 在背景執行，依已儲存的 ID 開啟試算表
function getStockSheet(name) {
  const id = PropertiesService.getScriptProperties()
    .getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先執行 createSampleStock');
  return SpreadsheetApp.openById(id).getSheetByName(name);
}

// 讀取庫存，低於安全庫存的加上 low: true
function readStock() {
  return getStockSheet('庫存').getDataRange().getValues().slice(1)
    .map(([id, name, stock, safety], i) => {
      const item = { 列號: i + 2, 商品編號: id, 商品名稱: name, 庫存數量: stock, 安全庫存: safety };
      if (stock < safety) item.low = true;
      return item;
    });
}

// 找到一項商品，找不到就停止
function findStock(id) {
  const item = readStock().find(stock => stock['商品編號'] === id);
  if (!item) throw new Error('找不到商品：' + (id || '（未提供編號）'));
  return item;
}

// 出貨：扣庫存、更新時間、新增出貨紀錄
function shipStock(id, qty) {
  if (!Number.isInteger(qty) || qty <= 0) throw new Error('qty 必須是正整數');

  // 鎖定：兩筆同時出貨時一筆一筆處理，避免扣錯數量
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const item = findStock(id);
    if (qty > item['庫存數量']) {
      throw new Error(`庫存不足，${item['商品名稱']}目前只有 ${item['庫存數量']}`);
    }
    const left = item['庫存數量'] - qty;
    const now = new Date();
    const sheet = getStockSheet('庫存');
    sheet.getRange(item['列號'], 3).setValue(left);
    sheet.getRange(item['列號'], 5).setValue(now);
    getStockSheet('出貨紀錄').appendRow([now, id, item['商品名稱'], qty, left]);
    SpreadsheetApp.flush(); // 確定資料已寫入，才輪到下一筆
    return findStock(id);
  } finally {
    lock.releaseLock();
  }
}

// 共用的回應格式：執行 action，成功或失敗都包成 JSON
function respond(action) {
  let result;
  try {
    result = { ok: true, data: action() };
  } catch (err) {
    result = { ok: false, error: err.message };
  }
  // 列號只在程式內部使用，不回傳
  const text = JSON.stringify(result, (key, value) => key === '列號' ? undefined : value);
  return ContentService.createTextOutput(text)
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  return respond(() => {
    if (params.action === 'list') return readStock();
    if (params.action === 'get') return findStock(params.id);
    throw new Error('action 請使用 list 或 get');
  });
}

function doPost(e) {
  return respond(() => {
    const body = JSON.parse(e.postData.contents);
    const correct = PropertiesService.getScriptProperties().getProperty('API_KEY');
    // 先檢查金鑰，再做任何事
    if (!correct || body.key !== correct) throw new Error('API 金鑰錯誤');
    if (body.action !== 'ship') throw new Error('action 請使用 ship');
    return shipStock(body.id, body.qty);
  });
}

// ===== 不用部署就能測試 =====
function testGet() {
  console.log(doGet({ parameter: { action: 'list' } }).getContent());
  console.log(doGet({ parameter: { action: 'get', id: 'P999' } }).getContent());
}

// 第 3 筆會真的扣庫存。想重新測試，先執行 createSampleStock
function testShip() {
  const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
  [
    { action: 'ship', key: 'wrong', id: 'P001', qty: 5 },
    { action: 'ship', key: key, id: 'P001', qty: 999 },
    { action: 'ship', key: key, id: 'P001', qty: 5 },
  ].forEach(body => {
    const e = { postData: { contents: JSON.stringify(body) } };
    console.log(`出貨 ${body.qty}：` + doPost(e).getContent());
  });
}
