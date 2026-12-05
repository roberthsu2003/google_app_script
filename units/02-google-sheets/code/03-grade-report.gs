/**
 * 單元 02 ｜ 實作：成績自動整理與統計
 *
 * 功能：
 *   1. 在「成績」工作表計算每人的總分、平均、等第（F、G、H 欄）
 *   2. 平均不及格的整列標示淡紅色
 *   3. 建立「統計」工作表：各科平均、最高、最低、及格人數，以及等第人數
 *   4. 建立「需輔導名單」工作表：平均低於 60 的學生，依平均由低到高排序
 *   5. 試算表開啟時出現「自動化工具」選單
 *
 * 使用方式：先執行 createSampleData()，再執行 generateReport()；
 *          或重新整理試算表，從選單「自動化工具」操作。
 */

// ===== 設定區：依照你的試算表修改 =====
const REPORT_CONFIG = {
  sourceSheet: '成績',              // 原始資料工作表
  subjects: ['國文', '英文', '數學'], // 要計算的科目（必須和標題文字一致）
  passScore: 60,                     // 及格分數
  failColor: '#f4cccc',              // 不及格列的底色
};

// 試算表開啟時自動執行（簡單觸發器），建立自訂選單
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('自動化工具')
    .addItem('建立範例資料', 'createSampleData')
    .addItem('產生成績報表', 'generateReport')
    .addSeparator()
    .addItem('清除報表結果', 'clearReport')
    .addToUi();
}

// 主程式：產生成績報表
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

  // 找出每個科目在第幾欄（不寫死欄位位置，欄位順序變了也能用）
  const subjectCols = REPORT_CONFIG.subjects.map(subject => {
    const col = header.indexOf(subject);
    if (col === -1) throw new Error('找不到科目欄位：' + subject);
    return col;
  });
  const nameCol = header.indexOf('姓名');
  const baseCols = REPORT_CONFIG.subjects.length + 2; // 原始資料欄數（座號、姓名 + 各科）

  // ---- 2. 計算每個人的總分、平均、等第 ----
  const results = rows.map(row => {
    const total = subjectCols.reduce((sum, col) => sum + Number(row[col]), 0);
    const avg = Math.round(total / subjectCols.length * 10) / 10; // 四捨五入到小數 1 位
    return [total, avg, getGrade(avg)];
  });

  // ---- 3. 寫回原始工作表（一次寫入）----
  const outCol = baseCols + 1; // 寫在原始資料的右邊
  sheet.getRange(1, outCol, 1, 3).setValues([['總分', '平均', '等第']])
    .setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange(2, outCol, results.length, 3).setValues(results);

  // ---- 4. 不及格整列標示底色（一次設定）----
  const totalCols = baseCols + 3;
  const backgrounds = results.map(r => {
    const color = r[1] < REPORT_CONFIG.passScore ? REPORT_CONFIG.failColor : '#ffffff';
    return new Array(totalCols).fill(color);
  });
  sheet.getRange(2, 1, rows.length, totalCols).setBackgrounds(backgrounds);

  // ---- 5. 統計工作表 ----
  const statSheet = getOrCreateSheet('統計');
  const statRows = [['科目', '平均', '最高', '最低', '及格人數']];
  subjectCols.forEach((col, i) => {
    const scores = rows.map(row => Number(row[col]));
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    statRows.push([
      REPORT_CONFIG.subjects[i],
      Math.round(avg * 10) / 10,
      Math.max(...scores),
      Math.min(...scores),
      scores.filter(s => s >= REPORT_CONFIG.passScore).length,
    ]);
  });
  statSheet.getRange(1, 1, statRows.length, 5).setValues(statRows);

  // 等第人數
  const gradeRows = [['等第', '人數']];
  ['A', 'B', 'C', 'D', 'F'].forEach(g => {
    gradeRows.push([g, results.filter(r => r[2] === g).length]);
  });
  const gradeStart = statRows.length + 2; // 空一列
  statSheet.getRange(gradeStart, 1, gradeRows.length, 2).setValues(gradeRows);

  statSheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#d9ead3');
  statSheet.getRange(gradeStart, 1, 1, 2).setFontWeight('bold').setBackground('#d9ead3');

  // ---- 6. 需輔導名單（平均由低到高）----
  const failList = rows
    .map((row, i) => [row[0], row[nameCol], results[i][1]])
    .filter(r => r[2] < REPORT_CONFIG.passScore)
    .sort((a, b) => a[2] - b[2]);

  const failSheet = getOrCreateSheet('需輔導名單');
  failSheet.getRange(1, 1, 1, 3).setValues([['座號', '姓名', '平均']])
    .setFontWeight('bold').setBackground('#f4cccc');
  if (failList.length > 0) {
    failSheet.getRange(2, 1, failList.length, 3).setValues(failList);
  }

  console.log(`報表完成：共 ${rows.length} 人，需輔導 ${failList.length} 人`);
}

// 平均分數 → 等第
function getGrade(avg) {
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
    const outCol = REPORT_CONFIG.subjects.length + 3;
    const lastRow = Math.max(sheet.getLastRow(), 1);
    sheet.getRange(1, outCol, lastRow, 3).clear();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, outCol - 1).setBackground(null);
    }
  }
  ['統計', '需輔導名單'].forEach(name => {
    const s = ss.getSheetByName(name);
    if (s) ss.deleteSheet(s);
  });
  console.log('已清除報表結果');
}
