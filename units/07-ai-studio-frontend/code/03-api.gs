/**
 * 單元 07 ｜ 活動 API（取代單元 05 的 03-api.gs）
 *
 * 和單元 05 相比，新增了：
 *   GET  ?action=stats                          儀表板統計（公開）
 *   POST {"action":"ai_describe","key":...}     AI 產生活動介紹（需要金鑰）
 *
 * 專案需要的檔案：
 *   單元 05：00-setup.gs、02-events-service.gs
 *   單元 06：01-gemini.gs（Gemini 共用模組，並設定好 GEMINI_API_KEY）
 *   單元 07：03-api.gs（本檔案）、06-ai-features.gs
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
