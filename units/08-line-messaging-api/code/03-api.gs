/**
 * 單元 08 ｜ 活動 API ＋ LINE Webhook（取代單元 07 的 03-api.gs）
 *
 * 一個 Apps Script 專案只能有一個 doPost，所以同一個網址要同時處理：
 *   1. 網頁前端的 API 請求（單元 05、07）
 *   2. LINE 平台送來的 Webhook 事件（本單元）
 * 判斷方式：LINE 的 Webhook 內容一定有 destination 與 events 兩個欄位。
 *
 * ⚠️ 換掉這個檔案後，記得「部署 → 管理部署作業 → 編輯 → 新版本」，網址不變。
 */

const ROUTES = {
  GET: {
    hello: p => ({ message: `你好，${p.name || '訪客'}！`, time: new Date().toISOString() }),
    list: p => listEvents(p.keyword),
    get: p => getEvent(p.id),
    stats: p => getDashboardStats(),                       // ★ 新增
  },
  POST: {
    add: b => addEvent(b.data),
    update: b => updateEvent(b.id, b.data),
    delete: b => deleteEvent(b.id),
    ai_describe: b => aiDescribeEvent(b.data, b.id, b.save), // ★ 新增
  },
};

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
  // ★ LINE Webhook：交給 02-webhook.gs 處理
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
    if (method === 'POST') checkApiKey(params.key);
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
