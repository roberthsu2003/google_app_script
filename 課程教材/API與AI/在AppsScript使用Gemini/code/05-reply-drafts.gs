/**
 * 「Gemini 回饋分析」 ｜ 延伸實作：AI 撰寫回覆草稿（人工確認後再寄出）
 *
 * 對「需要回覆」為「是」的回饋，請 AI 寫一封回覆信，建立成 Gmail「草稿」。
 * 為什麼是草稿而不是直接寄出？AI 可能誤解內容或承諾做不到的事，
 * 對外發送的內容要由人確認 —— 這是使用 AI 的重要原則：人在迴圈中（Human in the loop）。
 */

const REPLY_SYSTEM = `你是課程主辦單位的客服人員，負責回覆學員的回饋信。
規則：
- 使用繁體中文，語氣誠懇、專業
- 先感謝對方的回饋，不用寫稱呼，程式會自己加上
- 針對內容回應；不確定的資訊（例如退費金額、開課日期）不要自己編造，改寫「我們會確認後儘快回覆您」
- 不超過 150 字，結尾署名「課程服務團隊」`;

function createReplyDrafts() {
  const sheet = getFeedbackSheet();
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const col = name => header.indexOf(name);
  if (col('需要回覆') === -1) throw new Error('請先執行 analyzeFeedback()');

  let count = 0;
  values.slice(1).forEach(row => {
    if (row[col('需要回覆')] !== '是') return;

    const name = row[col('姓名')];
    // 姓名和 Email 不交給 Gemini，稱呼由程式加上
    const reply = askGemini(
      `回饋分類：${row[col('分類')]}\n回饋內容：「${row[col('回饋內容')]}」\n\n請撰寫回覆信內容。`,
      { system: REPLY_SYSTEM }
    );
    const body = `${name} 您好：\n\n${reply}`;
    GmailApp.createDraft(row[col('Email')], `回覆：您的課程回饋（${name}）`, body);
    count++;
    Utilities.sleep(REQUEST_INTERVAL_MS);
  });
  showResult(`已建立 ${count} 封回覆草稿，請到 Gmail「草稿」檢查、修改後再寄出`);
}
