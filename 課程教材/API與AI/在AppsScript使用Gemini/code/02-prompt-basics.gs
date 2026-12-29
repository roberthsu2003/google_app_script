/**
 * 「Gemini 回饋分析」 ｜ 範例 2：提示詞的基本技巧
 * 每個函式示範一種技巧，執行後看執行記錄。AI 每次的回答都會有點不同，這是正常的。
 */

// 2-1：最簡單的問答
function demoAsk() {
  console.log(askGemini('Google Apps Script 是什麼？請用兩句話、國中生聽得懂的方式說明。'));
}

// 2-2：系統指示 —— 設定角色、語氣與規則
function demoSystem() {
  const question = '我想請假三天';
  const formal = askGemini(question, { system: '你是公司人資專員，回答要正式、條列出請假需要的步驟，不超過 80 字。' });
  const friendly = askGemini(question, { system: '你是熱情的好朋友，用輕鬆的口吻回覆，加一個表情符號，不超過 40 字。' });
  console.log('【人資】' + formal);
  console.log('【朋友】' + friendly);
}

// 2-3：給範例（few-shot）—— 先示範幾個例子，AI 就會照著格式回答
function demoFewShot() {
  const prompt = `請將客戶留言分類為：讚美、建議、抱怨、問題。只回答分類名稱。

留言：老師講得很好 → 讚美
留言：可以多一點實作嗎 → 建議
留言：冷氣太冷了 → 抱怨
留言：停車場在哪裡 → 問題
留言：投影片字太小，後面看不到 → `;
  console.log(askGemini(prompt));
}

// 2-4：翻譯
function demoTranslate() {
  const text = '報名成功！請於活動當天出示報名編號。';
  console.log(askGemini(`請把下面的文字翻譯成英文和日文，用「英文：」「日文：」開頭各一行，不要其他說明。\n\n${text}`));
}

// 2-5：結構化輸出 —— 從一段自由文字中擷取資料，直接得到物件
function demoExtract() {
  const message = '您好，我是陳大文，想報名 1/16 的提示詞課程，共 2 位，電話 0912-345-678，謝謝！';

  // JSON Schema：描述要回傳哪些欄位、每個欄位的型別
  const schema = {
    type: 'object',
    properties: {
      姓名: { type: 'string' },
      電話: { type: 'string', description: '只保留數字' },
      人數: { type: 'integer' },
      想報名的課程: { type: 'string' },
    },
    required: ['姓名', '電話', '人數', '想報名的課程'],
  };

  const data = askGeminiJson(`從下面的留言中擷取報名資料：\n${message}`, schema);
  console.log(data);           // { 姓名: '陳大文', 電話: '0912345678', 人數: 2, 想報名的課程: '...' }
  console.log(data.人數 + 1);   // 是數字，可以直接計算 → 3
}

// 2-6：好的提示詞 vs 模糊的提示詞
function demoPromptQuality() {
  // 活動日期用今天加 30 天推算，避免範例過期
  const date = new Date();
  date.setDate(date.getDate() + 30);
  const day = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy/MM/dd');

  const vague = askGemini('幫我寫一則活動公告');
  const clear = askGemini(`請寫一則活動公告，要求：
- 活動：AI 提示詞實戰工作坊
- 時間地點：${day} 14:00，線上
- 對象：想用 AI 提升工作效率的上班族
- 語氣：親切、有活力
- 長度：80 字以內，最後一行是「立即報名 👉」`);
  console.log('【模糊】\n' + vague);
  console.log('【清楚】\n' + clear);
}
