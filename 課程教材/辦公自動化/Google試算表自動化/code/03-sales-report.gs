/**
 * 「試算表自動化」 ｜ 實作：業績自動整理與統計
 *
 * 情境：每季結束，主管要看每位業務的業績、評等，以及哪些人需要關懷輔導。
 *
 * 功能：
 *   1. 在「業績」工作表計算每人的季合計、月平均、評等（F、G、H 欄）
 *   2. 月平均未達目標的整列標示淡紅色
 *   3. 建立「統計」工作表：各月平均、最高、最低、達標人數，以及各評等人數
 *   4. 建立「需關懷名單」工作表：月平均未達目標的業務，依月平均由低到高排序
 *   5. 試算表開啟時出現「自動化工具」選單
 *
 * 業績單位：萬元。
 * 使用方式：先執行 createSampleData()，再執行 generateReport()；
 *          或重新整理試算表，從選單「自動化工具」操作。
 */

// ===== 設定區：依照你的試算表修改 =====
const REPORT_CONFIG = {
  sourceSheet: '業績',               // 原始資料工作表
  months: ['10月', '11月', '12月'],   // 要計算的月份（必須和標題文字一致）
  target: 60,                         // 每月業績目標（萬元）
  missColor: '#f4cccc',               // 未達標列的底色
};

// 試算表開啟時自動執行（簡單觸發器），建立自訂選單
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('自動化工具')
    .addItem('建立範例資料', 'createSampleData')
    .addItem('產生業績報表', 'generateReport')
    .addSeparator()
    .addItem('清除報表結果', 'clearReport')
    .addToUi();
}

// 主程式：產生業績報表
function generateReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(REPORT_CONFIG.sourceSheet);
  if (!sheet) {
    throw new Error('找不到工作表「' + REPORT_CONFIG.sourceSheet + '」，請先執行 createSampleData');
  }

  // ---- 1. 讀取資料（一次讀完）----
  const values = sheet.getDataRange().getValues();
  const header = values[0];
  const rows = values.slice(1).filter(row => row[1] !== ''); // 略過沒有姓名的列

  // 找出每個月份在第幾欄（不寫死欄位位置，欄位順序變了也能用）
  const monthCols = REPORT_CONFIG.months.map(month => {
    const col = header.indexOf(month);
    if (col === -1) throw new Error('找不到月份欄位：' + month);
    return col;
  });
  const nameCol = header.indexOf('姓名');
  const baseCols = REPORT_CONFIG.months.length + 2; // 原始資料欄數（員編、姓名 + 各月）

  // ---- 2. 計算每個人的季合計、月平均、評等 ----
  const results = rows.map(row => {
    const total = monthCols.reduce((sum, col) => sum + Number(row[col]), 0);
    const avg = Math.round(total / monthCols.length * 10) / 10; // 四捨五入到小數 1 位
    return [total, avg, getRating(avg)];
  });

  // ---- 3. 寫回原始工作表（一次寫入）----
  const outCol = baseCols + 1; // 寫在原始資料的右邊
  sheet.getRange(1, outCol, 1, 3).setValues([['季合計', '月平均', '評等']])
    .setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(2, outCol, results.length, 3).setValues(results);

  // ---- 4. 未達標整列標示底色（一次設定）----
  const totalCols = baseCols + 3;
  const backgrounds = results.map(r => {
    const color = r[1] < REPORT_CONFIG.target ? REPORT_CONFIG.missColor : '#ffffff';
    return new Array(totalCols).fill(color);
  });
  sheet.getRange(2, 1, rows.length, totalCols).setBackgrounds(backgrounds);

  // ---- 5. 統計工作表 ----
  const statSheet = getOrCreateSheet('統計');
  const statRows = [['月份', '平均', '最高', '最低', '達標人數']];
  monthCols.forEach((col, i) => {
    const amounts = rows.map(row => Number(row[col]));
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    statRows.push([
      REPORT_CONFIG.months[i],
      Math.round(avg * 10) / 10,
      Math.max(...amounts),
      Math.min(...amounts),
      amounts.filter(s => s >= REPORT_CONFIG.target).length,
    ]);
  });
  statSheet.getRange(1, 1, statRows.length, 5).setValues(statRows);

  // 各評等人數
  const ratingRows = [['評等', '人數']];
  ['A', 'B', 'C', 'D', 'F'].forEach(g => {
    ratingRows.push([g, results.filter(r => r[2] === g).length]);
  });
  const ratingStart = statRows.length + 2; // 空一列
  statSheet.getRange(ratingStart, 1, ratingRows.length, 2).setValues(ratingRows);

  statSheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#d9ead3');
  statSheet.getRange(ratingStart, 1, 1, 2).setFontWeight('bold').setBackground('#d9ead3');

  // ---- 6. 需關懷名單（月平均由低到高）----
  const missList = rows
    .map((row, i) => [row[0], row[nameCol], results[i][1]])
    .filter(r => r[2] < REPORT_CONFIG.target)
    .sort((a, b) => a[2] - b[2]);

  const missSheet = getOrCreateSheet('需關懷名單');
  missSheet.getRange(1, 1, 1, 3).setValues([['員編', '姓名', '月平均']])
    .setFontWeight('bold').setBackground('#f4cccc');
  if (missList.length > 0) {
    missSheet.getRange(2, 1, missList.length, 3).setValues(missList);
  }

  console.log(`報表完成：共 ${rows.length} 人，需關懷 ${missList.length} 人`);
}

// 月平均業績（萬元）→ 評等
function getRating(avg) {
  if (avg >= 90) return 'A';
  if (avg >= 80) return 'B';
  if (avg >= 70) return 'C';
  if (avg >= 60) return 'D';
  return 'F';
}

// 共用：取得工作表，不存在就建立，存在就清空
function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name);
  if (sheet) {
    sheet.clear();
    return sheet;
  }
  return ss.insertSheet(name);
}

// 清除報表結果：刪除計算欄位、底色與報表工作表
function clearReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(REPORT_CONFIG.sourceSheet);
  if (sheet) {
    const outCol = REPORT_CONFIG.months.length + 3;
    const lastRow = Math.max(sheet.getLastRow(), 1);
    sheet.getRange(1, outCol, lastRow, 3).clear();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, outCol - 1).setBackground(null);
    }
  }
  ['統計', '需關懷名單'].forEach(name => {
    const s = ss.getSheetByName(name);
    if (s) ss.deleteSheet(s);
  });
  console.log('已清除報表結果');
}
