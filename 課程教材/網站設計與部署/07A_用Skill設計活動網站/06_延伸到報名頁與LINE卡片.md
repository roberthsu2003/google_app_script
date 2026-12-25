[課程總覽](../../../README.md) › [單元 07A 用 Skill 設計活動網站](./README.md) › 06 延伸到報名頁與 LINE 卡片

單元 07A ｜ [01](./01_看懂活動網站.md) · [02](./02_用DESIGN_md定義風格.md) · [03](./03_安裝網頁設計Skill.md) · [04](./04_套用設計並核對功能.md) · [05](./05_部署到Cloudflare_Worker.md) · **06 延伸到報名頁與 LINE 卡片** · [07](./07_課堂練習.md) · [08](./08_常見問題與自我檢核.md)

# 06 延伸到報名頁與 LINE 卡片

<a id="chapter-nav"></a>

**本章導覽** ｜ [先確認可以做哪一段](#area-1) ｜ [統一 LINE 卡片的顏色](#area-2) ｜ [帶做｜讓報名頁使用同一套設計](#area-3)

**練習提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請比較一般網頁和 LINE Flex Message 使用品牌色的方式。網頁可以使用 CSS 變數，Flex Message 使用 JSON。
各舉一個設定按鈕顏色的簡短例子，並說明為何不能把 HTML 貼進 LINE 卡片。
先在對話中回答，不改檔、不執行指令。
```

**自己核對**　網頁例子使用 CSS，LINE 例子使用 JSON 的顏色欄位，兩者可以使用相同色碼。

<a id="area-1"></a>

## 先確認可以做哪一段

這一章用到後面單元的檔案。完成對應單元後再回來操作。

| 延伸項目 | 先完成 | 修改檔案 |
|---|---|---|
| LINE 活動卡片 | [單元 08](../../LINE機器人/08_LINE官方帳號與MessagingAPI/README.md) | `event-system/05-flex.gs` |
| 網頁報名表 | [單元 10 第 03 章](../../綜合專案/10_活動報名與通知系統/03_報名頁與管理頁.md) | `event-web/public/register.html` |

[↑ 回到本章導覽](#chapter-nav)

<a id="area-2"></a>

## 統一 LINE 卡片的顏色

Flex Message 是 LINE 的卡片訊息，用 JSON 描述版面。它不能直接使用網頁的 HTML 和 CSS，但可以沿用 `DESIGN.md` 的色碼。

1. 在 `event-system` 執行 `npx clasp pull`，取得線上版本。
2. 將下方提示詞貼到 Antigravity App。

```text
/event-web-design
只修改 event-system/05-flex.gs 的色碼，數值取自 event-web/DESIGN.md。
一般活動的卡片標題底色使用 primary，額滿活動使用 danger。
還有名額的文字使用 success，日期與地點使用 text-muted。
主要按鈕加上 color，數值使用 primary。
不修改函式名稱、文字、按鈕 action 與資料欄位，不執行 clasp push。
```

3. 檢查差異，確認只改色碼，並在主要按鈕加上 `color`。
4. 執行 `npx clasp push`，再依單元 08 模擬「活動」指令。模擬會印出 JSON，不會送出訊息。
5. 需要在手機確認時，依[正式部署的條件](../../LINE機器人/08_LINE官方帳號與MessagingAPI/04_正式部署的條件.md)更新部署，用測試帳號查看。

**驗收**　一般與額滿活動的顏色不同，仍看得到「已額滿」文字，按下按鈕會查詢正確活動。

[↑ 回到本章導覽](#chapter-nav)

<a id="area-3"></a>

## 帶做｜讓報名頁使用同一套設計

**老師示範**　從 LINE 的報名連結開啟網頁，請學生比較兩邊的主色與活動狀態。

**學生跟做**　在 `event-web` 執行 `npm run dev`，將下方提示詞貼到 Antigravity App。

```text
/event-web-design
請依 event-web/DESIGN.md 修改 event-web/public/register.html 的外觀，與 index.html 一致。
保留網址參數 event、報名、取消、防止重複送出與日曆連結功能。
姓名和 Email 的標籤要一直看得見，錯誤訊息放在表單附近。
不修改後端，不執行部署。
```

**讀懂結果**　找出 `?event=E004` 如何開啟指定活動的報名表。

**動手修改**　用自己的測試信箱報名 E004，再送一次相同資料，最後取消測試報名。

**驗收**　第一次報名成功，第二次顯示重複報名，取消後名額恢復。用手機開啟時，表單沒有左右捲動。

**換你試試**　若 LINE 顯示「額滿」，網頁顯示「名額已滿」，應該在哪份文件統一用語？

> 從 LINE 開啟一般網頁時，網站不會自動知道使用者的 LINE 身分。課程用報名編號和 Email 完成綁定。若要在網頁中取得 LINE 身分，需另外學習 [LIFF](https://developers.line.biz/en/docs/liff/overview/)，並由伺服器驗證登入資料。

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./05_部署到Cloudflare_Worker.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./07_課堂練習.md)
