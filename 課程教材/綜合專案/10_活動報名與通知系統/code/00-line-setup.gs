/**
 * 單元 10 ｜ 設定與選單（取代單元 09 的 00-line-setup.gs）
 *
 * 本單元的專案 = 單元 09 的專案，再加上本單元 code/ 的檔案：
 *   00-line-setup.gs、03-api.gs、04-bot-commands.gs → 取代同名檔案
 *   10-registration.gs、11-notify.gs、12-line-registration.gs → 新增
 */

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
// 項目變多了，用子選單分類
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('活動系統')
    .addItem('① 設定 LINE Token', 'saveLineToken')
    .addItem('② 建立知識庫範例資料', 'setup09')
    .addItem('③ 建立報名工作表與設定', 'setup10')
    .addItem('④ 設定管理員 LINE userId', 'saveAdminId')
    .addItem('⑤ 設定活動網站網址', 'saveSiteUrl')
    .addItem('⑥ 檢查設定', 'checkLineSetup')
    .addSeparator()
    .addSubMenu(ui.createMenu('報名與通知')
      .addItem('寄出明天的活動提醒', 'remindTomorrow')
      .addItem('寄出每日彙整', 'dailySummary')
      .addItem('安裝報名系統觸發器（每日彙整、活動提醒）', 'setupTriggers10'))
    .addSubMenu(ui.createMenu('LINE 推播')
      .addItem('推播測試訊息給訂閱者', 'pushTestToSubscribers')
      .addItem('立即檢查新活動並通知', 'notifyNewEvents')
      .addItem('安裝「每小時檢查新活動」觸發器', 'setupNotifyTrigger')
      .addItem('查詢本月推播額度', 'showQuota'))
    .addSubMenu(ui.createMenu('AI 客服')
      .addItem('把選取列的「真人回覆」傳給使用者', 'sendHumanReply')
      .addItem('從對話紀錄產生知識庫建議', 'suggestFaqFromLogs'))
    .addSubMenu(ui.createMenu('模擬測試')
      .addItem('網頁報名 → 綁定 LINE → 我的報名', 'simulateRegister')
      .addItem('傳送「活動」', 'simulateList')
      .addItem('問 AI「線上課程要準備什麼？」', 'simulateAiQuestion')
      .addItem('連續對話（記憶測試）', 'simulateConversation')
      .addItem('自己輸入問題', 'simulateCustom'))
    .addToUi();
}

// 輸入 Channel access token，並自動取得機器人的 userId（用來核對 Webhook 的收件帳號）
function saveLineToken() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定 LINE Token', '請貼上 LINE Developers Console「Messaging API」分頁的 Channel access token（long-lived）：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const props = PropertiesService.getScriptProperties();
  props.setProperty('LINE_TOKEN', res.getResponseText().trim());

  try {
    const bot = lineGetBotInfo();
    props.setProperty('LINE_BOT_USER_ID', bot.userId);
    ui.alert(`✅ 設定完成！機器人名稱：${bot.displayName}`);
  } catch (err) {
    ui.alert('❌ Token 無法使用：' + err.message);
  }
}

// 檢查各項設定是否完成
function checkLineSetup() {
  const props = PropertiesService.getScriptProperties();
  const checks = [
    ['COURSE_SPREADSHEET_ID', !!props.getProperty('COURSE_SPREADSHEET_ID')],
    ['LINE_TOKEN', !!props.getProperty('LINE_TOKEN')],
    ['LINE_BOT_USER_ID', !!props.getProperty('LINE_BOT_USER_ID')],
    ['LINE_RELAY_TOKEN（和 Worker 相同的轉送憑證）', !!props.getProperty('LINE_RELAY_TOKEN')],
    ['教學直連已關閉', props.getProperty('LINE_LAB_WEBHOOK_ENABLED') !== 'true'],
    ['GEMINI_API_KEY', !!props.getProperty('GEMINI_API_KEY')],
    ['ADMIN_USER_ID（管理員，轉接真人時通知）', !!props.getProperty('ADMIN_USER_ID')],
    ['「活動」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName('活動')],
    ['「知識庫」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(KB_SHEET)],
    ['「報名」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REG_SHEET)],
    ['SITE_URL（活動網站網址）', !!props.getProperty('SITE_URL')],
    ['LINE_BASIC_ID（確認信中的加好友連結）', !!props.getProperty('LINE_BASIC_ID')],
  ];
  const lines = checks.map(([name, ok]) => `${ok ? '✅' : '❌'} ${name}`);
  try {
    const bot = lineGetBotInfo();
    lines.push(`✅ 連線成功：${bot.displayName}（${bot.basicId}）`);
  } catch (err) {
    lines.push('❌ 連線失敗：' + err.message);
  }
  lines.push('', '可先執行模擬測試。Worker 驗簽設定方式見單元 08。');
  SpreadsheetApp.getUi().alert(lines.join('\n'));
}

function showQuota() {
  const q = lineQuota();
  SpreadsheetApp.getUi().alert(`本月推播：已用 ${q.本月已用} 則` + (q.上限 ? `，上限 ${q.上限} 則` : `（類型：${q.類型}）`));
}

// 設定管理員：先在 LINE 傳「我的ID」取得自己的 userId
function saveAdminId() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定管理員', '請貼上管理員的 userId（在 LINE 傳「我的ID」給機器人即可取得）：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  PropertiesService.getScriptProperties().setProperty('ADMIN_USER_ID', res.getResponseText().trim());
  ui.alert('✅ 已設定。需要真人客服時，機器人會推播通知這個帳號。');
}

/**
 * 建立「報名」工作表、取得 LINE 加好友 ID、在知識庫加入報名相關問答。
 */
function setup10() {
  getRegSheet();
  const props = PropertiesService.getScriptProperties();
  try {
    props.setProperty('LINE_BASIC_ID', lineGetBotInfo().basicId);
  } catch (err) {
    console.log('無法取得 LINE basicId（尚未設定 LINE Token？）：' + err.message);
  }

  // 讓 AI 客服也知道報名系統怎麼用
  const kb = getCourseSpreadsheet().getSheetByName(KB_SHEET);
  if (kb) {
    const existing = kb.getDataRange().getValues().map(r => r[1]);
    const additions = [
      ['報名', '怎麼用 LINE 收到活動提醒？', '報名後，在 LINE 傳「綁定 報名編號 Email」，例如「綁定 R0001 me@gmail.com」，活動前一天就會用 LINE 提醒。報名編號在確認信中。'],
      ['報名', '怎麼查詢或取消我的報名？', '綁定 LINE 後傳「我的報名」查詢，傳「取消 報名編號」取消；也可以到活動網站輸入報名編號與 Email 取消。'],
      ['報名', '在 LINE 可以報名嗎？', '傳「報名 活動編號」，例如「報名 E001」，機器人會提供報名網址。'],
    ].filter(row => existing.indexOf(row[1]) === -1);
    if (additions.length) kb.getRange(kb.getLastRow() + 1, 1, additions.length, 3).setValues(additions);
  }
  showLineResult('報名系統設定完成，請確認「報名」工作表');
}

// 活動網站網址（網站部署後的 HTTPS 網址，或放參考網頁的網址）
function saveSiteUrl() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定活動網站網址', '請貼上報名網頁的網址（LINE「報名 E001」時會提供這個網址）：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  PropertiesService.getScriptProperties().setProperty('SITE_URL', res.getResponseText().trim().replace(/[?#].*$/, ''));
  ui.alert('✅ 已設定');
}
