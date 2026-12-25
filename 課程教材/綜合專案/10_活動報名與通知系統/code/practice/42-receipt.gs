/**
 * 單元 10 ｜ 課堂練習 B 參考程式：繳費確認後自動寄收據
 * 放在 event-system 專案。
 *
 * 使用方式：setupReceipt10x（新增欄位、建立收據範本）→ testPayment10x
 *   → setupPaymentTrigger10x，之後在「報名」把繳費狀態改成「已繳費」就會寄出
 *
 * 這是上課用的虛構收據，不是正式憑證或統一發票。
 */

const RECEIPT_TEST_MODE = true;  // true：收據只寄給自己
const PAYMENT_FIELDS = ['金額', '繳費狀態', '收據寄出時間'];

// 取得「報名」工作表某個標題的欄號（從 1 開始），找不到時回傳 0
function paymentColumn10x(name) {
  const sheet = getRegSheet();
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].indexOf(name) + 1;
}

// 新增 3 個欄位，並建立收據的 Google 文件範本（重複執行不會重複建立）
function setupReceipt10x() {
  const sheet = getRegSheet();
  PAYMENT_FIELDS.forEach(name => {
    if (paymentColumn10x(name) === 0) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(name).setFontWeight('bold');
    }
  });
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(['未繳費', '已繳費'], true).build();
  sheet.getRange(2, paymentColumn10x('繳費狀態'), 200, 1).setDataValidation(rule);

  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('RECEIPT_TEMPLATE_ID')) {
    const doc = DocumentApp.create('單元10_收據範本');
    const body = doc.getBody();
    ['收據（上課練習用）', '收據編號：{{收據編號}}', '姓名：{{姓名}}', '活動：{{活動名稱}}', '金額：{{金額}} 元', '日期：{{日期}}']
      .forEach(line => body.appendParagraph(line));
    doc.saveAndClose();
    props.setProperty('RECEIPT_TEMPLATE_ID', doc.getId());
  }
  showLineResult('「報名」已新增繳費欄位，收據範本已建立在雲端硬碟');
}

/**
 * 可安裝的「編輯時」觸發器。
 * 簡單觸發器 onEdit 不能寄信，也不能讀取其他 Google 文件，所以這裡要用可安裝的觸發器。
 */
function onPaymentEdit10x(e) {
  const range = e.range;
  if (range.getSheet().getName() !== REG_SHEET) return;
  const col = paymentColumn10x('繳費狀態');
  // 一次貼上多格時，範圍可能橫跨很多欄，所以檢查範圍有沒有包含「繳費狀態」
  if (col === 0 || col < range.getColumn() || col >= range.getColumn() + range.getNumColumns()) return;

  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    for (let row = Math.max(2, range.getRow()); row < range.getRow() + range.getNumRows(); row++) {
      sendReceipt10x(row);
    }
  } finally {
    lock.releaseLock();
  }
}

// 檢查這一列是否該寄收據，回傳處理結果
function sendReceipt10x(row) {
  const sheet = getRegSheet();
  const reg = readRegistrations().find(r => r._row === row);
  const get = name => sheet.getRange(row, paymentColumn10x(name)).getValue();
  let result;
  if (!reg || get('繳費狀態') !== '已繳費') result = '不是已繳費，略過';
  else if (get('收據寄出時間')) result = '收據已寄過，略過';
  else if (reg['狀態'] !== '已報名') result = '這筆報名已取消，不寄收據';
  else if (!(Number(get('金額')) > 0)) result = '金額空白或不正確，不寄收據';
  else {
    const pdf = buildReceipt10x({
      收據編號: 'RC-' + reg['報名編號'], 姓名: reg['姓名'], 活動名稱: reg['活動名稱'],
      金額: Number(get('金額')), 日期: daysFromToday(0),
    });
    MailApp.sendEmail({
      to: RECEIPT_TEST_MODE ? Session.getEffectiveUser().getEmail() : reg['Email'],
      subject: (RECEIPT_TEST_MODE ? '【測試】' : '') + `【收據】${reg['活動名稱']}`,
      body: `${reg['姓名']} 您好：\n\n已收到您的款項，收據如附件。`,
      attachments: [pdf],
    });
    sheet.getRange(row, paymentColumn10x('收據寄出時間')).setValue(new Date());
    result = '收據已寄出';
  }
  showLineResult(`第 ${row} 列：${result}`);
  return result;
}

// 複製範本、填入資料、轉成 PDF，最後把複本移到垃圾桶
function buildReceipt10x(data) {
  const id = PropertiesService.getScriptProperties().getProperty('RECEIPT_TEMPLATE_ID');
  if (!id) throw new Error('請先執行 setupReceipt10x');
  const copy = DriveApp.getFileById(id).makeCopy(data.收據編號);
  try {
    const doc = DocumentApp.openById(copy.getId());
    Object.keys(data).forEach(key => doc.getBody().replaceText(`{{${key}}}`, String(data[key])));
    doc.saveAndClose();
    return copy.getAs('application/pdf').setName(data.收據編號 + '.pdf');
  } finally {
    copy.setTrashed(true);
  }
}

// 安裝可安裝的編輯觸發器，先移除舊的
function setupPaymentTrigger10x() {
  removePaymentTrigger10x();
  ScriptApp.newTrigger('onPaymentEdit10x').forSpreadsheet(getCourseSpreadsheet()).onEdit().create();
  showLineResult('已安裝：修改「繳費狀態」時檢查是否寄收據');
}

function removePaymentTrigger10x() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'onPaymentEdit10x')
    .forEach(t => ScriptApp.deleteTrigger(t));
}

// 用最後一筆「已報名」測試。程式寫入儲存格不會啟動觸發器，所以用模擬的 e 物件呼叫
function testPayment10x() {
  const reg = readRegistrations().filter(r => r['狀態'] === '已報名').pop();
  if (!reg) throw new Error('請先完成一筆報名');
  if (paymentColumn10x('繳費狀態') === 0) throw new Error('請先執行 setupReceipt10x');
  const sheet = getRegSheet();
  const cell = name => sheet.getRange(reg._row, paymentColumn10x(name));
  const edit = name => onPaymentEdit10x({ range: cell(name) });

  cell('收據寄出時間').clearContent();
  cell('金額').setValue('');
  cell('繳費狀態').setValue('已繳費');
  console.log('① 沒有金額');
  edit('繳費狀態');
  cell('金額').setValue(500);
  console.log('② 修改其他欄位（金額），不應有任何動作');
  edit('金額');
  console.log('③ 改成已繳費');
  edit('繳費狀態');
  console.log('④ 再改一次');
  edit('繳費狀態');
}
