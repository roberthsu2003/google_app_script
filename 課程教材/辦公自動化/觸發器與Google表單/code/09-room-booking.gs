/**
 * 「觸發器與表單」 ｜ 課堂練習 C 參考程式：會議室借用衝突檢查
 * 需要同一個專案中有 01-helpers.gs 與 06-setup-triggers.gs。
 *
 * 使用方式：
 *   1. 執行 setupBookingForm：建立借用表單與「會議室借用」工作表
 *   2. 執行 testBooking：不填表單，直接測試成功與衝突
 *   3. 執行 setupBookingTrigger，再真的填一次表單
 */

const BOOKING_SHEET = '會議室借用';

// 建立借用表單
function setupBookingForm() {
  const props = PropertiesService.getScriptProperties();
  const formId = props.getProperty('BOOKING_FORM_ID');
  if (formId) {
    showResult('表單已建立過，填寫網址：' + FormApp.openById(formId).getPublishedUrl());
    return;
  }
  if (SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BOOKING_SHEET)) {
    throw new Error('已有「' + BOOKING_SHEET + '」工作表，請先改成別的名稱');
  }

  const form = FormApp.create('會議室借用表');
  form.addTextItem().setTitle('姓名').setRequired(true);
  form.addTextItem().setTitle('Email').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
  form.addMultipleChoiceItem().setTitle('會議室')
    .setChoiceValues(['A', 'B', 'C']).setRequired(true);
  form.addDateItem().setTitle('日期').setRequired(true);
  form.addTimeItem().setTitle('開始時間').setRequired(true);
  form.addTimeItem().setTitle('結束時間').setRequired(true);
  form.addTextItem().setTitle('用途');
  if (typeof form.setPublished === 'function') form.setPublished(true);

  linkFormToSheet(form, BOOKING_SHEET);
  props.setProperty('BOOKING_FORM_ID', form.getId());
  showResult('✅ 借用表單建立完成，填寫網址：' + form.getPublishedUrl());
}

// 表單送出時由觸發器呼叫
function onRoomBooking(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== BOOKING_SHEET) return; // 其他表單的回應不處理

  // 鎖定：兩人同時送出時，一個一個檢查，避免兩筆都成功
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    processBooking(sheet, e.range.getRow());
    SpreadsheetApp.flush(); // 確定資料已寫入，才輪到下一個人
  } finally {
    lock.releaseLock();
  }
}

// 檢查一筆借用，寫入結果並寄信
function processBooking(sheet, row) {
  const resultCol = getOrAddColumn(sheet, '結果');
  const values = sheet.getDataRange().getValues();
  const header = values[0];

  // 把每一列轉成物件，日期和時間統一成文字，方便比較
  const bookings = values.slice(1).map((cells, i) => {
    const data = { 列號: i + 2 };
    header.forEach((title, j) => data[title] = cells[j]);
    data['日期'] = data['日期'] instanceof Date
      ? formatDate(data['日期'], 'yyyy-MM-dd') : String(data['日期']);
    data['開始時間'] = toTimeText(data['開始時間']);
    data['結束時間'] = toTimeText(data['結束時間']);
    return data;
  });
  const current = bookings.find(b => b['列號'] === row);
  if (current['結果']) return; // 已處理過，不重複寄信

  // 時間重疊：我的開始早於對方結束，而且我的結束晚於對方開始
  // 對方 10:00 結束、我 10:00 開始，不算重疊
  const conflict = bookings.find(b =>
    b['列號'] !== row &&
    b['結果'] === '借用成功' &&
    b['會議室'] === current['會議室'] &&
    b['日期'] === current['日期'] &&
    current['開始時間'] < b['結束時間'] &&
    current['結束時間'] > b['開始時間']);

  let result = '借用成功';
  let message = '您的借用已登記完成。';
  if (current['結束時間'] <= current['開始時間']) {
    result = '時間錯誤';
    message = '結束時間必須晚於開始時間，請重新填寫表單。';
  } else if (conflict) {
    result = '時段衝突';
    message = `${conflict['開始時間']}～${conflict['結束時間']} 已由`
      + ` ${conflict['姓名']} 借用，請改借其他會議室或時段。`;
  }

  sheet.getRange(row, resultCol).setValue(result);
  MailApp.sendEmail({
    to: current['Email'],
    subject: `【${result}】會議室 ${current['會議室']}`,
    htmlBody: fillTemplate(
      '<p>{{姓名}} 您好，{{說明}}</p>' +
      '<p>會議室 {{會議室}}｜{{日期}} {{開始時間}}～{{結束時間}}</p>',
      Object.assign({ 說明: message }, current)),
  });
  console.log(`第 ${row} 列：${result}`);
}

// 把時間統一成 09:00 這種格式（儲存格的時間讀進來是日期物件）
function toTimeText(value) {
  if (value instanceof Date) return formatDate(value, 'HH:mm');
  return String(value).padStart(5, '0'); // 9:00 → 09:00
}

// 安裝表單送出觸發器（先移除舊的，重複執行也只有一個）
function setupBookingTrigger() {
  removeTriggersFor(['onRoomBooking']);
  ScriptApp.newTrigger('onRoomBooking')
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onFormSubmit()
    .create();
  listTriggers();
}

// 模擬 4 筆借用。再次測試前，先刪除上次產生的資料列
function testBooking() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BOOKING_SHEET);
  if (!sheet) throw new Error('請先執行 setupBookingForm');
  const [user, domain] = Session.getEffectiveUser().getEmail().split('@');
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 30);

  const cases = [
    ['測試甲', 'A', '09:00', '10:00'], // 第一筆：成功
    ['測試乙', 'A', '09:30', '10:30'], // 和甲重疊：衝突
    ['測試丙', 'A', '10:00', '11:00'], // 接在甲後面：成功
    ['測試丁', 'B', '09:30', '10:30'], // 不同會議室：成功
  ];
  cases.forEach(([name, room, start, end], i) => {
    const answers = {
      姓名: name, Email: `${user}+room${i + 1}@${domain}`, 會議室: room,
      日期: date, 開始時間: start, 結束時間: end, 用途: '測試',
    };
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = header.map((title, j) => j === 0 ? new Date() : (answers[title] || ''));
    sheet.appendRow(row);
    // 組出觸發器會傳入的 e，這個函式只用到 range
    onRoomBooking({ range: sheet.getRange(sheet.getLastRow(), 1) });
  });
}
