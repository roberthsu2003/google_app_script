/**
 * 單元 10 ｜ 活動與報名 API ＋ LINE Webhook（取代活動網站的 03-api.gs）
 *
 * 一個專案只能有一個 doPost，所以同一個網址要同時處理網頁的 API 請求與 LINE 的事件。
 * LINE 的事件一定有 destination 與 events 兩個欄位，用它們分辨。
 *
 * 和活動網站版本的差別：
 *   1. 新增報名相關 action（register、cancel 不需要金鑰；registrations 需要金鑰）
 *   2. PUBLIC_POST：列出「不需要金鑰」的 POST action
 *
 * API 一覽：
 *   GET  list / get / stats / hello                 公開
 *   POST register { data: { eventId, name, email } }   公開：報名
 *   POST cancel   { id: 報名編號, email }            公開：取消（編號與 Email 都要正確）
 *   POST registrations { key, eventId? }             需要金鑰：報名名單
 *   POST add / update / delete / ai_describe         需要金鑰
 *
 * ⚠️ 換掉這個檔案後，記得「部署 → 管理部署作業 → 編輯 → 新版本」，網址不變。
 */

const ROUTES = {
  GET: {
    hello: p => ({ message: `你好，${p.name || '訪客'}！`, time: new Date().toISOString() }),
    list: p => listEvents(p.keyword),
    get: p => getEvent(p.id),
    stats: p => getDashboardStats(),
  },
  POST: {
    add: b => addEvent(b.data),
    update: b => updateEvent(b.id, b.data),
    delete: b => deleteEvent(b.id),
    ai_describe: b => aiDescribeEvent(b.data, b.id, b.save),
    register: b => registerForEvent(b.data),             // ★ 單元 10
    cancel: b => cancelRegistration(b.id, b.email),      // ★ 單元 10
    registrations: b => listRegistrations(b.eventId),    // ★ 單元 10
  },
};

// 不需要 API 金鑰的 POST（任何人都能報名，所以前端可以直接呼叫）
const PUBLIC_POST = ['register', 'cancel'];

function doGet(e) {
  return handleRequest('GET', (e && e.parameter) || {});
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ ok: false, error: '請求內容不是正確的 JSON' });
  }
  // LINE Webhook：交給 02-webhook.gs 處理
  if (body.destination !== undefined && Array.isArray(body.events)) {
    return handleLineWebhook(body);
  }
  return handleRequest('POST', body);
}

function handleRequest(method, params) {
  try {
    const action = params.action;
    if (!action) throw new Error('缺少 action 參數，例如 ?action=list');
    const handler = ROUTES[method][action];
    if (!handler) {
      const available = Object.keys(ROUTES[method]).join(', ');
      throw new Error(`不支援的 ${method} action：「${action}」，可用的有：${available}`);
    }
    if (method === 'POST' && PUBLIC_POST.indexOf(action) === -1) checkApiKey(params.key);
    return jsonResponse({ ok: true, data: handler(params) });
  } catch (err) {
    console.error(err);
    return jsonResponse({ ok: false, error: err.message });
  }
}

function checkApiKey(key) {
  const correct = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!correct) throw new Error('伺服器尚未設定 API_KEY');
  if (key !== correct) throw new Error('API 金鑰錯誤');
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
