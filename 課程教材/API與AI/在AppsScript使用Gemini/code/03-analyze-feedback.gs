/**
 * 「Gemini 回饋分析」 ｜ 實作：AI 自動摘要與分類意見回饋
 *
 * analyzeFeedback()：逐筆分析「回饋」工作表，把摘要、分類、情緒分數、是否需要回覆寫入右側欄位。
 * generateInsightReport()：把所有回饋一次交給 AI，產生整體分析報告。
 */

const FEEDBACK_SHEET = '回饋';
const RESULT_COLUMNS = ['AI 摘要', '分類', '情緒分數', '需要回覆', '分析時間'];
const CATEGORIES = ['讚美', '建議', '抱怨', '問題'];
const REQUEST_INTERVAL_MS = 4000;   // 每筆之間間隔 4 秒，避免超過免費額度的每分鐘請求數
const TIME_LIMIT_MS = 4.5 * 60 * 1000; // Apps Script 單次最多執行 6 分鐘，留一點緩衝

// 每一筆回饋要 AI 回傳的結構
const FEEDBACK_SCHEMA = {
  type: 'object',
  properties: {
    摘要: { type: 'string', description: '20 字以內的一句話摘要' },
    分類: { type: 'string', enum: CATEGORIES },
    情緒分數: { type: 'integer', minimum: 1, maximum: 5, description: '1 非常負面、3 中立、5 非常正面' },
    需要回覆: { type: 'boolean', description: '是否需要主辦單位回覆（提問或嚴重抱怨時為 true）' },
  },
  required: ['摘要', '分類', '情緒分數', '需要回覆'],
};

const FEEDBACK_SYSTEM = `你是課程主辦單位的客服分析助理。
你會收到一則學員的課程回饋，請依照指定格式分析。
分類規則：稱讚課程或人員 → 讚美；提出改進想法 → 建議；表達不滿 → 抱怨；詢問資訊 → 問題。
摘要使用繁體中文，客觀描述，不要加入回饋中沒有的內容。`;

function analyzeFeedback() {
  const sheet = getFeedbackSheet();
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const textCol = header.indexOf('回饋內容');
  const firstResultCol = header.indexOf(RESULT_COLUMNS[0]); // AI 摘要在第幾欄（從 0 開始）
  if (textCol === -1 || firstResultCol === -1) throw new Error('找不到「回饋內容」或「AI 摘要」欄位');

  const start = Date.now();
  let done = 0, skipped = 0, failed = 0;

  for (let i = 1; i < values.length; i++) {
    const text = values[i][textCol];
    if (!text) continue;
    const prev = String(values[i][firstResultCol]);
    if (prev !== '' && !prev.startsWith('分析失敗')) { skipped++; continue; } // 已分析過（失敗的會重試）

    // 時間快用完了：先停下來，下次執行會從沒分析的地方繼續
    if (Date.now() - start > TIME_LIMIT_MS) {
      console.log('⏰ 接近執行時間上限，先停止。請再執行一次以完成剩下的資料。');
      break;
    }

    let result;
    try {
      const r = askGeminiJson(`學員回饋：「${text}」`, FEEDBACK_SCHEMA, { system: FEEDBACK_SYSTEM });
      result = [r.摘要, r.分類, r.情緒分數, r.需要回覆 ? '是' : '', new Date()];
      done++;
    } catch (err) {
      result = ['分析失敗：' + err.message, '', '', '', new Date()];
      failed++;
    }

    // 每分析一筆就寫入：AI 呼叫又慢又可能中斷，逐筆寫入可以保留進度
    sheet.getRange(i + 1, firstResultCol + 1, 1, RESULT_COLUMNS.length).setValues([result]);
    SpreadsheetApp.flush(); // 立刻顯示在試算表上，可以看著它一筆一筆完成
    Utilities.sleep(REQUEST_INTERVAL_MS);
  }

  highlightResults(sheet, firstResultCol + 1);
  showResult(`完成：分析 ${done} 筆、略過 ${skipped} 筆、失敗 ${failed} 筆`);
}

