/**
 * 「觸發器與表單」 ｜ 課堂練習 A 參考程式：請假申請自動通知
 * 需要同一個專案中有 01-helpers.gs 與 06-setup-triggers.gs。
 *
 * 使用方式：
 *   1. 執行 setupLeaveForm：建立請假表單、「請假申請」與「主管名單」
 *   2. 執行 testLeaveSubmit：不填表單，直接測試寄信與寫入
 *   3. 執行 setupLeaveTrigger，再真的填一次表單
 */

const LEAVE_SHEET = '請假申請';

// 建立請假表單與主管名單（主管信箱都是你自己的加號別名）
function setupLeaveForm() {
  const props = PropertiesService.getScriptProperties();
  const formId = props.getProperty('LEAVE_FORM_ID');
  if (formId) {
    showResult('表單已建立過，填寫網址：' + FormApp.openById(formId).getPublishedUrl());
    return;
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(LEAVE_SHEET) || ss.getSheetByName('主管名單')) {
    throw new Error('已有「請假申請」或「主管名單」工作表，請先改成別的名稱');
  }

  const form = FormApp.create('請假申請表');
  form.addTextItem().setTitle('姓名').setRequired(true);
  form.addTextItem().setTitle('Email').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
  form.addMultipleChoiceItem().setTitle('部門')
    .setChoiceValues(['業務部', '行政部', '資訊部']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('假別')
    .setChoiceValues(['特休', '事假', '病假']).setRequired(true);
  form.addDateItem().setTitle('開始日期').setRequired(true);
  form.addDateItem().setTitle('結束日期').setRequired(true);
  form.addParagraphTextItem().setTitle('事由');
  if (typeof form.setPublished === 'function') form.setPublished(true);

  linkFormToSheet(form, LEAVE_SHEET);
  props.setProperty('LEAVE_FORM_ID', form.getId());

  // 故意不放「資訊部」，用來測試查不到主管的情況
  const [user, domain] = Session.getEffectiveUser().getEmail().split('@');
  ss.insertSheet('主管名單').getRange(1, 1, 3, 2).setValues([
    ['部門', '主管Email'],
    ['業務部', `${user}+boss1@${domain}`],
    ['行政部', `${user}+boss2@${domain}`],
  ]);
  showResult('✅ 請假表單建立完成，填寫網址：' + form.getPublishedUrl());
}

/**
 * 表單送出時由觸發器呼叫。
 * e.namedValues：依題目名稱取值，例如 e.namedValues['姓名'][0]
 * e.values：依欄位順序取值，題目順序一改就會取錯，所以這裡不用
 */
function onLeaveSubmit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== LEAVE_SHEET) return; // 其他表單的回應不處理

  // 1. 把 { 姓名: ['王小明'] } 變成 { 姓名: '王小明' }
  const data = {};
  Object.keys(e.namedValues).forEach(key => data[key] = e.namedValues[key][0]);

  // 2. 先標示待審核，寄信失敗時也看得到這筆申請
  const statusCol = getOrAddColumn(sheet, '審核狀態');
  sheet.getRange(e.range.getRow(), statusCol).setValue('待審核');

  // 3. 通知主管，再回覆申請人
  const detail = fillTemplate(`
    <ul>
      <li>姓名：{{姓名}}（{{部門}}）</li>
      <li>假別：{{假別}}</li>
      <li>日期：{{開始日期}} ～ {{結束日期}}</li>
      <li>事由：{{事由}}</li>
    </ul>`, data);
  MailApp.sendEmail({
    to: findManagerEmail(data['部門']),
    subject: `【請假待審核】${data['部門']} ${data['姓名']}`,
    htmlBody: '<p>有一筆請假申請等待審核：</p>' + detail,
  });
  MailApp.sendEmail({
    to: data['Email'],
    subject: '【已收到】您的請假申請',
    htmlBody: '<p>已收到您的申請，主管審核後會另行通知。</p>' + detail,
  });
  console.log(`${data['姓名']} 的申請已通知主管`);
}

// 依部門查主管信箱，查不到就寄給自己
function findManagerEmail(department) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('主管名單');
  const rows = sheet ? sheet.getDataRange().getValues().slice(1) : [];
  const found = rows.find(row => row[0] === department);
  if (found && found[1] !== '') return found[1];
  console.log(`查不到「${department}」的主管，改寄給自己`);
  return Session.getEffectiveUser().getEmail();
}

// 安裝表單送出觸發器（先移除舊的，重複執行也只有一個）
function setupLeaveTrigger() {
  removeTriggersFor(['onLeaveSubmit']);
  ScriptApp.newTrigger('onLeaveSubmit')
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onFormSubmit()
    .create();
  listTriggers();
}

// 模擬兩筆申請：業務部有主管，資訊部查不到主管
function testLeaveSubmit() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LEAVE_SHEET);
  if (!sheet) throw new Error('請先執行 setupLeaveForm');
  const [user, domain] = Session.getEffectiveUser().getEmail().split('@');
  const day = days => formatDate(
    new Date(Date.now() + days * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');

  ['業務部', '資訊部'].forEach((department, i) => {
    const answers = {
      姓名: ['測試甲', '測試乙'][i],
      Email: `${user}+leave${i + 1}@${domain}`,
      部門: department,
      假別: '特休',
      開始日期: day(7),
      結束日期: day(8),
      事由: '測試資料',
    };
    // 依標題順序組成一列，寫到工作表最下方
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = header.map((title, j) => j === 0 ? new Date() : (answers[title] || ''));
    sheet.appendRow(row);

    // 組出和觸發器相同格式的 e
    const namedValues = {};
    Object.keys(answers).forEach(key => namedValues[key] = [answers[key]]);
    onLeaveSubmit({ range: sheet.getRange(sheet.getLastRow(), 1), namedValues: namedValues });
  });
}
