# 課程教材

[課程總覽](../README.md) › 課程教材

## 兩種學習方式

每個範例都先用📘列出要學的觀念，再用一段像交代工作的提示詞請 AI 寫程式。只想先完成的人，做到這裡並核對結果就可以。想懂原理的人，再用🔍的提示詞請 AI 在程式裡加上解說。

## 每個部分需要的工具

每個部分各有自己的範例。開始前，先確認下列工具和帳號已準備好。

| 部分 | clasp | Wrangler 與 Cloudflare | LINE 官方帳號 | Gemini API 金鑰 |
| --- | :---: | :---: | :---: | :---: |
| 辦公自動化 | 需要 | — | — | — |
| API與AI | 需要 | — | — | 「Gemini 回饋分析」 |
| 網站設計與部署 | 建立型錄網站時需要 | 需要 | — | — |
| LINE機器人 | 需要 | 需要 | 需要 | 「LINE 智慧客服」 |
| 綜合專案 | 需要 | 需要 | 需要 | 需要 |

- **clasp** 把程式上傳到 Apps Script，**Wrangler** 把網站與 LINE 入口部署到 Cloudflare。
- LINE 官方帳號要啟用 Messaging API。「LINE 訂便當」〈準備專案並模擬訂餐〉、〈回覆與推播〉用模擬訊息練習，只要有 clasp 就能開始，〈用 Wrangler 部署 LINE 入口〉才需要 Wrangler 和 LINE 帳號。

## 用 AI 操作試算表

不用寫程式，把想做的事告訴 AI，就能整理試算表。

- [課前準備](./用AI操作試算表/課前準備/README.md)　需要：Google 帳號、Antigravity App
- [連接 Google Workspace MCP](./用AI操作試算表/連接GoogleWorkspaceMCP/README.md)　需要：練習用 Google 帳號、Antigravity App
- [用提示詞操作試算表](./用AI操作試算表/用提示詞操作試算表/README.md)　需要：Antigravity App、Google Workspace MCP

## Apps Script 入門

寫出第一支程式，並準備好之後要用的工具。

- [準備 OpenCode](./AppsScript入門/準備OpenCode/README.md)　需要：可以安裝軟體的電腦
- [認識 Apps Script：讓試算表自己動起來](./AppsScript入門/認識AppsScript與AI協作/README.md)　需要：OpenCode、「用提示詞操作試算表」的「訂單」
- [設定 clasp，同步 Apps Script 專案](./共用資源/clasp-sync.md)　需要：Node.js、能修改本機檔案的 AI 工具
- [讓 OpenCode 連接 Google Workspace](./AppsScript入門/讓OpenCode連接GoogleWorkspace/README.md)　需要：OpenCode Desktop 2.x、Google Cloud、`gas-course` 資料夾

## 辦公自動化

把試算表、信件、日曆與表單的重複工作交給程式。

- [自動整理業績報表（Google 試算表自動化）](./辦公自動化/Google試算表自動化/README.md)　需要：clasp、Google Workspace MCP
- [自動寄信、排行程與產生 PDF（Gmail、日曆與雲端硬碟）](./辦公自動化/Gmail日曆與雲端硬碟/README.md)　需要：clasp、Google Workspace MCP
- [表單送出就自動回信與每日彙整（觸發器與 Google 表單）](./辦公自動化/觸發器與Google表單/README.md)　需要：clasp、Google Workspace MCP

## API與AI

讓試算表可供網頁查詢，並在程式中使用 Gemini。

- [把試算表變成查詢網址（Web App 與 API 基礎）](./API與AI/WebApp與API基礎/README.md)　需要：clasp、Google Workspace MCP
- [做一個公司內部登記網頁（用品領用小工具）](./API與AI/用HtmlService做內部小工具/README.md)　需要：clasp、Google Workspace MCP
- [讓試算表自己摘要與擬稿（串接 Gemini AI）](./API與AI/在AppsScript使用Gemini/README.md)　需要：clasp、Gemini API 金鑰、Google Workspace MCP

## 網站設計與部署

先用 Cloudflare 練習連線與部署，再用 clasp 和 Wrangler 做出商品型錄網站，再用 Skill 統一外觀。

- [連接 Cloudflare MCP](./網站設計與部署/用MCP連接Cloudflare/README.md)　需要：Cloudflare 練習帳號、Antigravity App 或 OpenCode Desktop 2.x
- [認識 Wrangler](./網站設計與部署/認識Wrangler/README.md)　需要：無（觀念導讀）
- [用 clasp 與 Wrangler 建立商品型錄網站](./網站設計與部署/建立型錄網站/README.md)　需要：clasp、Wrangler
- [用 Skill 設計型錄網站](./網站設計與部署/用Skill設計型錄網站/README.md)　需要：Wrangler，以及「建立型錄網站」的 `catalog`

## LINE機器人

用 LINE 訂便當、提醒還沒訂的人，並回答常見問題。

- [LINE 官方帳號與 Messaging API](./LINE機器人/LINE官方帳號與MessagingAPI/README.md)　需要：clasp、Wrangler、LINE 官方帳號
- [LINE × Gemini 智慧客服機器人](./LINE機器人/LINE智慧客服機器人/README.md)　需要：clasp、Gemini API 金鑰，以及「LINE 訂便當」的 `lunch`

## 綜合專案

把網站、LINE、試算表、AI 與通知串成一套設備報修系統。

- [綜合專案：設備報修系統](./綜合專案/設備報修系統/README.md)　需要：clasp、Wrangler、LINE 官方帳號、Gemini API 金鑰
