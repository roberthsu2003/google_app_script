/**
 * 單元 08 ｜ LINE 共用模組（單元 09、10 使用同一個檔案）
 *
 *   lineReply(replyToken, messages)   回覆訊息（免費，不計入每月額度）
 *   linePush(userId, messages)        主動推播（計入每月額度）
 *   lineLoading(userId, seconds)      顯示「輸入中」動畫
 *   lineGetProfile(userId)            取得使用者名稱與頭像
 *   lineGetBotInfo()                  取得機器人自己的資訊
 *   lineQuota()                       查詢本月推播額度與用量
 *   textMessage(text, quickReplies)   產生文字訊息（可附快速回覆按鈕）
 *   showLineResult(message)           在執行記錄與試算表右下角顯示結果
 *
 * messages 可以是一則訊息物件、文字，或陣列（每次最多 5 則）。
 * Channel access token 存在指令碼屬性 LINE_TOKEN。
 */

const LINE_API = 'https://api.line.me/v2/bot';

// 從選單執行時看不到執行記錄，所以同時在試算表右下角顯示
function showLineResult(message) {
  console.log(message);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    if (ss) ss.toast(message, 'LINE 機器人', 15);
  } catch (err) { /* 由觸發器執行時沒有開啟試算表，略過右下角訊息 */ }
}

let lastTestReply = ''; // 最近一次模擬回覆的文字，讓選單可以顯示

function lineReply(replyToken, messages) {
  const list = normalizeMessages(messages);
  if (replyToken === 'TEST') {   // 模擬測試（simulate 函式）用：只印出來，不真的送出
    console.log('【模擬回覆】' + JSON.stringify(list, null, 2));
    lastTestReply = list.map(m => m.text || m.altText).join('\n');
    return;
  }
  callLineApi('/message/reply', 'post', { replyToken: replyToken, messages: list });
}

function linePush(userId, messages) {
  callLineApi('/message/push', 'post', { to: userId, messages: normalizeMessages(messages) });
}

function lineLoading(userId, seconds) {
  try {
    callLineApi('/chat/loading/start', 'post', { chatId: userId, loadingSeconds: seconds || 5 });
  } catch (err) {
    console.log('載入動畫失敗（不影響回覆）：' + err.message);
  }
}

function lineGetProfile(userId) {
  try {
    return callLineApi('/profile/' + userId, 'get');
  } catch (err) {
    return { displayName: '', userId: userId }; // 使用者封鎖或未授權時取不到，不影響其他流程
  }
}

function lineGetBotInfo() {
  return callLineApi('/info', 'get');
}

function lineQuota() {
  const quota = callLineApi('/message/quota', 'get');
  const used = callLineApi('/message/quota/consumption', 'get');
  return { 類型: quota.type, 上限: quota.value, 本月已用: used.totalUsage };
}

// 文字訊息；quickReplies 是按鈕文字陣列，按下去等於使用者傳出那段文字
function textMessage(text, quickReplies) {
  const msg = { type: 'text', text: String(text).slice(0, 5000) }; // 文字訊息最多 5000 字
  if (quickReplies && quickReplies.length) {
    msg.quickReply = {
      items: quickReplies.slice(0, 13).map(label => ({  // 最多 13 個按鈕
        type: 'action',
        action: { type: 'message', label: String(label).slice(0, 20), text: label },
      })),
    };
  }
  return msg;
}

function normalizeMessages(messages) {
  const list = Array.isArray(messages) ? messages : [messages];
  return list.slice(0, 5).map(m => (typeof m === 'string' ? textMessage(m) : m));
}

// 呼叫 LINE API 的共用函式
function callLineApi(path, method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('LINE_TOKEN');
  if (!token) throw new Error('尚未設定 LINE_TOKEN，請從選單「LINE 機器人 → ① 設定 LINE Token」設定');

  const options = {
    method: method,
    headers: { Authorization: 'Bearer ' + token },
    muteHttpExceptions: true,
  };
  if (payload) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(payload);
  }

  const res = UrlFetchApp.fetch(LINE_API + path, options);
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code === 200) return text ? JSON.parse(text) : {};
  throw new Error(explainLineError(code, text));
}

function explainLineError(code, text) {
  let detail = text;
  try {
    const j = JSON.parse(text);
    detail = j.message + (j.details ? '：' + j.details.map(d => d.message).join('；') : '');
  } catch (e) { /* 保留原文 */ }

  if (code === 400 && /reply token/i.test(detail)) return 'replyToken 無效（已使用過或超過時效），請改用推播';
  if (code === 400) return 'LINE 請求格式錯誤：' + detail;
  if (code === 401) return 'LINE_TOKEN 無效，請重新複製 Channel access token';
  if (code === 403) return 'LINE 沒有權限執行這個動作：' + detail;
  if (code === 404) return '找不到對象（使用者可能封鎖了官方帳號）';
  if (code === 429) return 'LINE 推播額度已用完或請求太頻繁：' + detail;
  return `LINE 錯誤（${code}）：${detail}`;
}
