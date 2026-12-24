/**
 * 單元 05 ｜ 準備：範例資料與 API 金鑰
 *
 * 執行 setup05()：
 *   1. 建立「活動」工作表（6 筆範例活動，日期從執行當天往後推算，課程任何時候上都不會過期）
 *   2. 產生一組 API 金鑰，存入指令碼屬性 API_KEY（已存在就不會重新產生）
 *   3. 記下試算表 ID，供部署後的 Web App 使用
 * 本單元做出的「活動 API」會在單元 07（Antigravity App 介面）、08（LINE 機器人）繼續使用。
 */

const EVENT_SHEET = '活動';

// 每筆範例活動：[編號, 名稱, 幾天後舉辦, 地點, 名額, 已報名, 說明]
const SAMPLE_EVENTS = [
  ['E001', 'Apps Script 入門工作坊', 7, '台北教室A', 30, 12, '從零開始認識 Google Apps Script'],
  ['E002', 'AI 提示詞實戰', 14, '線上', 50, 48, '學會讓 AI 幫你寫程式的提示詞技巧'],
  ['E003', 'LINE 機器人開發', 21, '台中教室B', 20, 20, '用 Apps Script 打造 LINE 機器人'],
  ['E004', '試算表自動化', 35, '台北教室A', 30, 5, '批次處理與自動報表'],
  ['E005', 'Antigravity App 介面設計', 49, '線上', 40, 0, '用 AI 生成網頁介面'],
  ['E006', '年度成果發表會', 63, '高雄展演廳', 100, 37, '學員作品展示與交流'],
];

// 把「幾天後」換算成 yyyy-MM-dd 的日期文字
function daysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function setup05() {
  // 1. 範例資料
  const ss = saveCourseSpreadsheetId();
  let sheet = ss.getSheetByName(EVENT_SHEET);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(EVENT_SHEET);
  const data = [['編號', '名稱', '日期', '地點', '名額', '已報名', '說明']]
    .concat(SAMPLE_EVENTS.map(e => [e[0], e[1], daysFromToday(e[2]), e[3], e[4], e[5], e[6]]));
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.getRange(1, 1, 1, data[0].length).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange('C2:C').setNumberFormat('yyyy-mm-dd');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, data[0].length);

  // 2. API 金鑰
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('API_KEY')) {
    props.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  }
  console.log('✅ 範例資料建立完成');
  console.log('API_KEY 可在「專案設定 → 指令碼屬性」查看');
}

// 從綁定的編輯器執行。既有專案可單獨執行，保留工作表資料。
function saveCourseSpreadsheetId() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從課程試算表的「擴充功能 → Apps Script」執行 saveCourseSpreadsheetId');
  PropertiesService.getScriptProperties().setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  console.log('已記錄課程試算表 ID');
  return ss;
}

// Web App 在背景執行，依已儲存的 ID 開啟試算表。
function getCourseSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('找不到課程試算表 ID，請在綁定的編輯器執行 saveCourseSpreadsheetId');
  return SpreadsheetApp.openById(id);
}
