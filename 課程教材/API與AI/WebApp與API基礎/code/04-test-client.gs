/**
 * 「Web App 與 API 基礎」 ｜ 範例：用 UrlFetchApp 呼叫 API
 *
 * UrlFetchApp 讓 Apps Script「主動」對網址送出請求。
 * 這裡用它來測試自己部署的活動 API；「Gemini 回饋分析」會用它呼叫 Gemini，「LINE 訂便當」用它呼叫 LINE。
 *
 * 使用前：部署 Web App 後，把網址（/exec 結尾）存入指令碼屬性 WEBAPP_URL。
 */

function getWebAppUrl() {
  const url = PropertiesService.getScriptProperties().getProperty('WEBAPP_URL');
  if (!url) throw new Error('請先把部署網址存入指令碼屬性 WEBAPP_URL');
  return url;
}

// 送出 GET 請求
function callGet(params) {
  const query = Object.keys(params)
    .map(k => k + '=' + encodeURIComponent(params[k])) // 中文等特殊字元要編碼
    .join('&');
  const res = UrlFetchApp.fetch(getWebAppUrl() + '?' + query, { muteHttpExceptions: true });
  return JSON.parse(res.getContentText());
}

// 送出 POST 請求（內容是 JSON 文字）
function callPost(body) {
  const res = UrlFetchApp.fetch(getWebAppUrl(), {
    method: 'post',
    contentType: 'text/plain;charset=utf-8', // 與瀏覽器前端相同的寫法
    payload: JSON.stringify(body),
    muteHttpExceptions: true,                // 發生錯誤時不要直接中斷，讓我們自己處理
  });
  return JSON.parse(res.getContentText());
}

// 4-1：測試讀取
function testApiGet() {
  console.log(callGet({ action: 'hello', name: '小明' }));
  const list = callGet({ action: 'list' });
  console.log(`共 ${list.data.length} 筆活動`);
  console.log(callGet({ action: 'list', keyword: '線上' }).data.map(e => e['名稱']));
  console.log(callGet({ action: 'get', id: 'E999' })); // 故意查不存在的 → ok: false
}

// 4-2：測試寫入（新增 → 修改 → 刪除）
function testApiWrite() {
  const key = PropertiesService.getScriptProperties().getProperty('API_KEY');

  const added = callPost({ action: 'add', key: key, data: { 名稱: 'API 測試活動', 日期: daysFromToday(30), 地點: '線上', 名額: 15 } });
  console.log('新增：', added);
  const id = added.data['編號'];

  console.log('修改：', callPost({ action: 'update', key: key, id: id, data: { 名額: 25 } }));
  console.log('刪除：', callPost({ action: 'delete', key: key, id: id }));
  console.log('金鑰錯誤：', callPost({ action: 'delete', key: 'wrong', id: 'E001' }));
}
