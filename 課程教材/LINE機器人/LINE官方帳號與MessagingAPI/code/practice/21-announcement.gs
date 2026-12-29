/**
 * 「LINE 訂便當」 ｜ 課堂練習 A 參考程式：部門公告一鍵推播
 * 放在 lunch/gas 專案，需要本單元的 01-line.gs 與 06-users.gs。
 *
 * 使用方式：createSampleAnnouncements08 → previewAnnouncement08（不發送）
 *           → 從選單執行 pushAnnouncement08（會真的推播）
 */

// true：只推播給 ADMIN_USER_ID（自己）。確認無誤後才改成 false
const ANNOUNCE_TEST_MODE = true;

// 建立「公告」與 2 筆虛構公告（已存在會清空重建）
function createSampleAnnouncements08() {
  const rows = [
    ['標題', '內容', '狀態', '發送時間', '發送人數'],
    ['會議室維修', '三樓會議室本週五維修，請改借二樓會議室。', '', '', ''],
    ['教育訓練報名', '資訊安全課程開始報名，請洽人資部。', '', '', ''],
  ];
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName('公告');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('公告');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  showLineResult('已建立「公告」，共 2 筆');
}

// 找出第一筆狀態空白的公告，以及這次的收件人
function findAnnouncement08() {
  const sheet = getCourseSpreadsheet().getSheetByName('公告');
  if (!sheet) throw new Error('找不到「公告」，請先執行 createSampleAnnouncements08');
  const values = sheet.getDataRange().getValues();
  const index = values.findIndex((row, i) => i > 0 && row[0] !== '' && row[2] === '');
  if (index === -1) return null;

  let receivers = getSubscribers().map(u => u.userId);
  if (ANNOUNCE_TEST_MODE) {
    const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
    receivers = admin ? [admin] : [];
  }
  return {
    sheet: sheet,
    row: index + 1,
    text: `【公告】${values[index][0]}\n${values[index][1]}`,
    receivers: receivers,
  };
}

// 預覽：只印出內容與人數，不推播也不改狀態
function previewAnnouncement08() {
  const item = findAnnouncement08();
  if (!item) return console.log('沒有待發送的公告');
  console.log(`第 ${item.row} 列，將發送給 ${item.receivers.length} 人\n${item.text}`);
}

// 推播最新公告（從選單執行，會先詢問）
function pushAnnouncement08() {
  const ui = SpreadsheetApp.getUi();
  const item = findAnnouncement08();
  if (!item) return ui.alert('沒有待發送的公告');
  if (item.receivers.length === 0) {
    return ui.alert(ANNOUNCE_TEST_MODE ? '請先設定指令碼屬性 ADMIN_USER_ID' : '目前沒有訂閱者');
  }

  const mode = ANNOUNCE_TEST_MODE ? '【測試模式】' : '';
  const answer = ui.alert(`${mode}將發送給 ${item.receivers.length} 人`, item.text, ui.ButtonSet.OK_CANCEL);
  if (answer !== ui.Button.OK) return;

  // 先標記再發送：即使中途停止，也不會對同一批人重複推播
  item.sheet.getRange(item.row, 3).setValue('發送中');
  SpreadsheetApp.flush();

  let sent = 0;
  item.receivers.forEach(userId => {
    try {
      linePush(userId, textMessage(item.text));
      sent += 1;
    } catch (err) {
      console.error(`推播給 ${userId} 失敗：${err.message}`);
    }
  });
  const status = sent === 0 ? '發送失敗' : ANNOUNCE_TEST_MODE ? '已測試' : '已發送';
  item.sheet.getRange(item.row, 3, 1, 3).setValues([[status, new Date(), sent]]);
  showLineResult(`${mode}${status}，成功 ${sent} 人`);
}
