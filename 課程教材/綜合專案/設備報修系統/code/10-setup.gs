/**
 * 「設備報修系統」 ｜ 選單、範例資料與設定
 *
 * 專案是 repair/gas，試算表是「設備報修」。
 * 檔名 01～06 開頭的是「Gemini 回饋分析」、「LINE 訂便當」、「LINE 智慧客服」的共用模組，10 之後是本單元的程式。
 */

const EQUIPMENT_SHEET = '設備';
const TICKET_SHEET = '報修';
const TICKET_HEADER = [
  '編號', '報修時間', '設備編號', '設備名稱', '地點', '問題', '姓名', 'Email', 'LINE userId',
  '狀態', '處理說明', '更新時間', '已提醒', 'AI類別', 'AI急迫性', 'AI建議',
];

// 試算表開啟時建立選單（整個專案只能有一個 onOpen）
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('報修系統')
    .addItem('① 建立範例資料', 'setup10')
    .addItem('② 設定 LINE Token', 'saveLineToken')
    .addItem('③ 設定管理員 LINE userId', 'saveAdminId')
    .addItem('④ 檢查設定', 'checkRepairSetup')
    .addSeparator()
    .addSubMenu(ui.createMenu('模擬測試')
      .addItem('用 LINE 報修投影機', 'simulateRepair')
      .addItem('傳送「我的報修」', 'simulateMyTickets')
      .addItem('自己輸入訊息', 'simulateCustom'))
    .addSubMenu(ui.createMenu('處理報修')
      .addItem('選取列改成「處理中」並通知', 'markProcessing')
      .addItem('選取列改成「已完成」並通知', 'markDone')
      .addItem('用 AI 分類未結案的報修', 'classifyTickets'))
    .addSubMenu(ui.createMenu('提醒與彙整')
      .addItem('預覽逾期清單（不寄信）', 'previewOverdue')
      .addItem('寄出逾期提醒', 'remindOverdue')
      .addItem('寄出每日彙整', 'dailySummary')
      .addItem('安裝每天早上的觸發器', 'setupTriggers10')
      .addItem('移除觸發器', 'removeTriggers10'))
    .addSubMenu(ui.createMenu('AI 客服')
      .addItem('把選取列的「真人回覆」傳給使用者', 'sendHumanReply')
      .addItem('從對話紀錄產生知識庫建議', 'suggestFaqFromLogs')
      .addItem('查詢本月推播額度', 'showQuota'))
    .addToUi();
}

// 建立範例資料。已有「設備」時停止，不會清掉你的資料
function setup10() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('COURSE_SPREADSHEET_ID', ss.getId());
  // Worker 和 Apps Script 要核對的兩組憑證，由程式產生
  ['API_KEY', 'LINE_RELAY_TOKEN'].forEach(name => {
    if (!props.getProperty(name)) props.setProperty(name, Utilities.getUuid());
  });
  if (ss.getSheetByName(EQUIPMENT_SHEET)) return showLineResult('「設備」已存在，沒有覆蓋');

  createRepairSheet_(ss, EQUIPMENT_SHEET, [
    ['編號', '名稱', '地點', '可報修', '保管人'],
    ['EQ01', '投影機', '3樓會議室', '是', '測試總務'],
    ['EQ02', '印表機', '2樓辦公區', '是', '測試總務'],
    ['EQ03', '冷氣', '1樓會客室', '是', '測試總務'],
    ['EQ04', '飲水機', '1樓茶水間', '是', '測試總務'],
    ['EQ05', '門禁讀卡機', '1樓大門', '是', '測試資訊'],
    ['EQ06', '碎紙機', '2樓辦公區', '否', '測試總務'],   // 已報廢，不接受報修
  ]);

  // 三筆測試報修。信箱都填自己的，通知才不會寄給別人
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  const day = n => shiftDay_(repairToday(), n) + ' 09:00';
  createRepairSheet_(ss, TICKET_SHEET, [
    TICKET_HEADER,
    ['F001', day(-4), 'EQ03', '冷氣', '1樓會客室', '開了半小時還是不冷', '測試甲', me, '', '待處理', '', day(-4), '', '', '', ''],
    ['F002', day(-1), 'EQ02', '印表機', '2樓辦公區', '印到一半就卡紙', '測試乙', me, '', '處理中', '已聯絡廠商', day(-1), '', '', '', ''],
    ['F003', day(-2), 'EQ04', '飲水機', '1樓茶水間', '出水口一直滴水', '測試丙', me, '', '已完成', '已更換墊片', day(-1), '', '', '', ''],
  ]);
  createRepairSheet_(ss, KB_SHEET, SAMPLE_KB);
  showLineResult('已建立 6 項設備、3 筆測試報修與知識庫');
}

// 建立一張工作表，全部存成文字格式，避免日期被自動轉換
function createRepairSheet_(ss, name, rows) {
  const sheet = ss.insertSheet(name);
  sheet.getRange(1, 1, sheet.getMaxRows(), rows[0].length).setNumberFormat('@');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold').setBackground('#d9ead3');
  sheet.setFrozenRows(1);
}

// 由 Worker 或觸發器執行時沒有「目前開啟的試算表」，所以用 ID 開啟
function getCourseSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty('COURSE_SPREADSHEET_ID');
  if (!id) throw new Error('請先從選單執行「① 建立範例資料」');
  return SpreadsheetApp.openById(id);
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

// 設定管理員：先在 LINE 傳「我的ID」取得自己的 userId
function saveAdminId() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('設定管理員', '請貼上管理員的 userId（在 LINE 傳「我的ID」給機器人即可取得）：', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  PropertiesService.getScriptProperties().setProperty('ADMIN_USER_ID', res.getResponseText().trim());
  ui.alert('✅ 已設定。需要真人客服時，機器人會推播通知這個帳號。');
}

// 檢查各項設定，依照使用的章節分組
function checkRepairSetup() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const has = name => [name, !!props.getProperty(name)];
  const groups = [
    ['〈建立試算表與報修規則〉：資料', [
      ...[EQUIPMENT_SHEET, TICKET_SHEET, KB_SHEET].map(name => [`「${name}」工作表`, !!ss.getSheetByName(name)]),
      has('COURSE_SPREADSHEET_ID'), has('API_KEY')]],
    ['〈用 LINE 報修〉：LINE', [has('LINE_TOKEN'), has('LINE_BOT_USER_ID'), has('LINE_RELAY_TOKEN'),
      ['教學直連已關閉', props.getProperty('LINE_LAB_WEBHOOK_ENABLED') !== 'true']]],
    ['〈用 AI 分類與回答〉：AI', [has('GEMINI_API_KEY'), has('ADMIN_USER_ID')]],
  ];
  SpreadsheetApp.getUi().alert(groups.map(([title, items]) =>
    title + '\n' + items.map(([name, ok]) => `${ok ? '✅' : '❌'} ${name}`).join('\n')).join('\n\n'));
}

function showQuota() {
  const q = lineQuota();
  SpreadsheetApp.getUi().alert(`本月推播：已用 ${q.本月已用} 則` + (q.上限 ? `，上限 ${q.上限} 則` : `（類型：${q.類型}）`));
}
