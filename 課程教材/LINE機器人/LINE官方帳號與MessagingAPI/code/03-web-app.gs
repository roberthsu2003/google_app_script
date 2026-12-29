/**
 * 「LINE 訂便當」 ｜ 網頁應用程式（Web App）的入口
 *
 * Worker 確認訊息來自 LINE 之後，才轉送到這裡的 doPost。
 *
 * ⚠️ 改過程式後，要「部署 → 管理部署作業 → 編輯 → 新版本」，LINE 才會用到新程式。
 */

// 用瀏覽器開啟網址時顯示，方便確認部署成功
function doGet() {
  return ContentService.createTextOutput('訂便當機器人運作中');
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return ContentService.createTextOutput('ignored');
  }
  // LINE 的事件一定有 destination 與 events 兩個欄位
  if (!body || body.destination === undefined || !Array.isArray(body.events)) {
    return ContentService.createTextOutput('ignored');
  }
  return handleLineWebhook(body); // 02-webhook.gs
}
