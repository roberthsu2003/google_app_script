/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 課堂練習 C 參考程式：報價單批次產生 PDF
 * 需要同一個專案中有 00-sample-data.gs（writeSheet03）、02-template.gs（fillTemplate）、
 * 05-drive.gs（getOrCreateFolder）與 06-pdf-from-template.gs（escapeRegex）。
 *
 * 使用方式：
 *   1. 執行 setupQuotes（只需一次）：建立範本、輸出資料夾與「報價」工作表
 *   2. 執行 generateQuotes：每筆報價產生一份 PDF，網址寫回「PDF連結」
 */

// 有效天數：報價日期加上這個天數，就是有效期限
const QUOTE_VALID_DAYS = 30;

// 建立範本文件、輸出資料夾與 3 筆範例報價（「報價」已存在會清空重建）
function setupQuotes() {
  const props = PropertiesService.getScriptProperties();
  const folder = getOrCreateFolder('報價單', getOrCreateFolder('郵件日曆練習'));
  props.setProperty('OUTPUT_FOLDER_ID', folder.getId());

  // 已經有範本就沿用，不重複建立
  if (!props.getProperty('TEMPLATE_DOC_ID')) {
    const doc = DocumentApp.create('報價單範本');
    const body = doc.getBody();
    body.appendParagraph('報價單').setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph('客戶名稱：{{客戶名稱}}');
    body.appendParagraph('報價日期：{{報價日期}}');
    body.appendParagraph('品項：{{品項}}');
    body.appendParagraph('金額：NT$ {{金額}}');
    body.appendParagraph('有效期限：{{有效期限}}');
    doc.saveAndClose();
    props.setProperty('TEMPLATE_DOC_ID', doc.getId());
    console.log('範本：' + doc.getUrl());
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  writeSheet03('報價', [
    ['客戶名稱', '報價日期', '品項', '金額', 'PDF連結'],
    ['測試客戶甲', today, '碳粉匣 5 個', 11000, ''],
    ['測試客戶乙', today, '影印紙 10 箱', 6500, ''],
    ['測試客戶丙', today, '無線滑鼠 20 個', 8100, ''],
  ]);
  console.log('輸出資料夾：' + folder.getUrl());
}

// 為「PDF連結」空白的報價產生 PDF
function generateQuotes() {
  const props = PropertiesService.getScriptProperties();
  const templateId = props.getProperty('TEMPLATE_DOC_ID');
  const folderId = props.getProperty('OUTPUT_FOLDER_ID');
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('報價');
  if (!templateId || !folderId || !sheet) {
    throw new Error('缺少範本、資料夾或「報價」，請先執行 setupQuotes');
  }
  const folder = DriveApp.getFolderById(folderId);

  const values = sheet.getDataRange().getValues();
  let count = 0;
  for (let i = 1; i < values.length; i++) {
    const [customer, quoteDate, item, amount, link] = values[i];
    if (customer === '' || link !== '') continue; // 空白列或已產生過：跳過

    // 1. 準備要填進範本的資料
    const validUntil = new Date(quoteDate);
    validUntil.setDate(validUntil.getDate() + QUOTE_VALID_DAYS);
    const data = {
      客戶名稱: customer,
      報價日期: quoteDate,
      品項: item,
      金額: Number(amount).toLocaleString('en-US'),
      有效期限: validUntil,
    };

    // 2. 複製範本，取代佔位符。一定要先存檔，再轉成 PDF
    const copy = DriveApp.getFileById(templateId)
      .makeCopy('暫存_' + customer, folder);
    const doc = DocumentApp.openById(copy.getId());
    const body = doc.getBody();
    Object.keys(data).forEach(key => {
      const mark = '{{' + key + '}}';
      body.replaceText(escapeRegex(mark), String(fillTemplate(mark, data)));
    });
    doc.saveAndClose();

    // 3. 轉成 PDF，再把暫存文件移到垃圾桶
    const dateText = Utilities.formatDate(
      quoteDate, Session.getScriptTimeZone(), 'yyyyMMdd');
    const pdf = folder.createFile(
      copy.getAs(MimeType.PDF).setName(`報價單_${customer}_${dateText}.pdf`));
    copy.setTrashed(true);

    // 4. 每產生一份就寫回網址，中途停止也不會重複產生
    sheet.getRange(i + 1, 5).setValue(pdf.getUrl());
    count += 1;
  }
  console.log(`已產生 ${count} 份報價單`);
}
