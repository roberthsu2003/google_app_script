/**
 * 「LINE 智慧客服」 ｜ 課堂練習共用工具：三題都要先複製這個檔案
 *
 *   createKb09(sheetName, rows)            建立練習用的知識庫（類別、問題、答案）
 *   getKbText09(sheetName)                 把知識庫整理成文字
 *   runChatTests09(sheetName, ask, cases)  逐題測試，結果寫到工作表
 *
 * 練習用自己的工作表，不會改到原本的「知識庫」。
 */

// 建立工作表（已存在會清空重建）
function writeSheet09(sheetName, values) {
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(sheetName);
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  sheet.getRange(1, 1, 1, values[0].length).setFontWeight('bold').setBackground('#fff2cc');
  sheet.setFrozenRows(1);
  return sheet;
}

function createKb09(sheetName, rows) {
  writeSheet09(sheetName, [['類別', '問題', '答案']].concat(rows));
  showLineResult(`已建立「${sheetName}」，共 ${rows.length} 則問答`);
}

function getKbText09(sheetName) {
  const sheet = getCourseSpreadsheet().getSheetByName(sheetName);
  if (!sheet) throw new Error(`找不到「${sheetName}」，請先執行這一題的建立範例函式`);
  return sheet.getDataRange().getValues().slice(1)
    .filter(r => r[1] && r[2])
    .map(r => `Q：${r[1]}\nA：${r[2]}`)
    .join('\n');
}

/**
 * 逐題詢問 AI，每題都立即寫入結果，中途停止也看得到已完成的部分。
 * @param {string} sheetName 測試結果的工作表名稱
 * @param {Function} ask 問 AI 的函式，參數是 (userId, question)
 * @param {Array} cases 每題是 [類型, 問題, 是否應轉真人, 回答應包含的文字]
 */
function runChatTests09(sheetName, ask, cases) {
  const header = ['類型', '問題', 'AI回答', '需要真人', '情緒', '初步判斷', '人工核對'];
  const sheet = writeSheet09(sheetName, [header]);
  let pass = 0;
  cases.forEach(([type, question, needHuman, keyword], i) => {
    let row;
    try {
      const r = ask('U_PRACTICE09', question);    // 練習帳號沒有對話記憶，每題互不影響
      const ok = r.需要真人 === needHuman && (!keyword || r.回答.includes(keyword));
      if (ok) pass++;
      row = [type, question, r.回答, r.需要真人 ? '是' : '否', r.情緒 || '', ok ? '符合' : '請檢查', ''];
    } catch (err) {
      row = [type, question, '（錯誤）' + err.message, '', '', '請檢查', ''];
    }
    sheet.getRange(i + 2, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
  });
  showLineResult(`測試完成：${cases.length} 題中有 ${pass} 題初步符合，請到「${sheetName}」逐題核對`);
}
