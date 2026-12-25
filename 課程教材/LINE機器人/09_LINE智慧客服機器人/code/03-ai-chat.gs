/**
 * 單元 09 ｜ AI 客服：依據知識庫回答使用者的問題
 *
 * 流程：
 *   使用者傳文字 → 顯示「輸入中」動畫 → 組合系統指示 + 知識庫 + 對話記憶
 *   → Gemini（結構化輸出：回答、意圖、是否需要真人）→ 寫入對話紀錄 → 真人審核後送出
 */

const CHAT_CONFIG = {
  botName: 'AI 學習社的 AI 小幫手',
  maxChars: 150,
  handoffText: '這個問題我幫您轉給真人客服，工作人員會盡快回覆您 🙏',
};

// 意圖：AI 判斷使用者想做什麼
const INTENTS = ['活動查詢', '報名相關', '課前準備', '地點交通', '閒聊', '其他'];

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    回答: { type: 'string', description: '要回覆給使用者的文字' },
    意圖: { type: 'string', enum: INTENTS },
    需要真人: { type: 'boolean', description: '資料中找不到答案、使用者抱怨、或要求真人時為 true' },
  },
  required: ['回答', '意圖', '需要真人'],
};

// 系統指示：限制 AI 的角色與回答範圍
function buildChatSystem() {
  // AI 不知道今天是哪一天，要告訴它，才能回答「接下來一個月有哪些活動」
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  return `你是「${CHAT_CONFIG.botName}」，在 LINE 上回答使用者關於活動的問題。
今天是 ${today}。

回答規則：
1. 只能根據下方的【常見問答】與【活動資料】回答，不可以自己編造日期、地點、費用或規定
2. 資料中找不到答案時，「需要真人」設為 true，回答「${CHAT_CONFIG.handoffText}」
3. 使用繁體中文，語氣親切，回答不超過 ${CHAT_CONFIG.maxChars} 字，不使用 Markdown 符號（LINE 不會顯示格式）
4. 提到活動時附上活動編號，例如「AI 提示詞實戰（E002）」，並提醒可以傳「查詢 編號」看詳細資訊
5. 簡單的打招呼、道謝可以自然回應，「需要真人」為 false
6. 使用者抱怨、情緒激動，或要求找真人時，「需要真人」設為 true
7. 不要回答和活動無關的問題（例如寫作業、算數學），禮貌地說明你只能回答活動相關問題

${getKnowledgeText()}`;
}

/**
 * 問 AI 客服。
 * @param {string} userId 用來取得對話記憶
 * @param {string} question 使用者的問題
 * @return {{回答: string, 意圖: string, 需要真人: boolean}}
 */
function askChatbot(userId, question) {
  const result = askGeminiJson(question, CHAT_SCHEMA, {
    system: buildChatSystem(),
    history: getHistory(userId),
  });
  if (result.需要真人) result.回答 = result.回答 || CHAT_CONFIG.handoffText;
  // 模擬對話立即記住回答，真實使用者只記住審核後已送出的內容。
  if (userId === 'U_TEST_USER') saveTurn(userId, question, result.回答);
  return result;
}

/**
 * LINE 收到一般文字時呼叫（04-bot-commands.gs 的最後一行）。
 */
function handleAiMessage(event, text) {
  const userId = event.source.userId;
  const isTest = event.replyToken === 'TEST';

  // AI 需要幾秒鐘，先顯示「輸入中」動畫，使用者才知道機器人有在處理
  if (!isTest) lineLoading(userId, 20);

  let result;
  try {
    result = askChatbot(userId, text);
  } catch (err) {
    console.error('AI 客服錯誤：' + err.message);
    logChat(userId, text, { 回答: '（AI 錯誤）' + err.message, 意圖: '錯誤', 需要真人: false });
    // AI 出錯時也要回應，不能讓使用者等不到回覆
    return replyOrPush(event, textMessage('抱歉，AI 小幫手暫時無法回答 😢\n請稍後再試，或傳「真人客服」找工作人員。', ['真人客服', '活動']));
  }

  // 模擬只印出草稿。實際訊息一律交由管理員核對，保留模型的分類供統計。
  const row = logChat(userId, text, result, !isTest);
  if (isTest) return lineReply('TEST', textMessage(result.回答));

  requestHuman(userId, text, row);
  const receipt = '已收到你的問題，工作人員確認後會再回覆。';
  return replyOrPush(event, textMessage(receipt, ['活動', '重新開始']));
}

/**
 * 先用 reply（免費）；replyToken 過期（AI 太慢）時改用 push（會計入額度）。
 */
function replyOrPush(event, messages) {
  try {
    lineReply(event.replyToken, messages);
  } catch (err) {
    if (/replyToken/.test(err.message)) {
      console.log('replyToken 已失效，改用推播');
      linePush(event.source.userId, messages);
    } else {
      throw err;
    }
  }
}

// ===== 模擬測試（不用 LINE，結果在執行記錄、「對話紀錄」與試算表右下角）=====
function simulateAiQuestion() {
  simulateAndShow('線上課程要準備什麼？');
}

function simulateConversation() {
  clearHistory('U_TEST_USER');
  simulateText('接下來一個月有哪些活動？');
  simulateText('第二個在哪裡上課？');   // 要靠記憶才知道「第二個」是指哪個活動
  console.log('記憶內容：' + JSON.stringify(getHistory('U_TEST_USER'), null, 2));
  showLineResult('兩題都問完了，請看「對話紀錄」最後兩列');
}

function simulateUnknown() {
  simulateAndShow('你們有賣咖啡嗎？');  // 知識庫沒有，應該轉真人
}

// 從選單輸入任何問題來測試
function simulateCustom() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('模擬提問', '請輸入要測試的問題（不會送到 LINE）：', ui.ButtonSet.OK_CANCEL);
  const question = res.getResponseText().trim();
  if (res.getSelectedButton() !== ui.Button.OK || !question) return;
  simulateAndShow(question);
}

// 模擬一則提問，再把「對話紀錄」新增的那一列顯示在試算表右下角
function simulateAndShow(question) {
  const sheet = getLogSheet();
  const before = sheet.getLastRow();
  simulateText(question);
  const last = sheet.getLastRow();
  if (last === before) return showLineResult('模擬回覆：' + lastTestReply);   // 是「活動」這類指令，沒有交給 AI
  const row = sheet.getRange(last, 1, 1, LOG_HEADER.length).getValues()[0];
  showLineResult(`第 ${last} 列｜需要真人：${row[6] || '否'}\n${row[5]}`);
}
