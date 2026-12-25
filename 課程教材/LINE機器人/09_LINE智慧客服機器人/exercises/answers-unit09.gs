/**
 * 單元 09 ｜ 練習題 C 參考答案
 *
 * 使用方式：
 *   C2：在 04-bot-commands.gs 的 handleTextMessage() 最前面加入：
 *         if (handleFeedback(event, text)) return;
 *       在 05-chat-log.gs 的 sendHumanReply 中，將 textMessage 的第二個參數設為 ['👍 有幫助', '👎 沒幫助', '真人客服']
 *   C4：在單元 08 的 02-webhook.gs，把「目前只看得懂文字訊息喔！」那一行改成：
 *         if (event.message.type === 'image') handleImageMessage(event);
 *         else lineReply(event.replyToken, textMessage('目前只看得懂文字和圖片喔！', MAIN_MENU));
 *   C5：在 03-ai-chat.gs 的 buildChatSystem() 第一行加入：loadChatConfig();
 *   C6：在 04-bot-commands.gs 的「真人客服」指令中，把回覆那一行改成：
 *         return reply(textMessage('已通知真人客服，我們會盡快回覆你 🙏' + serviceHoursNote()));
 *
 * 先執行 testExtra09，不用 LINE 就能核對 C2、C3、C5、C6。
 */

// ===== C2：滿意度回饋 =====
const FEEDBACK_COL = 10; // 對話紀錄的第 10 欄（J 欄）

function handleFeedback(event, text) {
  if (text !== '👍 有幫助' && text !== '👎 沒幫助') return false;
  const userId = event.source.userId;
  const sheet = getLogSheet();
  const values = sheet.getDataRange().getValues();

  // 由下往上找這位使用者最近一筆已回覆的紀錄
  for (let i = values.length - 1; i >= 1; i--) {
    if (values[i][1] === userId && values[i][8] === '已回覆') {
      if (!values[0][FEEDBACK_COL - 1]) sheet.getRange(1, FEEDBACK_COL).setValue('滿意度').setFontWeight('bold');
      sheet.getRange(i + 1, FEEDBACK_COL).setValue(text === '👍 有幫助' ? '有幫助' : '沒幫助');
      break;
    }
  }
  const reply = text === '👍 有幫助'
    ? textMessage('謝謝你的回饋！😊')
    : textMessage('抱歉沒有幫上忙，要轉給真人客服嗎？', ['真人客服', '重新開始']);
  lineReply(event.replyToken, reply);
  return true;
}

// ===== C3：每週問答統計，推播給管理員 =====
function weeklyChatReport() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const rows = getLogSheet().getDataRange().getValues().slice(1)
    .filter(r => r[0] instanceof Date && r[0] >= weekAgo && !String(r[3]).startsWith('（'));
  if (rows.length === 0) return showLineResult('本週沒有對話');

  const byIntent = {};
  rows.forEach(r => { byIntent[r[4]] = (byIntent[r[4]] || 0) + 1; });
  const handoff = rows.filter(r => r[6] === '是');
  const users = new Set(rows.map(r => r[1])).size;

  const text = [
    '📊 本週 AI 客服統計',
    `問題數：${rows.length}（${users} 位使用者）`,
    `轉真人：${handoff.length}（${Math.round(handoff.length / rows.length * 100)}%）`,
    '',
    '依意圖：',
    ...Object.keys(byIntent).sort((a, b) => byIntent[b] - byIntent[a]).map(k => `・${k}：${byIntent[k]}`),
    '',
    '答不出來的問題：',
    ...handoff.slice(-5).map(r => '・' + r[3]),
  ].join('\n');

  const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
  if (admin) linePush(admin, textMessage(text));
  console.log(text);
  return text;
}

// 安裝每週一早上 9 點的觸發器，先移除舊的，避免重複發送
function setupWeeklyChatReport() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'weeklyChatReport')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('weeklyChatReport')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(9)
    .create();
  showLineResult('已安裝：每週一早上 9 點到 10 點之間執行');
}

