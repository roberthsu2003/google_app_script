/**
 * 「Gemini 回饋分析」 ｜ 練習題 C 參考答案
 * 需要同一專案中有 code/ 的所有檔案。
 */

// C1：為每則回饋加上英文翻譯（寫在最右邊的「英文翻譯」欄）
function translateFeedback() {
  const sheet = getFeedbackSheet();
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  let col = header.indexOf('英文翻譯') + 1;
  if (col === 0) {
    col = header.length + 1;
    sheet.getRange(1, col).setValue('英文翻譯').setFontWeight('bold').setBackground('#d9d2e9');
  }
  const textCol = header.indexOf('回饋內容') + 1;
  const lastRow = sheet.getLastRow();
  const texts = sheet.getRange(2, textCol, lastRow - 1, 1).getValues();
  const done = sheet.getRange(2, col, lastRow - 1, 1).getValues();

  texts.forEach((r, i) => {
    if (!r[0] || done[i][0] !== '') return;
    const en = askGemini(`把下面的課程回饋翻譯成自然的英文，只輸出翻譯結果：\n${r[0]}`);
    sheet.getRange(i + 2, col).setValue(en);
    Utilities.sleep(REQUEST_INTERVAL_MS);
  });
}

// C2：從自由文字的報名留言中擷取資料
const SIGNUP_MESSAGES = [
  '你好～我是林志明，想幫公司 3 個同事一起報名 AI 提示詞課，電話 0922-111-333',
  '請問 LINE 機器人那堂還有位子嗎？有的話幫我報一位，王美玲 0933222444',
  '我跟我太太兩個人要報年度成果發表會，我叫張偉，聯絡電話 (02)2345-6789',
];

function extractSignups() {
  const schema = {
    type: 'object',
    properties: {
      姓名: { type: 'string' },
      電話: { type: 'string', description: '只保留數字' },
      人數: { type: 'integer' },
      課程: { type: 'string' },
    },
    required: ['姓名', '電話', '人數', '課程'],
  };
  const rows = [['原始留言', '姓名', '電話', '人數', '課程']];
  SIGNUP_MESSAGES.forEach(msg => {
    const d = askGeminiJson(`從留言中擷取報名資料：\n${msg}`, schema);
    rows.push([msg, d.姓名, d.電話, d.人數, d.課程]);
    Utilities.sleep(REQUEST_INTERVAL_MS);
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('報名擷取') || ss.insertSheet('報名擷取');
  sheet.clear();
  sheet.getRange('C:C').setNumberFormat('@'); // 寫入前先設成純文字，保留電話開頭的 0
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  return rows;
}

// C3：新回饋進來時立即分析，抱怨就寄信通知（搭配「觸發器與表單」的表單送出觸發器）
//   安裝：ScriptApp.newTrigger('handleNewFeedback').forSpreadsheet(SpreadsheetApp.getActive()).onFormSubmit().create();
function handleNewFeedback(e) {
  if (e.range.getSheet().getName() !== FEEDBACK_SHEET) return; // 其他表單的回應不處理
  analyzeRow(e.range.getRow());
}

function analyzeRow(row) {
  const sheet = getFeedbackSheet();
  // 表單的回應工作表還沒有 AI 欄位時，先加在最右邊
  let header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  if (header.indexOf(RESULT_COLUMNS[0]) === -1) {
    sheet.getRange(1, header.length + 1, 1, RESULT_COLUMNS.length).setValues([RESULT_COLUMNS]);
    header = header.concat(RESULT_COLUMNS);
  }
  const data = sheet.getRange(row, 1, 1, header.length).getValues()[0];
  const text = data[header.indexOf('回饋內容')];
  const r = askGeminiJson(`學員回饋：「${text}」`, FEEDBACK_SCHEMA, { system: FEEDBACK_SYSTEM });

  const firstCol = header.indexOf(RESULT_COLUMNS[0]) + 1;
  sheet.getRange(row, firstCol, 1, RESULT_COLUMNS.length)
    .setValues([[r.摘要, r.分類, r.情緒分數, r.需要回覆 ? '是' : '', new Date()]]);

  if (r.分類 === '抱怨') {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: `【注意】收到一則抱怨（情緒 ${r.情緒分數}/5）`,
      htmlBody: `<p><b>${data[header.indexOf('姓名')]}</b>：${text}</p><p>AI 摘要：${r.摘要}</p>`,
    });
  }
  return r;
}

// 測試 C3：分析最後一列
function testAnalyzeLastRow() {
  console.log(analyzeRow(getFeedbackSheet().getLastRow()));
}

// C4：產生活動宣傳文案（3 種風格）
function generateEventCopy() {
  const schema = {
    type: 'object',
    properties: {
      versions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            風格: { type: 'string' },
            標題: { type: 'string', description: '15 字以內' },
            內文: { type: 'string', description: '60 字以內' },
            hashtags: { type: 'array', items: { type: 'string' } },
          },
          required: ['風格', '標題', '內文', 'hashtags'],
        },
      },
    },
    required: ['versions'],
  };
  const result = askGeminiJson(
    `為以下活動寫 3 種風格（專業、活潑、溫馨）的社群宣傳文案：
活動：網頁介面設計
日期：${Utilities.formatDate(new Date(Date.now() + 30 * 86400000), Session.getScriptTimeZone(), "yyyy-MM-dd")} 線上
說明：用 AI 生成網頁介面，不需要會寫程式`,
    schema,
    { system: '你是社群行銷小編，使用繁體中文。' }
  );
  result.versions.forEach(v => console.log(`【${v.風格}】${v.標題}\n${v.內文}\n${v.hashtags.join(' ')}\n`));
  return result;
}

// C5：把整體分析報告寄給自己
function emailInsightReport() {
  const r = generateInsightReport();
  const li = items => '<ul>' + items.map(i => `<li>${i}</li>`).join('') + '</ul>';
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: '【AI 報告】課程回饋整體分析',
    htmlBody: `<h2>課程回饋整體分析</h2>
      <p><b>整體評價：</b>${r.整體評價}</p>
      <h3>主要優點</h3>${li(r.主要優點)}
      <h3>主要問題</h3>${li(r.主要問題)}
      <h3>改善建議</h3>${li(r.改善建議)}
      <p>需優先處理：${r.需優先處理.map(n => '#' + n).join('、')}</p>`,
  });
}
