/**
 * 「Gemini 回饋分析」 ｜ 課堂練習 B 參考程式：會議記錄自動整理
 * 需要同一個專案中有 00-setup.gs 與 01-gemini.gs。
 *
 * 使用方式：先執行 createSampleNote，再執行 summarizeMeeting。
 */

const MEETING_SCHEMA = {
  type: 'object',
  properties: {
    摘要: { type: 'string', description: '100 字以內' },
    決議: { type: 'array', items: { type: 'string' }, description: '會議中明確決定的事項' },
    待辦: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          事項: { type: 'string' },
          負責人: { type: 'string', description: '筆記沒有提到就填「未指定」' },
          期限: { type: 'string', description: '照筆記的寫法；沒有提到就填「未指定」' },
        },
        required: ['事項', '負責人', '期限'],
      },
    },
  },
  required: ['摘要', '決議', '待辦'],
};

// 建立「會議筆記」，在 A2 放一段虛構筆記（已存在會清空重建）
function createSampleNote() {
  const note = `今天討論年終客戶感謝活動，參加的有測試甲、測試乙、測試丙和測試丁。
測試甲先說去年活動報到太慢，門口排了很長的隊，很多客戶抱怨。大家討論後決定今年改用線上報名，現場掃碼報到。
報名表由測試乙負責，本週五以前要做好給大家試填。測試丙問要不要另外印紙本邀請卡，測試甲覺得成本太高，最後決定不印，全部改寄電子邀請函。
場地的部分，測試丁說有兩個選擇，一個是公司一樓大廳，一個是附近的飯店。飯店比較舒服，但是費用比較高。這件事今天沒有結論，測試丁下週一會把兩邊的報價整理出來，下次開會再決定。
測試丙提到去年的紀念品剩很多，今年數量應該抓保守一點。大家都同意，決定數量先抓報名人數再加一成。紀念品要找廠商詢價，不過今天沒有說由誰處理。
測試甲提醒，活動當天需要攝影，測試乙說可以問問看行銷部的同事，但還不確定。
最後決定下次會議在下週三下午兩點，一樣在三樓會議室。`;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('會議筆記');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('會議筆記');
  sheet.getRange(1, 1, 2, 1).setValues([['會議筆記'], [note]]);
  sheet.setColumnWidth(1, 700);
  sheet.getRange('A2').setWrap(true);
  showResult('已建立「會議筆記」');
}

// 整理 A2 的筆記，寫入「會議整理_今天日期」
function summarizeMeeting() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getSheetByName('會議筆記');
  if (!source) throw new Error('找不到「會議筆記」，請先執行 createSampleNote');
  const note = String(source.getRange('A2').getValue()).trim();
  if (note === '') throw new Error('「會議筆記」的 A2 是空白');

  const r = askGeminiJson(`會議筆記：\n${note}`, MEETING_SCHEMA, {
    system: `你是會議記錄助理，使用繁體中文。
只能根據筆記內容整理，不要自己補充或推測。
還沒有結論的事項，不可以列為決議。`,
  });

  // 每一列都補成 3 格，才能一次寫入
  const rows = [['摘要', r.摘要, ''], ['', '', ''], ['決議', '', '']];
  r.決議.forEach((item, i) => rows.push([i + 1, item, '']));
  rows.push(['', '', ''], ['待辦事項', '負責人', '期限']);
  r.待辦.forEach(item => rows.push([item.事項, item.負責人, item.期限]));

  const date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const name = '會議整理_' + date;
  let sheet = ss.getSheetByName(name);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(name);
  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  sheet.setColumnWidth(1, 260);
  sheet.setColumnWidth(2, 420);
  sheet.getRange('A:C').setWrap(true);
  showResult(`已產生「${name}」：決議 ${r.決議.length} 項，待辦 ${r.待辦.length} 項`);
}
