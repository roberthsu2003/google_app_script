# Google Apps Script × 人工智慧（AI）自動化實戰：從試算表到 LINE 智慧機器人

> 不用先學會 JavaScript，也能用 AI 做出真正能用的自動化系統。
>
> 適合會操作 Google 試算表、想把重複工作自動化的上班族。

## 課程大綱

**學習路線：** 用 AI 操作試算表 → Apps Script 入門 → 辦公自動化 → API與AI → 網站設計與部署 → LINE機器人 → 綜合專案

**想直接跳到某個單元？** 先看各單元的「開始前要有」，缺少的項目依下方說明準備：

- **clasp**：把程式上傳到 Apps Script，「試算表自動化」起都會用到（在下方「Apps Script 入門」的 clasp 設定準備）
- **Google Workspace MCP**：讓 AI 直接讀取試算表欄位並驗收結果，「辦公自動化」與「API與AI」單元皆可搭配使用（Antigravity 在下方「用 AI 操作試算表」準備，OpenCode 在「Apps Script 入門」準備）
- **Wrangler**：把網站與 LINE 入口部署到 Cloudflare，需要 Cloudflare 帳號（在「建立型錄網站」準備）
- **Gemini API 金鑰**：讓程式使用 AI（在「Gemini 回饋分析」〈取得應用程式介面（API）金鑰〉準備）
- **LINE 官方帳號**：收發 LINE 訊息，要啟用 Messaging API（在「LINE 訂便當」〈用 Wrangler 部署 LINE 入口〉準備）

### 用 AI 操作試算表

- [課前準備](./課程教材/用AI操作試算表/課前準備/README.md)
  - 實作成品：帳號、工具與 AI 助手就緒
  - 開始前要有：Google 帳號、可以安裝軟體的電腦
- [連接 Google Workspace MCP](./課程教材/用AI操作試算表/連接GoogleWorkspaceMCP/README.md)
  - 實作成品：讓 Antigravity 連上 Google Sheets、Google Drive、Gmail 與 Google Calendar
  - 開始前要有：練習用 Google 帳號、Antigravity App
- [用提示詞操作試算表](./課程教材/用AI操作試算表/用提示詞操作試算表/README.md)
  - 實作成品：不寫程式，做出有公式、標色、下拉選單與圖表的訂單報表，再建立催款草稿
  - 開始前要有：Antigravity App、Google Workspace MCP、「課前準備」的試算表

### Apps Script 入門

- [準備 OpenCode](./課程教材/AppsScript入門/準備OpenCode/README.md)
  - 實作成品：能使用免費模型對話，執行指令前會先詢問
  - 開始前要有：可以安裝軟體的電腦
- [認識 Apps Script：讓試算表自己動起來](./課程教材/AppsScript入門/認識AppsScript與AI協作/README.md)
  - 實作成品：「訂單工具」選單、催款草稿，以及第一個會自己執行的觸發器
  - 開始前要有：OpenCode、「用提示詞操作試算表」的「訂單」工作表
- **設定**：[設定 clasp，同步 Apps Script 專案](./課程教材/共用資源/clasp-sync.md)
  - 實作成品：用 AI 工具改檔並上傳第一支程式，開始「試算表自動化」前完成
  - 開始前要有：Node.js、能修改本機檔案的 AI 工具
- [讓 OpenCode 連接 Google Workspace](./課程教材/AppsScript入門/讓OpenCode連接GoogleWorkspace/README.md)
  - 實作成品：OpenCode 能直接讀取試算表，用來核對程式結果
  - 開始前要有：OpenCode Desktop 2.x、Google Cloud、`gas-course` 資料夾

### 辦公自動化

- [自動整理業績報表（Google 試算表自動化）](./課程教材/辦公自動化/Google試算表自動化/README.md)
  - 實作成品：業績／訂單資料自動整理與統計
  - 開始前要有：clasp
- [自動寄信、排行程與產生 PDF（Gmail、日曆與雲端硬碟）](./課程教材/辦公自動化/Gmail日曆與雲端硬碟/README.md)
  - 實作成品：自動寄送個人化通知信、建立行程與產生 PDF
  - 開始前要有：clasp
- [表單送出就自動回信與每日彙整（觸發器與 Google 表單）](./課程教材/辦公自動化/觸發器與Google表單/README.md)
  - 實作成品：報名表單自動回覆與每日彙整
  - 開始前要有：clasp

### API與AI

- [把試算表變成查詢網址（Web App 與 API 基礎）](./課程教材/API與AI/WebApp與API基礎/README.md)
  - 實作成品：把試算表變成只回傳指定資料的查詢網址（API）
  - 開始前要有：clasp
- [做一個公司內部登記網頁（用品領用小工具）](./課程教材/API與AI/用HtmlService做內部小工具/README.md)
  - 實作成品：辦公用品領用登記網頁，送出後自動扣庫存
  - 開始前要有：clasp
- [讓試算表自己摘要與擬稿（串接 Gemini AI）](./課程教材/API與AI/在AppsScript使用Gemini/README.md)
  - 實作成品：AI 自動摘要、分類意見回饋並建立回覆草稿
  - 開始前要有：clasp、Gemini API 金鑰

### 網站設計與部署

- [連接 Cloudflare MCP](./課程教材/網站設計與部署/用MCP連接Cloudflare/README.md)
  - 實作成品：完成 Antigravity 外掛程式或 OpenCode Desktop 的 Cloudflare MCP 連線與帳號查詢
  - 開始前要有：Cloudflare 練習帳號、Antigravity App 或 OpenCode Desktop 2.x
- [認識 Wrangler](./課程教材/網站設計與部署/認識Wrangler/README.md)
  - 實作成品：建立本機測試、線上部署、Worker、D1 與機密設定的基本觀念
  - 開始前要有：無（觀念導讀，實際安裝在「建立型錄網站」進行）
- [用 clasp 與 Wrangler 建立商品型錄網站](./課程教材/網站設計與部署/建立型錄網站/README.md)
  - 實作成品：商品取自試算表、詢價單存進 D1 的型錄網站
  - 開始前要有：clasp、Wrangler
- [用 Skill 設計型錄網站](./課程教材/網站設計與部署/用Skill設計型錄網站/README.md)
  - 實作成品：設計規範 `DESIGN.md`、改版後的型錄網站
  - 開始前要有：Wrangler，以及「建立型錄網站」的 `catalog`

### LINE機器人

- [LINE 官方帳號與 Messaging API](./課程教材/LINE機器人/LINE官方帳號與MessagingAPI/README.md)
  - 實作成品：訂便當機器人：看菜單、訂餐與提醒
  - 開始前要有：clasp、Wrangler、LINE 官方帳號
- [LINE × Gemini 智慧客服機器人](./課程教材/LINE機器人/LINE智慧客服機器人/README.md)
  - 實作成品：回答訂便當問題的客服，依知識庫擬稿、由總務審核
  - 開始前要有：clasp、Gemini API 金鑰，以及「LINE 訂便當」的 `lunch`

### 綜合專案

- [綜合專案：設備報修系統](./課程教材/綜合專案/設備報修系統/README.md)
  - 實作成品：網頁與 LINE 報修、進度通知、AI 分類與逾期提醒
  - 開始前要有：clasp、Wrangler、LINE 官方帳號、Gemini API 金鑰
