/**
 * 「LINE 訂便當」 ｜ 選單與 LINE 設定
 *
 * 本單元的專案是 lunch/gas，試算表是「訂便當」。
 */

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('訂便當')
    .addItem('① 建立範例資料', 'setup08')
    .addItem('② 設定 LINE Token', 'saveLineToken')
    .addItem('③ 檢查設定', 'checkLineSetup')
    .addSeparator()
    .addItem('模擬：傳送「菜單」', 'simulateMenu')
    .addItem('模擬：傳送「訂 A 2」', 'simulateOrder')
    .addItem('模擬：加入好友', 'simulateFollow')
    .addSeparator()
    .addItem('產生今日統計', 'writeTodaySummary')
    .addItem('重建今天的測試訂單', 'createSampleOrders08')
    .addSeparator()
    .addItem('預覽提醒名單（不推播）', 'previewLunchReminder')
    .addItem('提醒還沒訂的人', 'remindNotOrdered')
    .addItem('安裝「平日早上提醒」觸發器', 'setupReminderTrigger')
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const checks = [
    ['COURSE_SPREADSHEET_ID', !!props.getProperty('COURSE_SPREADSHEET_ID')],
    ['「菜單」工作表', !!ss.getSheetByName(MENU_SHEET)],
    ['「訂單」工作表', !!ss.getSheetByName(ORDER_SHEET)],
    ['LINE_TOKEN', !!props.getProperty('LINE_TOKEN')],
    ['LINE_BOT_USER_ID', !!props.getProperty('LINE_BOT_USER_ID')],
    ['LINE_RELAY_TOKEN（和 Worker 相同的轉送憑證）', !!props.getProperty('LINE_RELAY_TOKEN')],
    ['教學直連已關閉', props.getProperty('LINE_LAB_WEBHOOK_ENABLED') !== 'true'],
  ];
  const lines = checks.map(([name, ok]) => `${ok ? '✅' : '❌'} ${name}`);
  try {
    const bot = lineGetBotInfo();
    lines.push(`✅ 連線成功：${bot.displayName}（${bot.basicId}）`);
  } catch (err) {
    lines.push('❌ 連線失敗：' + err.message);
  }
  lines.push('', '還沒設定 LINE 時，也可以先執行模擬測試。');
  SpreadsheetApp.getUi().alert(lines.join('\n'));
}

function showQuota() {
  const q = lineQuota();
  SpreadsheetApp.getUi().alert(`本月推播：已用 ${q.本月已用} 則` + (q.上限 ? `，上限 ${q.上限} 則` : `（類型：${q.類型}）`));
}
