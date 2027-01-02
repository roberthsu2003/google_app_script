# 「Apps Script 入門」練習題答案

## A. 讀程式

| 題號 | 答案 | 說明 |
|:---:|------|------|
| A1 | `15` | `let` 宣告的變數可以重新指定，10 + 5 = 15 |
| A2 | `34`、`7` | 文字 `'3'` + 數字 4 會把兩者接起來；兩個數字才會相加 |
| A3 | `綠`、`3` | 陣列從 0 開始數，`[1]` 是第二個；`length` 是總數 |
| A4 | `59`、`姓名` | `table[2]` 是第三列 `['小華', 59]`，`[1]` 是其中第二格 |
| A5 | `小白 今年 4 歲` | 物件欄位可以讀取與修改 |
| A6 | `2`、`4`、`6`、`8`、`10` | 每次加 2，直到超過 10 |
| A7 | `奇數`、`偶數` | 7 除以 2 餘 1，不等於 0；10 除以 2 餘 0 |
| A8 | `小明：平均 86，等第 B`<br>`小華：平均 61.5，等第 C`<br>`小美：平均 92.5，等第 A` | (80+92)/2=86；(75+48)/2=61.5；(95+90)/2=92.5 |

## B. 除錯

| 題號 | 錯誤 | 原因 | 修正 |
|:---:|------|------|------|
| bug1 | `TypeError: SpreadsheetApp.getActivesheet is not a function` | 方法名稱大小寫錯誤 | 改成 `getActiveSheet`（S 大寫） |
| bug2 | `TypeError: Cannot read properties of null (reading 'getRange')` | 找不到名為「成績單」的工作表，`getSheetByName` 回傳 `null` | 把工作表改名為「成績單」，或把程式中的名稱改成實際的工作表名稱 |
| bug3 | 印出 `總分：8090` | `'80'` 有引號，是文字，文字 + 數字會接起來 | 改成 `const chinese = 80;`，或用 `Number(chinese) + math` |
| bug4 | 印出 `最後一個水果：undefined` | 陣列有 3 個，編號是 0、1、2，`fruits[3]` 不存在 | 改成 `fruits[fruits.length - 1]` |
| bug5 | 60 分印出「不及格」 | `>` 是「大於」，不包含等於 | 改成 `score >= 60` |

> 💡 bug3 ～ bug5 都「沒有錯誤訊息」，這種錯誤最難找。養成習慣：用 `console.log` 印出中間結果，並用邊界值（例如剛好 60 分）測試。

## C. 修改程式（參考寫法）

**C1.** 把寫入位置從 `(1, 1)` 改成 `(3, 3)`，格式設定的範圍也要一起改：
```javascript
sheet.getRange(3, 3, rows, cols).setValues(table);

// 標題列、商品欄與金額的格式也從 C3 開始
sheet.getRange(3, 3, 1, cols)
  .setFontWeight('bold').setBackground('#cfe2f3');
sheet.getRange(3, 3, rows, 1)
  .setFontWeight('bold').setBackground('#cfe2f3');
sheet.getRange(4, 4, rows - 1, cols - 1)
  .setNumberFormat('#,##0').setHorizontalAlignment('right');
sheet.autoResizeColumns(3, cols);
```

**C2.** 只要在最上方兩個常數陣列的最後各加一項：`QUANTITIES` 加 `100`、`DISCOUNTS` 加 `0.8`。因為寫入範圍與格式都用 `table.length`、`table[0].length` 計算，不需要改其他地方。這就是「把會變動的值放在最上方常數、範圍不寫死」的好處。

**C3.** 修改最上方的 `TIME_SLOTS` 陣列，加入 `'08:00'` 與 `'18:00'`。

**C4.** 欄位從 4 個變成 5 個，下列位置都要一起改，再加上下拉選單：
```javascript
// 標題列與每一列資料都多一格
const rows = [['完成', '時間', '優先順序', '事項', '備註']];
TIME_SLOTS.forEach(function (time) {
  rows.push([false, time, '', '', '']);
});

// 寫入範圍與標題格式的欄數改成 5
sheet.getRange(1, 1, rows.length, 5).setValues(rows);
sheet.getRange(1, 1, 1, 5)
  .setFontWeight('bold').setBackground('#d9ead3');

// 事項、備註往右移一欄，欄寬設定也跟著改
sheet.setColumnWidth(4, 300);
sheet.setColumnWidth(5, 200);

// 新增：優先順序的下拉選單
const rule = SpreadsheetApp.newDataValidation()
  .requireValueInList(['高', '中', '低'])
  .build();
sheet.getRange(2, 3, TIME_SLOTS.length, 1).setDataValidation(rule);
```

**C5.** 在內層迴圈中判斷，或寫入後再用迴圈檢查每一格：
```javascript
// table[0] 是標題列，所以資料從 table[1] 開始；
// 第 0 欄是商品名稱，金額從第 1 欄開始
for (let i = 1; i < table.length; i++) {
  for (let j = 1; j < table[i].length; j++) {
    if (table[i][j] > 10000) {
      sheet.getRange(i + 1, j + 1).setFontColor('red');
    }
  }
}
```
（進階：使用「條件式格式設定」規則效能更好，可以請人工智慧（AI）改寫看看。）

## D. 用 AI 創作

沒有標準答案。檢查標準：
- [ ] 程式可以執行，結果正確
- [ ] 你能指出程式中的變數、迴圈、陣列、函式
- [ ] 你能說出「資料從哪裡來、做了什麼處理、結果送到哪裡」
