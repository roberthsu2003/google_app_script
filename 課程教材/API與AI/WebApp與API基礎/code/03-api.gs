/**
 * 「Web App 與 API 基礎」 ｜ 實作：活動 API（Web App 入口）
 *
 * 部署成網頁應用程式後，網址就是 API：
 *
 *   GET  網址?action=hello&name=小明          打招呼（測試用）
 *   GET  網址?action=list                     活動列表
 *   GET  網址?action=list&keyword=線上         搜尋活動
 *   GET  網址?action=get&id=E001              單一活動
 *   POST 網址  {"action":"add","key":"金鑰","data":{...}}               新增活動
 *   POST 網址  {"action":"update","key":"金鑰","id":"E001","data":{...}} 修改活動
 *   POST 網址  {"action":"delete","key":"金鑰","id":"E001"}              刪除活動
 *
 * 所有回應都是 JSON：
 *   成功：{ "ok": true,  "data": ... }
 *   失敗：{ "ok": false, "error": "錯誤訊息" }
 *
 * 安全設計：讀取（GET）公開；寫入（POST）必須帶正確的 API 金鑰。
 */

// 路由表：action 名稱 → 要執行的函式
const ROUTES = {
  GET: {
    hello: p => ({ message: `你好，${p.name || '訪客'}！`, time: new Date().toISOString() }),
    list: p => listEvents(p.keyword),
    get: p => getEvent(p.id),
  },
  POST: {
    add: b => addEvent(b.data),
    update: b => updateEvent(b.id, b.data),
    delete: b => deleteEvent(b.id),
  },
};

/**
 * 收到 GET 請求時執行。
 * e.parameter 是網址 ? 後面的參數，例如 ?action=get&id=E001 → { action: 'get', id: 'E001' }
 */
function doGet(e) {
  return handleRequest('GET', (e && e.parameter) || {});
}

/**
 * 收到 POST 請求時執行。
 * e.postData.contents 是送來的內容（文字），要用 JSON.parse 轉成物件。
 */
function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ ok: false, error: '請求內容不是正確的 JSON' });
  }
  return handleRequest('POST', body);
}

// 共用的處理流程：找路由 → 檢查金鑰 → 執行 → 包成 JSON 回傳
function handleRequest(method, params) {
  try {
    const action = params.action;
    if (!action) throw new Error('缺少 action 參數，例如 ?action=list');
    const handler = ROUTES[method][action];
    if (!handler) {
      const available = Object.keys(ROUTES[method]).join(', ');
      throw new Error(`不支援的 ${method} action：「${action}」，可用的有：${available}`);
    }
    if (method === 'POST') checkApiKey(params.key);

    const data = handler(params);
    return jsonResponse({ ok: true, data: data });
  } catch (err) {
    console.error(err); // 錯誤記錄在「執行項目」中
    return jsonResponse({ ok: false, error: err.message });
  }
}

// 檢查 API 金鑰
function checkApiKey(key) {
  const correct = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!correct) throw new Error('伺服器尚未設定 API_KEY');
  if (key !== correct) throw new Error('API 金鑰錯誤');
}

// 把物件轉成 JSON 回應
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ===== 不用部署就能測試：模擬 GET / POST 請求 =====
function testDoGet() {
  console.log(doGet({ parameter: { action: 'list', keyword: '線上' } }).getContent());
  console.log(doGet({ parameter: { action: 'get', id: 'E999' } }).getContent());
}

function testDoPost() {
  const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
  // 故意省略日期，確認伺服器會驗證欄位，也保留原本的 6 筆範例活動。
  const body = { action: 'add', key: key, data: { 名稱: '測試活動', 名額: 10 } };
  console.log(doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
}
