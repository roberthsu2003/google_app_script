/**
 * 「Gemini 回饋分析」 ｜ 課堂練習 A 參考程式：客訴自動分類與分派
 * 需要同一個專案中有 00-setup.gs、01-gemini.gs 與 03-analyze-feedback.gs。
 *
 * 使用方式：先執行 createSampleComplaints，再執行 classifyComplaints。
 */

const COMPLAINT_SCHEMA = {
  type: 'object',
  properties: {
    類別: { type: 'string', enum: ['產品品質', '出貨物流', '帳務', '服務態度', '其他'] },
    急迫度: { type: 'integer', minimum: 1, maximum: 5, description: '1 不急，5 需要立即處理' },
    負責部門: { type: 'string', enum: ['品管部', '物流部', '財務部', '客服部'] },
    摘要: { type: 'string', description: '20 字以內' },
  },
  required: ['類別', '急迫度', '負責部門', '摘要'],
};

const COMPLAINT_SYSTEM = `你是客服主管，負責把客戶意見分派給正確的部門。
只根據內容判斷，不要編造內容沒有的資訊。使用繁體中文。
分派規則：產品品質 → 品管部；出貨物流 → 物流部；帳務 → 財務部；服務態度與其他 → 客服部。
急迫度規則：有安全疑慮、重複扣款或影響營運 → 4 或 5；一般不滿 → 3；詢問或稱讚 → 1 或 2。`;

// 建立「客戶意見」與 8 筆虛構意見（已存在會清空重建）
function createSampleComplaints() {
  const messages = [
    ['測試客戶甲', '昨天收到的延長線一插電就冒煙，我不敢再用了，請立刻處理。'],
    ['測試客戶乙', '訂單顯示已送達，但我沒有收到包裹。'],
    ['測試客戶丙', '同一筆訂單被扣款兩次，請盡快退回多扣的錢。'],
    ['測試客戶丁', '客服電話講到一半就掛斷，態度很差。'],
    ['測試客戶戊', '請問你們的門市週末有營業嗎？'],
    ['測試客戶己', '滑鼠的左鍵用了一週就不太靈敏，希望可以更換。'],
    ['測試客戶庚', '外箱有一點壓到，不過裡面的東西沒事。'],
    ['測試客戶辛', '發票的統一編號打錯了，麻煩重開。'],
  ];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const rows = [['日期', '客戶名稱', '內容', '類別', '急迫度', '負責部門', '摘要']]
    .concat(messages.map(([name, text]) => [today, name, text, '', '', '', '']));

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('客戶意見');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('客戶意見');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.setColumnWidth(3, 380);
  showResult('已建立「客戶意見」，共 8 筆');
}

// 逐筆分類。已分類的跳過，失敗的保持空白，下次執行會重試
function classifyComplaints() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('客戶意見');
  if (!sheet) throw new Error('找不到「客戶意見」，請先執行 createSampleComplaints');

  const values = sheet.getDataRange().getValues();
  const start = Date.now();
  let done = 0;
  let failed = 0;
  for (let i = 1; i < values.length; i++) {
    const text = values[i][2];
    if (text === '' || values[i][3] !== '') continue;
    if (Date.now() - start > TIME_LIMIT_MS) {
      console.log('接近執行時間上限，先停止。請再執行一次');
      break;
    }
    try {
      const r = askGeminiJson(`客戶意見：「${text}」`, COMPLAINT_SCHEMA, { system: COMPLAINT_SYSTEM });
      sheet.getRange(i + 1, 4, 1, 4)
        .setValues([[r.類別, r.急迫度, r.負責部門, r.摘要]]);
      // 急迫度 4 以上，整列標示紅色
      sheet.getRange(i + 1, 1, 1, 7).setBackground(r.急迫度 >= 4 ? '#f4cccc' : null);
      SpreadsheetApp.flush(); // 立刻寫入，中途停止也保留進度
      done += 1;
    } catch (err) {
      console.log(`第 ${i + 1} 列失敗：${err.message}`);
      failed += 1;
    }
    Utilities.sleep(REQUEST_INTERVAL_MS);
  }
  showResult(`分類完成 ${done} 筆，失敗 ${failed} 筆`);
}
