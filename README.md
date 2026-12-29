# Google Apps Script × 人工智慧（AI）自動化實戰：從試算表到 LINE 智慧機器人

> 不用先學會 JavaScript，也能用 AI 做出真正能用的自動化系統。
>
> 適合會操作 Google 試算表、想把重複工作自動化的上班族。

## 最終成品

公司設備壞了，同事用網頁或 LINE 報修。總務更新進度後，系統自動通知，並提醒還沒處理的報修。

![網站和 LINE 經 Cloudflare Worker 串接 Apps Script，試算表保存設備與報修，D1 記錄每日統計，Gemini 協助分類，Gmail 與 LINE 發通知。](./課程教材/共用資源/diagrams/course-architecture.svg)

## 課程大綱

**學習路線：** 開始之前 → 辦公自動化 → API與AI → 網站設計與部署 → LINE機器人 → 綜合專案 → 延伸學習

**想直接跳到某個單元？** 先看各單元的「開始前要有」，缺少的項目依下方說明準備：

- **clasp**：把程式上傳到 Apps Script，單元 02 起都會用到（在下方「開始之前」的 clasp 設定準備）
- **Wrangler**：把網站與 LINE 入口部署到 Cloudflare，需要 Cloudflare 帳號（在單元 07 第 02 章準備）
- **Gemini API 金鑰**：讓程式使用 AI（在單元 06 第 02 章準備）
- **LINE 官方帳號**：收發 LINE 訊息，要啟用 Messaging API（在單元 08 第 04 章準備）

### 開始之前

- **單元 00**：[課前準備](./課程教材/開始之前/00_課前準備/README.md)
  - 實作成品：帳號、工具與 AI 助手就緒
  - 開始前要有：Google 帳號、AI 工具
- **單元 01**：[認識 Apps Script 與 AI 協作寫程式](./課程教材/開始之前/01_認識AppsScript與AI協作/README.md)
  - 實作成品：用 AI 寫出第一支自動化程式
  - 開始前要有：Google 帳號、AI 工具
- **單元 01A**：[連接 Google Workspace MCP](./課程教材/開始之前/01A_連接GoogleWorkspaceMCP/README.md)
  - 實作成品：核對 Google Sheets、Google Drive、Gmail 與 Google Calendar 的連線
  - 開始前要有：練習用 Google 帳號、Antigravity App（或 OpenCode Desktop 2.x 與 Google Cloud）
- **設定**：[設定 clasp，同步 Apps Script 專案](./課程教材/共用資源/clasp-sync.md)
  - 實作成品：用 AI 工具改檔並上傳第一支程式，開始單元 02 前完成
  - 開始前要有：Node.js、能修改本機檔案的 AI 工具

### 辦公自動化

- **單元 02**：[Google 試算表自動化](./課程教材/辦公自動化/02_Google試算表自動化/README.md)
  - 實作成品：業績／訂單資料自動整理與統計
  - 開始前要有：clasp
- **單元 03**：[Gmail、日曆與雲端硬碟](./課程教材/辦公自動化/03_Gmail日曆與雲端硬碟/README.md)
  - 實作成品：自動寄送個人化通知信
  - 開始前要有：clasp
- **單元 04**：[觸發器與 Google 表單整合](./課程教材/辦公自動化/04_觸發器與Google表單/README.md)
  - 實作成品：報名表單自動回覆與每日彙整
  - 開始前要有：clasp

### API與AI

- **單元 05**：[Web App 與 API 基礎](./課程教材/API與AI/05_WebApp與API基礎/README.md)
  - 實作成品：把試算表變成一個網路應用程式介面（API）
  - 開始前要有：clasp
- **單元 05A**：[用 HtmlService 做內部小工具](./課程教材/API與AI/05A_用HtmlService做內部小工具/README.md)（選修）
  - 實作成品：辦公用品領用登記網頁
  - 開始前要有：clasp
- **單元 06**：[在 Apps Script 中使用 Gemini AI](./課程教材/API與AI/06_在AppsScript使用Gemini/README.md)
  - 實作成品：AI 自動摘要與分類意見回饋
  - 開始前要有：clasp、Gemini API 金鑰

### 網站設計與部署

- **單元 07**：[用 clasp 與 Wrangler 建立商品型錄網站](./課程教材/網站設計與部署/07_建立型錄網站/README.md)
  - 實作成品：商品取自試算表、詢價單存進 D1 的型錄網站
  - 開始前要有：clasp、Wrangler
- **單元 07A**：[用 Skill 設計型錄網站](./課程教材/網站設計與部署/07A_用Skill設計型錄網站/README.md)（選修）
  - 實作成品：設計規範 `DESIGN.md`、改版後的型錄網站
  - 開始前要有：Wrangler，以及單元 07 的 `catalog`

### LINE機器人

- **單元 08**：[LINE 官方帳號與 Messaging API](./課程教材/LINE機器人/08_LINE官方帳號與MessagingAPI/README.md)
  - 實作成品：訂便當機器人：看菜單、訂餐與提醒
  - 開始前要有：clasp、Wrangler、LINE 官方帳號
- **單元 09**：[LINE × Gemini 智慧客服機器人](./課程教材/LINE機器人/09_LINE智慧客服機器人/README.md)
  - 實作成品：回答訂便當問題的客服，依知識庫擬稿、由總務審核
  - 開始前要有：clasp、Gemini API 金鑰，以及單元 08 的 `lunch`

### 綜合專案

- **單元 10**：[綜合專案：設備報修系統](./課程教材/綜合專案/10_設備報修系統/README.md)
  - 實作成品：網頁與 LINE 報修、進度通知、AI 分類與逾期提醒
  - 開始前要有：clasp、Wrangler、LINE 官方帳號、Gemini API 金鑰

### 延伸學習

- **單元 12**：[用模型情境協定（MCP）連接 Cloudflare](./課程教材/延伸學習/12_用MCP連接Cloudflare/README.md)
  - 實作成品：用對話查看網站狀態，從線上記錄找出錯誤
  - 開始前要有：Wrangler、支援 MCP 的 AI 工具

[選修實驗：Supabase PostgreSQL 報名率報表](./課程教材/延伸學習/Supabase報名率報表/README.md)可在單元 07 後進行，不需改動主線資料庫。

## 共用資源

- [課程 Skill](./skills/README.md)：型錄網站設計與設計規範產生
- [AI 提示詞撰寫指南](./課程教材/共用資源/ai-prompt-guide.md)：如何向 AI 描述需求、要求修改、請它除錯
- [JavaScript 基本觀念速查](./課程教材/共用資源/js-concepts.md)：看得懂 AI 程式碼所需的最少觀念
- [常見錯誤與除錯](./課程教材/共用資源/troubleshooting.md)：權限、部署、LINE Webhook 等常見問題
- [名詞解釋](./課程教材/共用資源/glossary.md)

## 授權

本課程的教材與程式碼採用 [MIT 授權](./LICENSE)，可以自由使用、修改與分享，並請保留原本的著作權聲明。
