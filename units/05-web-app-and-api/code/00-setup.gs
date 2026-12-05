/**
 * 單元 05 ｜ 準備：範例資料與 API 金鑰
 *
 * 執行 setup05()：
 *   1. 建立「活動」工作表（6 筆固定的範例活動）
 *   2. 產生一組 API 金鑰，存入指令碼屬性 API_KEY（已存在就不會重新產生）
 * 本單元做出的「活動 API」會在單元 07（AI Studio 介面）、08（LINE 機器人）繼續使用。
 */

const EVENT_SHEET = '活動';

const SAMPLE_EVENTS = [
  ['編號', '名稱', '日期', '地點', '名額', '已報名', '說明'],
  ['E001', 'Apps Script 入門工作坊', '2027-01-09', '台北教室A', 30, 12, '從零開始認識 Google Apps Script'],
  ['E002', 'AI 提示詞實戰', '2027-01-16', '線上', 50, 48, '學會讓 AI 幫你寫程式的提示詞技巧'],
  ['E003', 'LINE 機器人開發', '2027-01-23', '台中教室B', 20, 20, '用 Apps Script 打造 LINE 機器人'],
  ['E004', '試算表自動化', '2027-02-06', '台北教室A', 30, 5, '批次處理與自動報表'],
  ['E005', 'AI Studio 介面設計', '2027-02-20', '線上', 40, 0, '用 AI 生成網頁介面'],
  ['E006', '年度成果發表會', '2027-03-06', '高雄展演廳', 100, 37, '學員作品展示與交流'],
];

function setup05() {
  // 1. 範例資料
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(EVENT_SHEET);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(EVENT_SHEET);
  sheet.getRange(1, 1, SAMPLE_EVENTS.length, SAMPLE_EVENTS[0].length).setValues(SAMPLE_EVENTS);
  sheet.getRange(1, 1, 1, SAMPLE_EVENTS[0].length).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange('C2:C').setNumberFormat('yyyy-mm-dd');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, SAMPLE_EVENTS[0].length);

  // 2. API 金鑰
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('API_KEY')) {
    props.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  }
  console.log('✅ 範例資料建立完成');
  console.log('API_KEY：' + props.getProperty('API_KEY') + '（在「專案設定 → 指令碼屬性」也看得到）');
}
