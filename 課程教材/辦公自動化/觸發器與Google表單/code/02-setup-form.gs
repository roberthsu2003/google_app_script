/**
 * 「觸發器與表單」 ｜ 步驟 1：用程式建立報名表單，並連結到這份試算表
 *
 * 執行 createRegistrationForm()：
 *   - 建立 Google 表單（姓名、Email、手機、場次、備註）
 *   - 表單回應自動寫入這份試算表，工作表改名為「報名資料」
 *   - 表單 ID 存入指令碼屬性 FORM_ID
 * 執行記錄會顯示「表單填寫網址」，用它來測試報名。
 */

function createRegistrationForm() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    const old = FormApp.openById(props.getProperty('FORM_ID'));
    showResult('表單已經建立過了，填寫網址：' + old.getPublishedUrl());
    return;
  }

  // 同名工作表還在時先停止，避免建立了表單卻無法改名
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(REG_CONFIG.sheetName)) {
    throw new Error('已有「' + REG_CONFIG.sheetName + '」工作表，請先把它改成別的名稱');
  }

  const form = FormApp.create(REG_CONFIG.formTitle);
  form.setDescription(REG_CONFIG.formDescription);
  form.setConfirmationMessage('報名完成！確認信已寄到您的信箱，請查收。');

  // 題目 1：姓名（必填）
  form.addTextItem().setTitle('姓名').setRequired(true);

  // 題目 2：Email（必填，並檢查格式）
  const emailRule = FormApp.createTextValidation()
    .setHelpText('請輸入正確的 Email')
    .requireTextIsEmail()
    .build();
  form.addTextItem().setTitle('Email').setRequired(true).setValidation(emailRule);

  // 題目 3：手機（必填，必須是 09 開頭的 10 碼數字）
  const phoneRule = FormApp.createTextValidation()
    .setHelpText('請輸入 09 開頭的 10 碼手機號碼')
    .requireTextMatchesPattern('09\\d{8}')
    .build();
  form.addTextItem().setTitle('手機').setRequired(true).setValidation(phoneRule);

  // 題目 4：場次（單選，選項來自設定區）
  form.addMultipleChoiceItem()
    .setTitle('場次')
    .setChoiceValues(Object.keys(REG_CONFIG.sessions))
    .setRequired(true);

  // 題目 5：備註（選填，段落）
  form.addParagraphTextItem().setTitle('備註');

  // 部分帳號建立的表單預設為「未發布」，有提供這個方法就把它發布
  if (typeof form.setPublished === 'function') form.setPublished(true);

  // 連結到試算表：Google 會自動新增一張回應工作表，再改名為「報名資料」
  const responseSheet = linkFormToSheet(form, REG_CONFIG.sheetName);
  if (responseSheet) getColumnMap(responseSheet); // 先建立系統欄位

  props.setProperty('FORM_ID', form.getId());
  console.log('編輯網址：' + form.getEditUrl());
  showResult('✅ 表單建立完成，填寫網址：' + form.getPublishedUrl());
}

// 用 FormApp 讀取表單回應（另一種讀取方式，不透過試算表）
function demoReadResponses() {
  const form = FormApp.openById(PropertiesService.getScriptProperties().getProperty('FORM_ID'));
  const responses = form.getResponses();
  console.log(`共 ${responses.length} 筆回應`);
  responses.forEach(r => {
    const answers = r.getItemResponses().map(ir => `${ir.getItem().getTitle()}=${ir.getResponse()}`);
    console.log(formatDate(r.getTimestamp(), 'MM/dd HH:mm') + '  ' + answers.join(', '));
  });
}

// 顯示表單網址
function showFormUrl() {
  const id = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (!id) return showResult('尚未建立表單');
  showResult('填寫網址：' + FormApp.openById(id).getPublishedUrl());
}
