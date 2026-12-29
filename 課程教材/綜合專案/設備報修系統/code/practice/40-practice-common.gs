/**
 * 「設備報修系統」 ｜ 課堂練習共用函式
 * 放在 repair/gas 專案。三題都會用到，先上傳這個檔案。
 */

// 在「報修」最右邊加上需要的欄位，已經有就不重複加
function ensureTicketColumns10x(names) {
  const sheet = getCourseSpreadsheet().getSheetByName(TICKET_SHEET);
  const header = sheet.getDataRange().getDisplayValues()[0];
  names.filter(name => !header.includes(name)).forEach(name => {
    const col = header.push(name);
    sheet.getRange(1, col, sheet.getMaxRows(), 1).setNumberFormat('@');
    sheet.getRange(1, col).setValue(name).setFontWeight('bold');
  });
}

// 把 < > & " 換成網頁的安全寫法，避免同事輸入的內容被當成 HTML
function escapeHtml10x(text) {
  return String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 把二維陣列變成信件和 PDF 用的表格
function htmlTable10x(rows) {
  const tr = cells => `<tr>${cells.map(c => `<td>${escapeHtml10x(c)}</td>`).join('')}</tr>`;
  return `<table border="1" cellpadding="6" style="border-collapse:collapse">${rows.map(tr).join('')}</table>`;
}

// 移除指定函式的觸發器，回傳移除的數量
function removeTriggers10x(names) {
  const targets = ScriptApp.getProjectTriggers().filter(t => names.includes(t.getHandlerFunction()));
  targets.forEach(t => ScriptApp.deleteTrigger(t));
  return targets.length;
}
