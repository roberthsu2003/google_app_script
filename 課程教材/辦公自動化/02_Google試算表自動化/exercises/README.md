# 單元 02 練習題

**練習檔案** ｜ [下載 unit02-exercise.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit02-exercise.zip)　答案程式，寫完再打開。

> 先執行 [`code/00-sample-data.gs`](../code/00-sample-data.gs) 的 `createSampleData()`，練習會用到「業績」與「訂單」兩張工作表。
> 答案在 [answers.md](./answers.md)，C 部分的完整程式在 [answers-order-report.gs](./answers-order-report.gs)。

## A. 觀念題

**A1.** `sheet.getRange(2, 3, 4, 2)` 代表哪個範圍？請用 A1 表示法回答。

**A2.** `sheet.getRange('B3:D3').getValues()` 回傳的陣列有幾列、幾欄？請寫出它的樣子（用 `[[...]]` 表示）。

**A3.** 對「業績」工作表執行 `const values = sheet.getDataRange().getValues();` 後：
- `values[0][4]` 是什麼？（這裡的資料是產生報表前的 A1:E13）
- `values[5][1]` 是什麼？
- `values[12][4]` 是什麼？

**A4.** 下面的程式執行時會出錯，為什麼？
```javascript
sheet.getRange(1, 1, 2, 2).setValues([
  ['a', 'b', 'c'],
  ['d', 'e', 'f'],
]);
```

**A5.** `getRecords('業績')[2]['11月']` 的值是什麼？

**A6.** 用自己的話說明：為什麼要用 `getValues` / `setValues` 一次讀寫，而不是在迴圈中用 `getValue` / `setValue`？（可以執行 [`code/05-batch-vs-loop.gs`](../code/05-batch-vs-loop.gs) 比較看看）

**A7.** 一個專案中可以有兩個 `onOpen` 函式嗎？如果想在選單中加入新功能，應該怎麼做？

## B. 讀程式

閱讀 [`code/03-sales-report.gs`](../code/03-sales-report.gs)，回答：

**B1.** 如果要把每月業績目標改成 70 萬，要改哪裡？改完後「需關懷名單」會有幾個人？
**B2.** `header.indexOf(month)` 的作用是什麼？為什麼不直接寫死欄位編號？
**B3.** 如果「業績」工作表新增一個月「1月」（放在 F 欄、原本的 12 月後面），要改哪裡？

## C. 實作：訂單資料整理

使用「訂單」工作表（欄位：訂單編號 | 日期 | 客戶 | 商品 | 數量 | 單價 | 付款狀態）。
1. 先用 [提示詞 01](../prompts/01-describe-sheet.md) 描述資料，再請人工智慧（AI）把程式寫在 `unit02` 的新檔案。
2. 自己執行 `npx clasp push`，重新整理編輯器後執行指定的函式。
3. 用答案頁的數字核對。改用參考程式時，先刪除自己寫的同名函式。

**C1.** 寫函式 `calcAmount()`：在 H 欄新增「金額」＝數量 × 單價。

**C2.** 寫函式 `listUnpaid()`：把未付款的訂單（訂單編號、客戶、金額）輸出到「未付款」工作表，最後一列顯示筆數與金額合計。

**C3.** 寫函式 `productSummary()`：依商品統計數量合計與金額合計，輸出到「商品統計」工作表，依金額由高到低排序。

**C4.** 寫函式 `top3Orders()`：在執行記錄印出金額最高的前三筆訂單。

**C5.** 寫自訂函式 `=DISCOUNT(金額)`：滿 1000 元打 9 折，否則維持原價。在 I 欄使用它。

**C6.** 把 C1～C4 加入「自動化工具」選單（提示：見 A7）。

**C7.（挑戰）** 依客戶統計消費總額，找出消費最多的客戶。

## D. 應用在自己的資料

找一份你工作或生活中的試算表（記帳、庫存、社團名單……），**複製一份**後，用 [提示詞 04](../prompts/04-adapt-to-my-sheet.md) 請 AI 寫出至少兩個自動化功能，並加入自訂選單。
