/**
 * 「Gemini 回饋分析」 ｜ 準備：儲存 Gemini API 金鑰與建立範例資料
 *
 * 1. 依「Gemini 回饋分析」的 Gemini API 官方指南建立金鑰
 * 2. 重新整理試算表 → 選單「AI 工具 → ① 設定 Gemini 金鑰」貼上金鑰
 *    （或到「專案設定 → 指令碼屬性」手動新增 GEMINI_API_KEY）
 * 3. 選單「AI 工具 → ② 建立範例回饋資料」
 *
 * ⚠️ 金鑰等同密碼：不要寫在程式碼中、不要貼到聊天室或 AI 對話、不要上傳到 GitHub。
 */

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('AI 工具')
    .addItem('① 設定 Gemini 金鑰', 'saveGeminiKey')
    .addItem('② 建立範例回饋資料', 'createSampleFeedback')
    .addSeparator()
    .addItem('測試 Gemini 連線', 'showGeminiTest')
    .addSeparator()
    .addItem('分析回饋（逐筆）', 'analyzeFeedback')
    .addItem('產生整體分析報告', 'generateInsightReport')
    .addItem('為需要回覆的回饋建立 Gmail 草稿', 'createReplyDrafts')
    .addSeparator()
    .addItem('清除分析結果', 'clearAnalysis')
    .addToUi();
}

// 顯示結果：寫到執行記錄，也在試算表右下角顯示訊息（從選單執行時看不到執行記錄）
function showResult(message) {
  console.log(message);
  SpreadsheetApp.getActiveSpreadsheet().toast(message, '執行結果', 15);
}

// 從選單測試連線：把 AI 的回答顯示在對話框
function showGeminiTest() {
  SpreadsheetApp.getUi().alert('Gemini 回答：' + testGemini());
}

// 用對話框輸入金鑰，存入指令碼屬性（金鑰不會出現在程式碼中）
function saveGeminiKey() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定 Gemini API 金鑰', '請貼上在 Gemini API 金鑰管理頁建立的 API 金鑰：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const key = res.getResponseText().trim();
  if (!key) return ui.alert('金鑰是空的，未儲存');
  PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', key);
  ui.alert('✅ 金鑰已儲存。可以點「測試 Gemini 連線」確認是否可用。');
}

const SAMPLE_FEEDBACK = [
  ['王小明', '講師講解得非常清楚，範例也很實用，下次還想參加！'],
  ['陳小華', '教室冷氣太冷了，而且投影幕有點模糊，後排看不太清楚。'],
  ['林小美', '請問課程的投影片會提供下載嗎？要去哪裡找？'],
  ['張阿傑', '希望下次可以增加更多實作時間，講解的部分可以稍微精簡。'],
  ['李雅婷', '報名系統一直顯示錯誤，我試了三次才成功，很浪費時間，希望改善。'],
  ['黃志豪', '內容很棒！特別是 LINE 機器人的部分，回家馬上就做出來了。'],
  ['吳怡君', '想問一下有沒有進階班？什麼時候開課？'],
  ['劉建宏', '課程時間太長，下午有點累，中間可以多休息一次嗎。'],
  ['蔡淑芬', '助教很有耐心，一直幫我解決環境設定的問題，非常感謝。'],
  ['鄭家豪', '收費和網站上寫的不一樣，現場多收了 200 元，請給我一個說明。'],
];

// 建立「回饋」工作表：10 筆固定的課程意見回饋（Email 使用你自己的加號別名）
function createSampleFeedback() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(FEEDBACK_SHEET);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(FEEDBACK_SHEET);

  const [user, domain] = Session.getEffectiveUser().getEmail().split('@');
  const header = ['姓名', 'Email', '回饋內容'].concat(RESULT_COLUMNS);
  const rows = SAMPLE_FEEDBACK.map((f, i) => {
    const row = [f[0], `${user}+fb${i + 1}@${domain}`, f[1]];
    RESULT_COLUMNS.forEach(() => row.push(''));
    return row;
  });

  sheet.getRange(1, 1, 1, header.length).setValues([header])
    .setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(1, 4, 1, RESULT_COLUMNS.length).setBackground('#d9d2e9'); // AI 產生的欄位用紫色標示
  sheet.getRange(2, 1, rows.length, header.length).setValues(rows);
  sheet.setColumnWidth(3, 380);
  sheet.setColumnWidth(4, 260);
  sheet.getRange('C:D').setWrap(true);
  sheet.setFrozenRows(1);
  showResult('已建立「回饋」工作表，共 ' + rows.length + ' 筆');
}
