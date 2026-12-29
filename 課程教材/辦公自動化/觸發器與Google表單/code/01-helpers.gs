/**
 * 「觸發器與表單」 ｜ 共用函式（來自「試算表自動化」、「Gmail、日曆與雲端硬碟」）
 */

// 把範本中的 {{欄位}} 換成資料（「Gmail、日曆與雲端硬碟」）
function fillTemplate(template, data) {
  return template.replace(/{{(.*?)}}/g, function (match, key) {
    const value = data[key.trim()];
    if (value === undefined) return match;
    if (value instanceof Date) return formatDate(value, 'yyyy-MM-dd HH:mm');
    return value;
  });
}

// 日期格式化
function formatDate(date, pattern) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), pattern);
}

// 顯示結果：寫到執行記錄，也在試算表右下角顯示訊息（從選單執行時看不到執行記錄）
function showResult(message) {
  console.log(message);
  SpreadsheetApp.getActiveSpreadsheet().toast(message, '執行結果', 15);
}

// 主辦人信箱（沒設定就用自己的）
function getOrganizerEmail() {
  return REG_CONFIG.organizerEmail || Session.getEffectiveUser().getEmail();
}

// 取得報名資料工作表
function getRegSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REG_CONFIG.sheetName);
  if (!sheet) throw new Error('找不到「' + REG_CONFIG.sheetName + '」工作表，請先執行 createRegistrationForm()');
  return sheet;
}

/**
 * 確保系統欄位（報名編號、狀態、通知時間）存在，回傳 { 欄位名稱: 欄號(從1開始) }
 * 也會回傳表單題目的欄號，例如 { 姓名: 2, Email: 3, ... }
 */
function getColumnMap(sheet) {
  const lastCol = sheet.getLastColumn();
  const header = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  SYSTEM_COLUMNS.forEach(name => {
    if (header.indexOf(name) === -1) {
      header.push(name);
      sheet.getRange(1, header.length).setValue(name).setFontWeight('bold').setBackground('#fce5cd');
    }
  });
  const map = {};
  header.forEach((name, i) => { if (name !== '') map[name] = i + 1; });
  return map;
}

/**
 * 把表單的回應連結到這份試算表，並把新增的回應工作表改名。
 * @param {Form} form 剛建立的表單
 * @param {string} sheetName 回應工作表的新名稱
 * @return {Sheet|null} 回應工作表；找不到時回傳 null
 */
function linkFormToSheet(form, sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const before = ss.getSheets().map(s => s.getSheetId());
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // 找出新增的工作表並改名（新工作表可能要等一下才出現）
  for (let i = 0; i < 10; i++) {
    SpreadsheetApp.flush();
    const sheet = SpreadsheetApp.openById(ss.getId()).getSheets()
      .find(s => before.indexOf(s.getSheetId()) === -1);
    if (sheet) {
      sheet.setName(sheetName);
      return sheet;
    }
    Utilities.sleep(1000);
  }
  console.log('⚠️ 找不到表單回應工作表，請手動把它改名為「' + sheetName + '」');
  return null;
}

// 依標題找欄位，沒有就加在最右邊，回傳欄號（從 1 開始）
function getOrAddColumn(sheet, name) {
  const lastCol = sheet.getLastColumn();
  const header = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const index = header.indexOf(name);
  if (index !== -1) return index + 1;
  sheet.getRange(1, lastCol + 1).setValue(name)
    .setFontWeight('bold').setBackground('#fce5cd');
  return lastCol + 1;
}
