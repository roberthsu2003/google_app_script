# 單元 01 練習題答案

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
sheet.getRange(3, 3, table.length, table[0].length).setValues(table);
```

**C2.** 把兩個迴圈的 `9` 都改成 `12`，格式範圍的 `10` 改成 `13`。更好的做法是在最上方宣告 `const SIZE = 12;`，所有地方都使用 `SIZE`，以後只要改一個地方。

**C3.** 修改最上方的 `TIME_SLOTS` 陣列，加入 `'08:00'` 與 `'18:00'`。

**C4.** 標題列改成 `['完成', '時間', '優先順序', '事項', '備註']`，每列也多一個空字串，欄數改為 5。下拉選單：
```javascript
const rule = SpreadsheetApp.newDataValidation()
  .requireValueInList(['高', '中', '低'])
  .build();
sheet.getRange(2, 3, TIME_SLOTS.length, 1).setDataValidation(rule);
```

**C5.** 在內層迴圈中判斷，或寫入後再用迴圈檢查每一格：
```javascript
for (let i = 1; i <= 9; i++) {
  for (let j = 1; j <= 9; j++) {
    if (i * j > 50) {
      sheet.getRange(i + 1, j + 1).setFontColor('red');
    }
  }
}
```
（進階：使用「條件式格式設定」規則效能更好，可以請 AI 改寫看看。）

## D. 用 AI 創作

沒有標準答案。檢查標準：
- [ ] 程式可以執行，結果正確
- [ ] 你能指出程式中的變數、迴圈、陣列、函式
- [ ] 你能說出「資料從哪裡來、做了什麼處理、結果送到哪裡」
