/**
 * 單元 04 ｜ 共用函式（來自單元 02、03）
 */

// 把範本中的 {{欄位}} 換成資料（單元 03）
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
