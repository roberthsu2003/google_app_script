---
name: event-web-design
description: >-
  修改活動報名網站（event-web）的外觀與版面，並核對原有功能。Use when styling,
  redesigning, or refining HTML/CSS pages under event-web/public, or when applying
  the event-web DESIGN.md colors to LINE Flex Message cards.
---

# 活動網站設計規則

使用者是程式初學者。用繁體中文說明，一次只完成一項修改。

## 開始前

1. 讀取 `event-web/DESIGN.md`。檔案不存在時先停下來詢問，不要自行決定風格。
2. 讀取要修改的頁面，列出 JavaScript 用到的 `id`、`data-*`、表單 `name` 和 class。
3. 先回報準備改哪些區塊，再動手。

## 修改範圍

- 網頁只改使用者指定的 `event-web/public/*.html`。
- 不改 `event-web/src/`、`migrations/`、`wrangler.jsonc`、`package.json` 與 Apps Script 專案。下方的 LINE 卡片是唯一例外。
- 不讀取 `.dev.vars` 與任何金鑰檔。
- 不執行 `clasp push`、`npm run deploy` 或任何遠端指令，由使用者自己執行。
- 不把 `DESIGN.md` 或備份檔放進 `public/`，該資料夾的內容會公開。

## 保留功能

- 保留上一節列出的 `id`、`data-*`、`name`，以及 `BASE_URL`、`action` 和中文欄位名稱。
- 保留既有的跳脫函式（`escape` 或 `esc`）。試算表內容放進 HTML 前都要經過它。
- 不改 API 呼叫、篩選條件與計算方式。外觀需要動到這些程式時，先說明原因並詢問。
- 頁面維持單一 HTML 檔，不加入前端框架或建置工具。

## 外觀規則

- 顏色、圓角與間距寫成 `:root` 的 CSS 變數，數值來自 `DESIGN.md`。其他位置引用變數，不重複寫色碼。
- 先完成手機寬度 375px 的版面，再處理桌機。頁面不可左右捲動，資料表可在自己的容器內捲動。
- 按鈕與輸入框高度至少 44px，輸入框文字至少 16px。
- 內文與背景的對比至少 4.5:1，輸入框框線至少 3:1。
- 狀態同時使用文字與顏色，例如「已額滿」。
- 鍵盤移到按鈕、連結與輸入框時，要看得見外框。
- 使用者設定減少動態效果時，停用動畫（`prefers-reduced-motion`）。

## 必須保留的畫面狀態

載入中、有資料、查無結果、讀取失敗、已額滿、送出中。頁面沒有的狀態不必新增。

## LINE 卡片

只有使用者要求時，才修改 `event-system/05-flex.gs`。

- 只改 `backgroundColor` 與 `color` 等色碼，色碼取自 `DESIGN.md`。
- 不改函式名稱、按鈕 `action`、文字內容與欄位名稱。
- Flex Message 使用 JSON，不支援 CSS 變數，所以直接填入色碼。

## 完成後回報

1. 改了哪個檔案、哪些區塊
2. 哪些功能程式保持原樣
3. 請使用者核對的項目與預期結果
4. 尚未確認的事項，不可宣稱已測過沒有執行的檢查
