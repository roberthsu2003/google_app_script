/**
 * 單元 08 ｜ 設定：LINE Token、機器人 ID、選單
 *
 * 本單元的專案 = event-system 活動 API 專案，再加上 code/ 的檔案
 * （03-api.gs 要換成本單元的版本，讓同一個網址同時處理 API 與 LINE）。
 */

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('LINE 機器人')
    .addItem('① 設定 LINE Token', 'saveLineToken')
    .addItem('② 檢查設定', 'checkLineSetup')
    .addSeparator()
    .addItem('模擬：傳送「活動」', 'simulateList')
    .addItem('模擬：傳送「查詢 線上」', 'simulateSearch')
    .addItem('模擬：加入好友', 'simulateFollow')
    .addSeparator()
    .addItem('推播測試訊息給訂閱者', 'pushTestToSubscribers')
    .addItem('立即檢查新活動並通知', 'notifyNewEvents')
    .addItem('安裝「每小時檢查新活動」觸發器', 'setupNotifyTrigger')
    .addItem('查詢本月推播額度', 'showQuota')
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
    ['「活動」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName('活動')],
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
