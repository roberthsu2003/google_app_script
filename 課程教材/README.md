# 課程教材

[課程總覽](../README.md) › 課程教材

## 每個部分需要的工具

每個部分各有自己的範例。開始前，先確認下列工具和帳號已準備好。

| 部分 | clasp | Wrangler 與 Cloudflare | LINE 官方帳號 | Gemini API 金鑰 |
| --- | :---: | :---: | :---: | :---: |
| 辦公自動化 | 需要 | — | — | — |
| API與AI | 需要 | — | — | 單元 06 |
| 網站設計與部署 | 需要 | 需要 | — | — |
| LINE機器人 | 需要 | 需要 | 需要 | 單元 09 |
| 綜合專案 | 需要 | 需要 | 需要 | 需要 |

- **clasp** 把程式上傳到 Apps Script，**Wrangler** 把網站與 LINE 入口部署到 Cloudflare。
- LINE 官方帳號要啟用 Messaging API。單元 08 第 02、03 章用模擬訊息練習，只要有 clasp 就能開始，第 04 章才需要 Wrangler 和 LINE 帳號。

## 開始之前

準備帳號與工具，寫出第一支程式。

- [單元 00：課前準備](./開始之前/00_課前準備/README.md)　需要：Google 帳號、AI 工具
- [單元 01：認識 Apps Script 與人工智慧（AI）協作寫程式](./開始之前/01_認識AppsScript與AI協作/README.md)　需要：Google 帳號、AI 工具
- [單元 01A：連接 Google Workspace MCP](./開始之前/01A_連接GoogleWorkspaceMCP/README.md)　需要：練習用 Google 帳號、Antigravity App（或 OpenCode Desktop 2.x 與 Google Cloud）
- [單元 02 前的設定：clasp](./共用資源/clasp-sync.md)　需要：Node.js、能修改本機檔案的 AI 工具

## 辦公自動化

把試算表、信件、日曆與表單的重複工作交給程式。

- [單元 02：Google 試算表自動化](./辦公自動化/02_Google試算表自動化/README.md)　需要：clasp（直接查資料另用單元 01A 的 MCP 連線）
- [單元 03：Gmail、日曆與雲端硬碟](./辦公自動化/03_Gmail日曆與雲端硬碟/README.md)　需要：clasp（直接查資料另用單元 01A 的 MCP 連線）
- [單元 04：觸發器與 Google 表單整合](./辦公自動化/04_觸發器與Google表單/README.md)　需要：clasp（直接查資料另用單元 01A 的 MCP 連線）

## API與AI

讓試算表可供網頁查詢，並在程式中使用 Gemini。

- [單元 05：網頁應用程式（Web App）與應用程式介面（API）基礎](./API與AI/05_WebApp與API基礎/README.md)　需要：clasp（直接查資料另用單元 01A 的 MCP 連線）
- [單元 05A（選修）：用 HtmlService 做內部小工具](./API與AI/05A_用HtmlService做內部小工具/README.md)　需要：clasp（直接查資料另用單元 01A 的 MCP 連線）
- [單元 06：在 Apps Script 中使用 Gemini AI](./API與AI/06_在AppsScript使用Gemini/README.md)　需要：clasp、Gemini API 金鑰（直接查資料另用單元 01A 的 MCP 連線）

## 網站設計與部署

用 clasp 和 Wrangler 做出商品型錄網站，再用 Skill 統一外觀。

- [單元 07：用 clasp 與 Wrangler 建立商品型錄網站](./網站設計與部署/07_建立型錄網站/README.md)　需要：clasp、Wrangler
- [單元 07A（選修）：用 Skill 設計型錄網站](./網站設計與部署/07A_用Skill設計型錄網站/README.md)　需要：Wrangler，以及單元 07 的 `catalog`

## LINE機器人

用 LINE 訂便當、提醒還沒訂的人，並回答常見問題。

- [單元 08：LINE 官方帳號與 Messaging API](./LINE機器人/08_LINE官方帳號與MessagingAPI/README.md)　需要：clasp、Wrangler、LINE 官方帳號
- [單元 09：LINE × Gemini 智慧客服機器人](./LINE機器人/09_LINE智慧客服機器人/README.md)　需要：clasp、Gemini API 金鑰，以及單元 08 的 `lunch`

## 綜合專案

把網站、LINE、試算表、AI 與通知串成一套設備報修系統。

- [單元 10：綜合專案：設備報修系統](./綜合專案/10_設備報修系統/README.md)　需要：clasp、Wrangler、LINE 官方帳號、Gemini API 金鑰

## 延伸學習

主線完成後的選修內容。

- [單元 12（延伸）：用模型情境協定（MCP）連接 Cloudflare](./延伸學習/12_用MCP連接Cloudflare/README.md)　需要：Wrangler、支援 MCP 的 AI 工具
- [選修實驗：用 Supabase PostgreSQL 比較每日報名統計](./延伸學習/Supabase報名率報表/README.md)

## 共用資源

- [AI 提示詞撰寫指南](./共用資源/ai-prompt-guide.md)
- [JavaScript 基本觀念速查](./共用資源/js-concepts.md)
- [常見錯誤與除錯](./共用資源/troubleshooting.md)
- [名詞解釋](./共用資源/glossary.md)
- [課堂實作紀錄表](./共用資源/practice-record.md)
- [逐單元授課表](./共用資源/teaching-guide.md)
- [教師測試清單](./共用資源/teacher-test-checklist.md)
