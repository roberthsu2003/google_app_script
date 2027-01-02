/**
 * 「Apps Script 入門」 ｜ 範例 2：JavaScript 觀念導覽
 * 用途：每個函式示範一個觀念。請「先預測」執行記錄會印出什麼，再按執行驗證。
 * 這些函式只會印出執行記錄，不會修改試算表，可以放心執行。
 */

// 觀念 1：變數 —— 幫資料取名字的盒子
function demoVariables() {
  const schoolName = '快樂國中'; // const：之後不會再改的值
  let studentCount = 30;          // let：之後可能會改的值

  console.log(schoolName + ' 有 ' + studentCount + ' 位學生');

  studentCount = studentCount + 2; // 轉來兩位新同學
  console.log('現在有 ' + studentCount + ' 位學生');
}

// 觀念 2：資料型別 —— 文字、數字、真假值
function demoTypes() {
  const name = '小明';      // 文字（字串）：用引號包起來
  const score = 85;         // 數字：不用引號
  const passed = score >= 60; // 真假值（布林）：比較的結果

  console.log(typeof name);   // string
  console.log(typeof score);  // number
  console.log(typeof passed); // boolean

  // 常見陷阱：文字 + 數字 會變成「接起來」，不是相加
  console.log('5' + 3); // 53
  console.log(5 + 3);   // 8

  // 樣板字串：用反引號 ` ` 把變數嵌入文字
  console.log(`${name} 考了 ${score} 分`);
}

// 觀念 3：條件判斷 —— 如果…就…否則…
function demoIf() {
  const score = 72;

  if (score >= 90) {
    console.log('優等');
  } else if (score >= 60) {
    console.log('及格');
  } else {
    console.log('需要補考');
  }
}

// 觀念 4：迴圈 —— 對每一筆資料做同樣的事
function demoLoop() {
  // 從 1 數到 5
  for (let i = 1; i <= 5; i++) {
    console.log('第 ' + i + ' 次');
  }
}

// 觀念 5：陣列 —— 一排資料（就像試算表的一列）
function demoArray() {
  const fruits = ['蘋果', '香蕉', '芭樂'];

  console.log(fruits[0]);      // 蘋果（從 0 開始數！）
  console.log(fruits.length);  // 3（共有幾個）

  fruits.push('西瓜');         // 在最後面加一個
  console.log(fruits);

  // 對陣列中的每一個項目做事
  fruits.forEach(function (fruit) {
    console.log('我喜歡' + fruit);
  });
}

// 觀念 6：二維陣列 —— 試算表的資料長這樣（一列一個陣列）
function demoTable() {
  const table = [
    ['姓名', '國文', '數學'], // 第 0 列：標題
    ['小明', 80, 92],         // 第 1 列
    ['小華', 75, 68],         // 第 2 列
  ];

  console.log(table[1]);    // ['小明', 80, 92]
  console.log(table[1][0]); // 小明（第 1 列、第 0 欄）
  console.log(table[2][2]); // 68（第 2 列、第 2 欄）
}

// 觀念 7：物件 —— 有欄位名稱的資料
function demoObject() {
  const student = {
    name: '小明',
    score: 92,
    className: '701',
  };

  console.log(student.name);  // 小明
  console.log(student.score); // 92

  student.score = 95;         // 修改欄位
  student.email = 'ming@example.com'; // 新增欄位
  console.log(student);
}

// 觀念 8：函式 —— 有名字、有輸入、有輸出的步驟
function demoFunction() {
  const result = calcTotal(80, 92); // 呼叫函式，把 80、92 交給它
  console.log('總分：' + result);
  console.log('等第：' + getGrade(result / 2));
}

// 輸入兩個分數，輸出總和
function calcTotal(a, b) {
  return a + b; // return：把結果交回給呼叫的人
}

// 輸入平均分數，輸出等第
function getGrade(avg) {
  if (avg >= 90) return 'A';
  if (avg >= 80) return 'B';
  if (avg >= 60) return 'C';
  return 'D';
}

// 綜合：把上面的觀念放在一起
function demoAll() {
  const students = [
    { name: '小明', chinese: 80, math: 92 },
    { name: '小華', chinese: 75, math: 48 },
    { name: '小美', chinese: 95, math: 90 },
  ];

  for (const s of students) {
    const avg = calcTotal(s.chinese, s.math) / 2;
    const grade = getGrade(avg);
    console.log(`${s.name}：平均 ${avg}，等第 ${grade}`);
  }
}
