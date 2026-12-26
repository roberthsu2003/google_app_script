[課程總覽](../../../README.md) › [單元 07A 用 Skill 設計活動網站](./README.md) › 06 延伸到報名頁與 LINE 卡片

# 06 延伸到報名頁與 LINE 卡片

**本章導覽** ｜ [先確認可以做哪一段](#area-1) ｜ [統一 LINE 卡片的顏色](#area-2) ｜ [動手做｜讓報名頁使用同一套設計](#area-3)

同事有時從網頁看活動，有時從 LINE 查詢。兩邊的顏色和狀態文字一致，大家才不會看錯。

<a id="area-1"></a>

## 先確認可以做哪一段

這一章用到後面單元的檔案。完成對應單元後再回來操作。

| 延伸項目 | 先完成 | 修改檔案 |
|---|---|---|
| LINE 活動卡片 | [單元 08](../../LINE機器人/08_LINE官方帳號與MessagingAPI/README.md) | `event-system/05-flex.gs` |
| 網頁報名表 | [單元 10 第 03 章](../../綜合專案/10_活動報名與通知系統/03_報名頁與管理頁.md) | `event-web/public/register.html` |

<a id="area-2"></a>

## 統一 LINE 卡片的顏色

Flex Message 是 LINE 的卡片訊息，用 JSON 描述版面。它不能直接使用網頁的 HTML 和 CSS，但可以沿用 `DESIGN.md` 的色碼。

**比較網頁和 LINE 的寫法**

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具各寫一個設定按鈕顏色的例子。只看回答，不改檔。

```text
請比較一般網頁和 LINE Flex Message 使用品牌色的方式。
網頁可以使用 CSS 變數，Flex Message 使用 JSON。
各舉一個設定按鈕顏色的簡短例子，並說明為何不能把 HTML 貼進 LINE 卡片。
先在對話中回答，不改檔、不執行指令。
```

**自己核對**　網頁的例子使用 CSS，LINE 的例子使用 JSON 的 `color` 欄位，兩邊可以寫相同的色碼。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 在兩個例子中各找出寫色碼的位置。
3. 找出它怎麼說明不能貼 HTML。LINE 只讀取規定的 JSON 欄位，看不懂網頁標籤。

**修改卡片的色碼**

1. 在 `event-system` 執行 `npx clasp pull`，取得線上版本。
2. 將下方提示詞貼到 AI 工具。

```text
/event-web-design
只修改 event-system/05-flex.gs 的色碼，數值取自 event-web/DESIGN.md。
一般活動的卡片標題底色使用 primary，額滿活動使用 danger。
還有名額的文字使用 success，日期與地點使用 text-muted。
只有一般活動的主要按鈕加上 color，數值使用 primary。
額滿活動的次要按鈕保持原樣。
不修改函式名稱、文字、按鈕 action 與資料欄位，不執行 clasp push。
```

3. 檢查差異，確認只改色碼，並在主要按鈕加上 `color`。沿用範例規範時，結果應如下表。

   | 位置 | 原本 | 改成 |
   | --- | --- | --- |
   | 標題底色，一般活動 | `#1a73e8` | `#0F5C5C` |
   | 標題底色，額滿活動 | `#d93025` | `#B3261E` |
   | 日期與地點 | `#555555` | `#55636A` |
   | 還有名額的文字 | `#188038` | `#1B6E3C` |
   | 已額滿的文字 | `#d93025` | `#B3261E` |

   按鈕的 `style` 下一行可以這樣寫，額滿時不加顏色：

   ```javascript
   ...(full ? {} : { color: '#0F5C5C' }),
   ```

4. 「活動」指令只列出還有名額的活動，看不到額滿卡片。在 `event-system` 新增 `test-flex07a.gs`，用查詢指令測試 E003：

   ```javascript
   // 模擬查詢已額滿的活動，只印出 JSON，不會送出訊息
   function simulateFull07A() {
     simulateText('查詢 E003');
   }
   ```

5. 執行 `npx clasp push`，在編輯器分別執行 `simulateList` 與 `simulateFull07A`。執行記錄中，前者的 `backgroundColor` 應是 `#0F5C5C`，後者應是 `#B3261E`。
6. 需要在手機確認時，依[正式部署的條件](../../LINE機器人/08_LINE官方帳號與MessagingAPI/04_正式部署的條件.md)更新部署，用測試帳號傳送「活動」與「查詢 E003」查看。

**驗收**　一般與額滿活動的顏色不同，仍看得到「已額滿」文字，按下按鈕會查詢正確活動。

<a id="area-3"></a>

## 動手做｜讓報名頁使用同一套設計

1. 從 LINE 的報名連結打開網頁，比較兩邊的主色和活動狀態。
2. 在 `event-web` 執行 `npm run dev`，把下方提示詞貼到 AI 工具。

   ```text
   /event-web-design
   請依 event-web/DESIGN.md 修改 event-web/public/register.html 的外觀，
   與 index.html 一致。
   保留網址參數 event、報名、取消、防止重複送出與日曆連結功能。
   姓名和 Email 的標籤要一直看得見，錯誤訊息放在表單附近。
   不修改後端，不執行部署。
   ```

   使用單元 10 的參考報名頁時，可用下表核對主要顏色。

   | 用途 | 原本 | 改成 |
   | --- | --- | --- |
   | 頁首與主要按鈕 | `#1a73e8` | `#0F5C5C` |
   | 頁面背景 | `#f5f7fb` | `#F5F7F6` |
   | 進度條，還有名額 | `#188038` | `#1B6E3C` |
   | 進度條，已額滿 | `#d93025` | `#B3261E` |
   | 輸入框框線 | `#ccc` | `#7A888C` |

3. 看懂重點：找出 `?event=E004` 如何開啟指定活動的報名表。
4. 用自己的測試信箱報名 E004，再送一次相同資料，最後取消測試報名。
5. 核對結果：第一次報名成功，第二次顯示重複報名，取消後名額恢復。用手機開啟時，表單沒有左右捲動。

**換你試試**　若 LINE 顯示「額滿」，網頁顯示「名額已滿」，應該在哪份文件統一用語？

答案：`DESIGN.md` 的 `Voice & Content Strategy`。先寫明狀態一律使用「已額滿」，再分別修改網頁與 LINE 卡片。event-web-design Skill 不會自行改卡片文字，修改用語時要在提示詞中明確提出。

> 從 LINE 開啟一般網頁時，網站不會自動知道使用者的 LINE 身分。課程用報名編號和 Email 完成綁定。若要在網頁中取得 LINE 身分，需另外學習 [LIFF](https://developers.line.biz/en/docs/liff/overview/)，並由伺服器驗證登入資料。

---

[⬅️ 上一章](./05_部署到Cloudflare_Worker.md) ｜ [下一章 ➔](./07_課堂練習.md)
