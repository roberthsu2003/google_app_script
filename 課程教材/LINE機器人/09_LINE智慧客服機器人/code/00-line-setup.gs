/**
 * 單元 09 ｜ 設定（取代單元 08 的 00-line-setup.gs）
 *
 * 本單元的專案 = 單元 08 的專案，再加上本單元 code/ 的檔案：
 *   00-line-setup.gs、04-bot-commands.gs → 取代單元 08 的同名檔案
 *   01-knowledge.gs、02-memory.gs、03-ai-chat.gs、05-chat-log.gs → 新增
 * Gemini 共用模組（單元 06 的 01-gemini.gs）在準備活動網站時已經加入。
 */

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('LINE 機器人')
    .addItem('① 設定 LINE Token', 'saveLineToken')
    .addItem('② 檢查設定', 'checkLineSetup')
    .addItem('③ 建立知識庫範例資料', 'setup09')
    .addItem('④ 設定管理員 userId', 'saveAdminId')
    .addSeparator()
    .addItem('模擬：問 AI「線上課程要準備什麼？」', 'simulateAiQuestion')
    .addItem('模擬：連續對話（記憶測試）', 'simulateConversation')
    .addItem('模擬：問知識庫沒有的問題', 'simulateUnknown')
    .addItem('模擬：自己輸入問題', 'simulateCustom')
    .addSeparator()
    .addItem('把選取列的「真人回覆」傳給使用者', 'sendHumanReply')
    .addItem('從對話紀錄產生知識庫建議', 'suggestFaqFromLogs')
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
    ['GEMINI_API_KEY', !!props.getProperty('GEMINI_API_KEY')],
    ['ADMIN_USER_ID（管理員，轉接真人時通知）', !!props.getProperty('ADMIN_USER_ID')],
    ['「活動」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName('活動')],
    ['「知識庫」工作表', !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(KB_SHEET)],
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