// ===== C4：圖片辨識：使用者傳照片，AI 說明內容 =====
function handleImageMessage(event) {
  const userId = event.source.userId;
  if (event.replyToken === 'TEST') {
    console.log('模擬圖片訊息，不下載圖片或推播');
    return;
  }
  lineLoading(userId, 30);
  try {
    // 1. 從 LINE 下載圖片（注意網址是 api-data.line.me）
    const token = PropertiesService.getScriptProperties().getProperty('LINE_TOKEN');
    const res = UrlFetchApp.fetch(`https://api-data.line.me/v2/bot/message/${event.message.id}/content`, {
      headers: { Authorization: 'Bearer ' + token },
      muteHttpExceptions: true,
    });
    if (res.getResponseCode() !== 200) throw new Error('下載圖片失敗（' + res.getResponseCode() + '）');
    const blob = res.getBlob();

    // 2. 圖片轉成 Base64，和文字一起放進 parts
    const body = {
      systemInstruction: { parts: [{ text: buildChatSystem() }] },
      contents: [{
        role: 'user',
        parts: [
          { inlineData: { mimeType: blob.getContentType() || 'image/jpeg', data: Utilities.base64Encode(blob.getBytes()) } },
          { text: '使用者傳了這張圖片。請用 100 字以內說明圖片內容；如果和活動有關（例如海報、教室、報名畫面），請依資料回答。只回覆純文字。' },
        ],
      }],
    };
    const answer = extractText(callGemini(body));
    const row = logChat(userId, '[圖片]', { 回答: answer, 意圖: '其他', 需要真人: false }, true);
    requestHuman(userId, '[圖片]', row);
    replyOrPush(event, textMessage('已收到圖片，工作人員確認後會再回覆。'));
  } catch (err) {
    console.error(err);
    replyOrPush(event, textMessage('抱歉，這張圖片我看不懂 😢'));
  }
}

// ===== C5：客服設定移到工作表，不用改程式 =====
// 「客服設定」工作表：項目 | 內容，例如 名稱 | 小美；字數上限 | 100；轉真人訊息 | ...
function createSampleChatConfig() {
  const ss = getCourseSpreadsheet();
  if (ss.getSheetByName('客服設定')) return showLineResult('「客服設定」已存在，沒有覆蓋');
  const rows = [['項目', '內容'], ['名稱', '小美'], ['字數上限', 100], ['轉真人訊息', '這題我幫你轉給同事確認 🙏']];
  ss.insertSheet('客服設定').getRange(1, 1, rows.length, 2).setValues(rows);
  showLineResult('已建立「客服設定」，共 3 項');
}

function loadChatConfig() {
  const sheet = getCourseSpreadsheet().getSheetByName('客服設定');
  if (!sheet) return;
  const map = { 名稱: 'botName', 字數上限: 'maxChars', 轉真人訊息: 'handoffText' };
  sheet.getDataRange().getValues().slice(1).forEach(([key, value]) => {
    if (map[key] && value !== '') CHAT_CONFIG[map[key]] = key === '字數上限' ? Number(value) : String(value);
  });
}

// ===== C6：非服務時間的提醒 =====
// 真人客服服務時間：週一至週五 10:00–18:00
function isServiceHours(date) {
  const d = date || new Date();
  const day = Number(Utilities.formatDate(d, 'Asia/Taipei', 'u'));  // 1=週一 … 7=週日
  const hour = Number(Utilities.formatDate(d, 'Asia/Taipei', 'H'));
  return day <= 5 && hour >= 10 && hour < 18;
}

function serviceHoursNote(date) {
  return isServiceHours(date) ? '' : '\n（現在是非服務時間，工作人員會在下一個上班日回覆）';
}

// ===== 模擬測試：不呼叫 Gemini，也不送出 LINE 訊息 =====
function testExtra09() {
  const id = 'U_TEST_USER';
  const sheet = getLogSheet();
  // C2：先放一筆已回覆的測試紀錄，再按「有幫助」
  sheet.appendRow([new Date(), id, '測試使用者', '測試問題', '其他', '草稿', '', '測試回覆', '已回覆']);
  const rowNo = sheet.getLastRow();
  handleFeedback({ replyToken: 'TEST', source: { userId: id } }, '👍 有幫助');
  console.log('C2 滿意度：' + sheet.getRange(rowNo, FEEDBACK_COL).getValue());
  sheet.deleteRow(rowNo);

  // C5：建立設定表後，名稱應是「小美」
  createSampleChatConfig();
  loadChatConfig();
  console.log(`C5 名稱：${CHAT_CONFIG.botName}，字數上限：${CHAT_CONFIG.maxChars}`);

  // C6：2026-01-05 是週一，2026-01-10 是週六
  console.log('C6 週一 11 點：' + (serviceHoursNote(new Date('2026-01-05T11:00:00+08:00')) || '服務時間，不加說明'));
  console.log('C6 週六 11 點：' + serviceHoursNote(new Date('2026-01-10T11:00:00+08:00')));
}
