/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 延伸實作：用 Google 文件範本產生個人化 PDF，並附加在信中
 *
 * 流程：
 *   Google 文件範本（含 {{姓名}} 等佔位符）
 *     → 複製一份 → 取代文字 → 轉成 PDF 存到雲端硬碟 → 刪除複本
 *     → （選擇性）把 PDF 附加在通知信中
 *
 * 需要同一專案中有：00-sample-data.gs、02-template.gs、03-send-notifications.gs、05-drive.gs
 *
 * 使用方式：
 *   1. 執行 createSampleTemplate()：自動建立一份範本文件（只需執行一次）
 *      也可以自己做一份 Google 文件，把文件 ID 填入指令碼屬性 TEMPLATE_ID
 *   2. 執行 generatePdfs()：為「通知名單」每個人產生 PDF，網址寫入 G 欄
 *   3. 執行 testSendWithPdf()：把第一位的 PDF 附在信中寄給自己
 */

const PDF_FOLDER = '郵件日曆練習/繳費通知單';

// 步驟 1：建立範例範本文件，並把文件 ID 存到指令碼屬性
function createSampleTemplate() {
  const doc = DocumentApp.create('繳費通知單範本');
  const body = doc.getBody();
  body.appendParagraph('繳費通知單').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('姓名：{{姓名}}');
  body.appendParagraph('應繳金額：NT$ {{金額}}');
  body.appendParagraph('繳費期限：{{截止日}}');
  body.appendParagraph('');
  body.appendParagraph('請於期限內至總務處繳費，謝謝。');
  body.appendParagraph('開立日期：{{開立日期}}');
  doc.saveAndClose();

  // 指令碼屬性：存放設定值的地方（「專案設定 → 指令碼屬性」可以看到）
  PropertiesService.getScriptProperties().setProperty('TEMPLATE_ID', doc.getId());
  console.log('範本已建立：' + doc.getUrl());
  console.log('可以打開範本修改排版，但請保留 {{ }} 佔位符');
}

/**
 * 用範本為一筆資料產生 PDF，回傳 PDF 檔案。
 * @param {Object} data 例如 { 姓名: '王小明', 金額: 1200, 截止日: Date }
 * @param {Folder} folder PDF 存放的資料夾
 */
function createPdf(data, folder) {
  const templateId = PropertiesService.getScriptProperties().getProperty('TEMPLATE_ID');
  if (!templateId) throw new Error('找不到 TEMPLATE_ID，請先執行 createSampleTemplate()');

  // 1. 複製範本
  const copy = DriveApp.getFileById(templateId).makeCopy('暫存_' + data['姓名'], folder);

  // 2. 打開複本，把每個 {{欄位}} 換成資料
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  const allData = Object.assign({ 開立日期: new Date() }, data);
  Object.keys(allData).forEach(key => {
    const text = fillTemplate('{{' + key + '}}', allData); // 借用 fillTemplate 處理日期格式
    body.replaceText(escapeRegex('{{' + key + '}}'), String(text));
  });
  doc.saveAndClose(); // 一定要先儲存，轉出的 PDF 才會是取代後的內容

  // 3. 轉成 PDF，存到資料夾
  const pdf = folder.createFile(copy.getAs(MimeType.PDF).setName(`繳費通知單_${data['姓名']}.pdf`));

  // 4. 刪除暫存的文件複本（移到垃圾桶）
  copy.setTrashed(true);
  return pdf;
}

// replaceText 使用「正規表示式」，{ } 等符號要加上跳脫字元
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 步驟 2：為名單中每個人產生 PDF，網址寫入「PDF」欄
function generatePdfs() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOTIFY_CONFIG.sheetName);
  const records = getNotifyRecords();

  // 找到「PDF」欄，沒有就在最右邊新增
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  let pdfCol = header.indexOf('PDF') + 1;
  if (pdfCol === 0) {
    pdfCol = header.length + 1;
    sheet.getRange(1, pdfCol).setValue('PDF').setFontWeight('bold').setBackground('#cfe2f3');
  }

  // 建立資料夾（支援「上層/下層」的寫法）
  let folder = null;
  PDF_FOLDER.split('/').forEach(name => folder = getOrCreateFolder(name, folder));

  records.forEach(r => {
    const pdf = createPdf(r.data, folder);
    sheet.getRange(r.row, pdfCol).setValue(pdf.getUrl());
    console.log('已產生：' + pdf.getName());
  });
  console.log('PDF 資料夾：' + folder.getUrl());
}

// 步驟 3：把第一位的 PDF 附在通知信中，寄給自己測試
function testSendWithPdf() {
  const records = getNotifyRecords();
  const data = records[0].data;
  if (!data['PDF']) throw new Error('請先執行 generatePdfs()');

  const fileId = data['PDF'].match(/[-\w]{25,}/)[0]; // 從網址中取出檔案 ID
  const pdf = DriveApp.getFileById(fileId);

  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: fillTemplate(NOTIFY_CONFIG.subject, data),
    htmlBody: fillTemplate(NOTIFY_CONFIG.htmlTemplate, data) + '<p>📎 附件為您的繳費通知單。</p>',
    name: NOTIFY_CONFIG.senderName,
    attachments: [pdf.getBlob()],
  });
  console.log('已寄出含 PDF 附件的測試信');
}
