/**
 * 「試算表自動化」 ｜ 範例 2：把資料列轉成物件，讓程式更好讀
 *
 * 比較兩種寫法：
 *   陣列寫法：row[4] >= 90          ← 要記得第 4 欄是 12 月
 *   物件寫法：s['12月'] >= 90        ← 一看就懂
 *
 * getRecords() 是本課程會一直重複使用的共用函式。
 */

/**
 * 讀取工作表，回傳物件陣列。第 1 列標題會成為物件的欄位名稱。
 * @param {string} sheetName 工作表名稱
 * @return {Object[]} 例如 [{員編: 1, 姓名: '林志明', '10月': 85, ...}, ...]
 */
function getRecords(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('找不到工作表：' + sheetName);
  }
  const values = sheet.getDataRange().getValues();
  const header = values[0];          // 第一列：標題
  const rows = values.slice(1);      // 其餘：資料

  return rows
    .filter(function (row) { return row.join('') !== ''; }) // 略過整列空白
    .map(function (row) {
      const record = {};
      header.forEach(function (title, i) {
        record[title] = row[i];        // 標題當欄位名稱
      });
      return record;
    });
}

// 2-1：看看轉換後的樣子
function demoRecords() {
  const reps = getRecords('業績');
  console.log(reps[0]); // { 員編: 1, 姓名: '林志明', '10月': 85, '11月': 92, '12月': 78 }
  console.log(reps[0]['姓名'] + ' 的 11 月業績是 ' + reps[0]['11月'] + ' 萬');
}

// 2-2：filter 篩選 —— 12 月業績 90 萬以上的業務
function demoFilter() {
  const reps = getRecords('業績');
  const top = reps.filter(function (s) {
    return s['12月'] >= 90;
  });
  top.forEach(function (s) {
    console.log(s['姓名'] + '：' + s['12月'] + ' 萬');
  });
  // 王美玲：91 萬、蔡雅婷：96 萬
}

// 2-3：map 轉換 —— 只取出姓名
function demoMap() {
  const names = getRecords('業績').map(function (s) {
    return s['姓名'];
  });
  console.log(names.join('、'));
}

// 2-4：sort 排序 —— 依 10 月業績由高到低（箭頭函式寫法，與上面的 function 寫法意思相同）
function demoSort() {
  const sorted = getRecords('業績').sort((a, b) => b['10月'] - a['10月']);
  sorted.slice(0, 3).forEach((s, i) => {
    console.log(`第 ${i + 1} 名：${s['姓名']} ${s['10月']} 萬`);
  });
  // 第 1 名：王美玲 95、第 2 名：蔡雅婷 91、第 3 名：吳怡君 88
}

// 2-5：reduce 加總 —— 計算 11 月全體平均業績
function demoReduce() {
  const reps = getRecords('業績');
  const sum = reps.reduce((total, s) => total + s['11月'], 0);
  console.log('11 月平均業績：' + (sum / reps.length).toFixed(1) + ' 萬'); // 73.2
}