// 依分類標示顏色
function highlightResults(sheet, firstResultCol) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const colors = { 讚美: '#d9ead3', 建議: '#cfe2f3', 抱怨: '#f4cccc', 問題: '#fff2cc' };
  const categoryRange = sheet.getRange(2, firstResultCol + 1, lastRow - 1, 1); // 「分類」在 AI 摘要的右邊一欄
  const backgrounds = categoryRange.getValues().map(r => [colors[r[0]] || null]);
  categoryRange.setBackgrounds(backgrounds);
}

/**
 * 整體分析報告：把所有回饋一次交給 AI，找出共同的優點、問題與改善建議。
 * 結果寫入「AI 報告」工作表。
 */
function generateInsightReport() {
  const sheet = getFeedbackSheet();
  const values = sheet.getDataRange().getValues();
  const textCol = values[0].indexOf('回饋內容');
  const feedbacks = values.slice(1).map(r => r[textCol]).filter(t => t);
  if (feedbacks.length === 0) throw new Error('沒有回饋資料');

  const list = feedbacks.map((t, i) => `${i + 1}. ${t}`).join('\n');
  const schema = {
    type: 'object',
    properties: {
      整體評價: { type: 'string', description: '50 字以內' },
      主要優點: { type: 'array', items: { type: 'string' }, description: '最多 3 點' },
      主要問題: { type: 'array', items: { type: 'string' }, description: '最多 3 點，依嚴重程度排序' },
      改善建議: { type: 'array', items: { type: 'string' }, description: '具體可執行的行動，最多 3 點' },
      需優先處理: { type: 'array', items: { type: 'integer' }, description: '需要優先回覆的回饋編號' },
    },
    required: ['整體評價', '主要優點', '主要問題', '改善建議', '需優先處理'],
  };

  const report = askGeminiJson(
    `以下是 ${feedbacks.length} 則課程回饋，請產生整體分析報告：\n${list}`,
    schema,
    { system: '你是課程品質顧問，根據回饋內容提出客觀、具體的分析，使用繁體中文。只根據提供的回饋，不要編造。' }
  );

  // 寫入「AI 報告」工作表
  const rows = [['項目', '內容'], ['產生時間', new Date()], ['回饋筆數', feedbacks.length], ['整體評價', report.整體評價]];
  [['主要優點', report.主要優點], ['主要問題', report.主要問題], ['改善建議', report.改善建議]].forEach(([title, items]) => {
    items.forEach((item, i) => rows.push([i === 0 ? title : '', `${i + 1}. ${item}`]));
  });
  rows.push(['需優先處理', report.需優先處理.map(n => '#' + n).join('、')]);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let out = ss.getSheetByName('AI 報告');
  if (out) out.clear(); else out = ss.insertSheet('AI 報告');
  out.getRange(1, 1, rows.length, 2).setValues(rows);
  out.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#d9d2e9');
  out.getRange('A:A').setFontWeight('bold');
  out.setColumnWidth(2, 500);
  out.getRange('B:B').setWrap(true);
  showResult('已產生「AI 報告」工作表');
  return report;
}

// 清除分析結果（方便重新練習）
function clearAnalysis() {
  const sheet = getFeedbackSheet();
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = header.indexOf(RESULT_COLUMNS[0]) + 1;
  if (col > 0 && sheet.getLastRow() > 1) {
    sheet.getRange(2, col, sheet.getLastRow() - 1, RESULT_COLUMNS.length).clearContent().setBackground(null);
  }
  showResult('已清除分析結果');
}

function getFeedbackSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FEEDBACK_SHEET);
  if (!sheet) throw new Error('找不到「回饋」工作表，請先從選單建立範例回饋資料');
  return sheet;
}
