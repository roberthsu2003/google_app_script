/**
 * 單元 02 ｜ 範例 2：把資料列轉成物件，讓程式更好讀
 *
 * 比較兩種寫法：
 *   陣列寫法：row[4] >= 90         ← 要記得第 4 欄是數學
 *   物件寫法：s['數學'] >= 90       ← 一看就懂
 *
 * getRecords() 是本課程會一直重複使用的共用函式。
 */

/**
 * 讀取工作表，回傳物件陣列。第 1 列標題會成為物件的欄位名稱。
 * @param {string} sheetName 工作表名稱
 * @return {Object[]} 例如 [{座號: 1, 姓名: '小明', 國文: 85, ...}, ...]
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
  const students = getRecords('成績');
  console.log(students[0]); // { 座號: 1, 姓名: '小明', 國文: 85, 英文: 92, 數學: 78 }
  console.log(students[0]['姓名'] + ' 的英文是 ' + students[0]['英文']);
}

// 2-2：filter 篩選 —— 數學 90 分以上的學生
function demoFilter() {
  const students = getRecords('成績');
  const top = students.filter(function (s) {
    return s['數學'] >= 90;
  });
  top.forEach(function (s) {
    console.log(s['姓名'] + '：' + s['數學']);
  });
  // 小美：91、雅婷：96
}

// 2-3：map 轉換 —— 只取出姓名
function demoMap() {
  const names = getRecords('成績').map(function (s) {
    return s['姓名'];
  });
  console.log(names.join('、'));
}

// 2-4：sort 排序 —— 依國文由高到低（箭頭函式寫法，與上面的 function 寫法意思相同）
function demoSort() {
  const sorted = getRecords('成績').sort((a, b) => b['國文'] - a['國文']);
  sorted.slice(0, 3).forEach((s, i) => {
    console.log(`第 ${i + 1} 名：${s['姓名']} ${s['國文']} 分`);
  });
  // 第 1 名：小美 95、第 2 名：雅婷 91、第 3 名：怡君 88
}

// 2-5：reduce 加總 —— 計算英文平均
function demoReduce() {
  const students = getRecords('成績');
  const sum = students.reduce((total, s) => total + s['英文'], 0);
  console.log('英文平均：' + (sum / students.length).toFixed(1)); // 73.2
}
