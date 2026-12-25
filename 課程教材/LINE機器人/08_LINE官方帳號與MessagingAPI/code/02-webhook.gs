/**
 * 單元 08 ｜ LINE Webhook：接收使用者的訊息與事件
 *
 * 流程：使用者傳訊息 → LINE 平台 → Worker 驗簽後送到 Web App → doPost → handleLineWebhook
 *
 * LINE 送來的內容長這樣：
 * {
 *   "destination": "U機器人的ID",
 *   "events": [{
 *     "type": "message",                          ← 事件類型：message、follow、unfollow、postback…
 *     "replyToken": "...",                        ← 回覆用的憑證（約 1 分鐘內有效、只能用一次）
 *     "source": { "type": "user", "userId": "U使用者的ID" },
 *     "message": { "type": "text", "text": "活動" }
 *   }]
 * }
 */

function handleLineWebhook(body) {
  // Apps Script Web App 無法讀取 LINE 簽章標頭。已設定轉送憑證時，一律拒絕直連。
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('LINE_RELAY_TOKEN');
  if (token ? body.relayToken !== token : props.getProperty('LINE_LAB_WEBHOOK_ENABLED') !== 'true') {
    return ContentService.createTextOutput('ignored');
  }
  const botId = props.getProperty('LINE_BOT_USER_ID');
  if (!botId || body.destination !== botId) {
    console.warn('尚未設定 LINE_BOT_USER_ID 或 destination 不符，忽略這個請求');
    return ContentService.createTextOutput('ignored');
  }

  body.events.forEach(event => {
    try {
      logLineEvent(event);
      handleLineEvent(event);
    } catch (err) {
      console.error(err);
      logLineEvent(event, '錯誤：' + err.message);
    }
  });

  // LINE 要求回傳 200；內容不重要
  return ContentService.createTextOutput('OK');
}

// 依事件類型分派
function handleLineEvent(event) {
  const userId = event.source && event.source.userId;

  switch (event.type) {
    case 'follow':     // 加入好友（或解除封鎖）
      upsertUser(userId, { 狀態: '好友' });
      lineReply(event.replyToken, welcomeMessage());
      break;

    case 'unfollow':   // 封鎖（此事件沒有 replyToken，不能回覆）
      upsertUser(userId, { 狀態: '已封鎖', 訂閱: '' });
      break;

    case 'message':
      upsertUser(userId, {});           // 更新最後互動時間
      if (event.message.type === 'text') {
        handleTextMessage(event, event.message.text.trim());
      } else {
        lineReply(event.replyToken, textMessage('目前只看得懂文字訊息喔！', MAIN_MENU));
      }
      break;

    default:
      // 其他事件（postback、加入群組…）本單元先不處理
      break;
  }
}

/**
 * 把收到的事件記錄到「LINE紀錄」工作表。
 * Webhook 在背景執行，看不到執行過程；有紀錄才能知道 LINE 到底送了什麼來。
 */
function logLineEvent(event, note) {
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName('LINE紀錄');
  if (!sheet) {
    sheet = ss.insertSheet('LINE紀錄');
    sheet.appendRow(['時間', '事件', '使用者', '內容', '備註']);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#d9ead3');
  }
  const content = event.message ? (event.message.text || '[' + event.message.type + ']') : '';
  sheet.appendRow([new Date(), event.type, (event.source && event.source.userId) || '', content, note || '']);
}

// ===== 不用 LINE 也能測試：模擬事件 =====
// replyToken 設為 'TEST'，lineReply 只會把要回覆的內容印在執行記錄
function simulateText(text) {
  handleLineEvent({
    type: 'message',
    replyToken: 'TEST',
    source: { type: 'user', userId: 'U_TEST_USER' },
    message: { type: 'text', text: text },
  });
}
// 給選單使用：模擬後提醒到哪裡看結果
const SIMULATE_DONE = '模擬完成，沒有送出訊息。內容請看 Apps Script 左側的「執行項目」';
function simulateList() {
  simulateText('活動');
  showLineResult(SIMULATE_DONE);
}
function simulateSearch() {
  simulateText('查詢 線上');
  showLineResult(SIMULATE_DONE);
}
function simulateFollow() {
  handleLineEvent({ type: 'follow', replyToken: 'TEST', source: { type: 'user', userId: 'U_TEST_USER' } });
  showLineResult(SIMULATE_DONE);
}
