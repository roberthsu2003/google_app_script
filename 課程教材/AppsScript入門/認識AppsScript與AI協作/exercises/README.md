# 「Apps Script 入門」練習題

> 建議順序：A 讀程式 → B 除錯 → C 修改 → D 創作。答案在 [answers.md](./answers.md)，請先自己做完再對答案。

## A. 讀程式：預測執行結果

先在紙上寫下你預測的 `console.log` 結果，再到 Apps Script 執行驗證。

1. 在「程式入門練習」專案新增指令碼，命名為 `practice-a`。
2. 刪掉原本的文字，貼上下方外框。
3. 把題目的程式貼到註解那一行的位置並儲存。
4. 選擇 `practiceA`，按「執行」，核對執行記錄。
5. 換下一題時，先刪掉大括號裡的舊題目，再貼上新題目。

```javascript
function practiceA() {
  // 把題目的程式貼在這裡
}
```

**A1.**
```javascript
let count = 10;
count = count + 5;
console.log(count);
```

**A2.**
```javascript
console.log('3' + 4);
console.log(3 + 4);
```

**A3.**
```javascript
const colors = ['紅', '綠', '藍'];
console.log(colors[1]);
console.log(colors.length);
```

**A4.**
```javascript
const table = [
  ['姓名', '分數'],
  ['小明', 88],
  ['小華', 59],
];
console.log(table[2][1]);
console.log(table[0][0]);
```

**A5.**
```javascript
const pet = { name: '小白', age: 3 };
pet.age = pet.age + 1;
console.log(pet.name + ' 今年 ' + pet.age + ' 歲');
```

**A6.**
```javascript
for (let i = 2; i <= 10; i = i + 2) {
  console.log(i);
}
```

**A7.**
```javascript
function check(x) {
  if (x % 2 === 0) {
    return '偶數';
  }
  return '奇數';
}
console.log(check(7));
console.log(check(10));
```
（提示：`%` 是取餘數，`7 % 2` 等於 1）

**A8.** 預測 [`code/02-concepts-tour.gs`](../code/02-concepts-tour.gs) 中 `demoAll()` 的三行輸出。

## B. 除錯

執行 [`code/05-buggy.gs`](../code/05-buggy.gs) 中的 `bug1` ～ `bug5`，對每一題寫下：

1. 錯誤訊息（或錯誤的結果）
2. 你猜的原因
3. 修正方式（可以使用 [提示詞 03](../prompts/03-fix-error.md) 請人工智慧（AI）協助）

## C. 修改程式

執行前先切到空白工作表。改待辦清單時，要先把今天的工作表改名，程式才會重新建立。

以下為延伸練習範本檔，直接複製到編輯器練習修改。以 [`code/03-quote-table.gs`](../code/03-quote-table.gs) 和 [`code/04-todo-template.gs`](../code/04-todo-template.gs) 為基礎，**先試著自己改**，卡住再用 [提示詞 04](../prompts/04-modify-code.md)：

- **C1.** 報價速查表改成從 C3 開始放
- **C2.** 報價速查表多一個購買數量「100 個」，折扣 8 折
- **C3.** 待辦清單的時段改成 08:00 ～ 18:00
- **C4.** 待辦清單新增「優先順序」欄（挑戰：用下拉選單提供高、中、低）
- **C5.** 報價速查表中，金額超過 10,000 的格子變成紅色字

## D. 用 AI 創作

自己寫提示詞（參考 [提示詞 01](../prompts/01-first-program.md) 的範本），請 AI 做出以下其中一個，並能說明程式中用到的觀念：

- **D1. 隨機抽籤**：A 欄是名單，執行後隨機抽出一人顯示在 D1（參考答案：[`code/06-random-draw.gs`](../code/06-random-draw.gs)）
- **D2. 座位表產生器**：把 A 欄的名單隨機排成 5 × 6 的座位表
- **D3. 月曆產生器**：輸入年份與月份，產生該月的月曆表格
- **D4. 自由發揮**：你工作或生活中想自動化的一件小事

完成後，用 [提示詞 02](../prompts/02-explain-code.md) 的「預測結果」範本，請 AI 出題考你自己。
