# 用 clasp 與 Wrangler 建立商品型錄網站

[課程總覽](../../../README.md) › 網站設計與部署 › 建立型錄網站

業務每次都要寄商品清單給客戶，價格一改又要重寄。你會做出一個型錄網站：同事改試算表，網站就顯示新的價格；客戶送出的詢價單，會存進 Cloudflare 的資料庫（Database）D1。

![客戶開啟網站，Worker 向 Apps Script 讀取試算表的商品，並把詢價單存進 D1](../../共用資源/diagrams/catalog-architecture.svg)

- **適用情境**　同事用試算表維護資料，客戶用網站查看與送出需求。本單元使用新的試算表與新的專案，不會動到其他單元的檔案。
- **誰啟動程式**　**別的程式**。客戶打開網站，由網站向 Apps Script 拿商品資料。
- **先備知識**　會用終端機（Terminal）切換資料夾。沒做過前面的單元，也可以從這裡開始。
- **環境需求**　Google 帳號、Cloudflare 帳號、Node.js 22 以上，以及能修改本機檔案的人工智慧（AI）工具。Wrangler 在〈用 Wrangler 部署網頁〉安裝，clasp 在〈用 clasp 建立商品 API〉安裝。
- **完成標準**　用手機開啟網站，看得到試算表的價格。送出一筆詢價後，輸入管理密碼查得到。

> **操作方式**　依章節順序操作。Apps Script 的程式放在 `catalog/gas/gs`，在 `catalog/gas` 用 clasp 上傳。網站放在 `catalog/web`，用 Wrangler 測試與部署。請 AI 只改指定檔案，檢查差異後再自己上傳。

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [做出靜態型錄](./做出靜態型錄.md) | 瀏覽器顯示 6 張商品卡片 |
| [用 Wrangler 部署網頁](./用Wrangler部署網頁.md) | 手機能開啟型錄 |
| [用 clasp 建立商品 API](./用clasp建立商品API.md) | 網址回傳 6 筆商品，沒有成本 |
| [用 Worker 連接試算表](./用Worker連接試算表.md) | 改試算表的價格，手機上的網頁跟著變 |
| [用 D1 儲存詢價單](./用D1儲存詢價單.md) | 送出詢價，本機 D1 多一筆 |
| [用密碼保護詢價單](./用密碼保護詢價單.md) | 密碼錯誤時看不到資料 |
| [部署完整網站](./部署完整網站.md) | 用手機送出詢價，線上查得到 |
| [依順序找出問題](./依順序找出問題.md) | 判斷問題停在哪一段 |
| [課堂練習](./課堂練習.md) | 三選一，展示測試結果與修改內容 |
| [常見問題與自我檢核](./常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |

## 下 Prompt 前先認識這幾個關鍵字

| 專有名詞（關鍵字） | 先懂這個觀念 | 自己下 Prompt 時怎麼說 |
| --- | --- | --- |
| Worker 與 Static Assets | 靜態網頁放 `public/`，負責轉送與檢查的程式放 `src/index.js` | 「用 Static Assets 放網頁，Worker 轉送 API 請求」 |
| `PUBLIC_FIELDS`（公開欄位） | 只列出允許給客戶看到的欄位，避免外洩成本等內部資料 | 「成本不可以公開，只能回傳我列出的欄位」 |
| D1 與 `migrations/` | Cloudflare 的資料庫；`migrations/` 記錄資料表建立的 SQL | 「建立 `migrations/` SQL 檔，本機與線上都套用」 |
| `.dev.vars` 與 Worker Secrets | 本機測試用 `.dev.vars`，線上機密用 `wrangler secret put` | 「網址與密碼從環境變數讀取，不要寫死在程式裡」 |
| `wrangler.jsonc` | Cloudflare 部署設定檔（名稱、入口檔、網頁資料夾與 D1 綁定） | 「在 `wrangler.jsonc` 設定好名稱與 D1 綁定」 |
