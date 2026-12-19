# 專案說明（給 AI 協作者）

本 repo 是「Google Apps Script × AI 自動化實戰」課程教材（上課講義，也可自學）。

## 課程原則
- 全部使用繁體中文
- 課程內容**不寫學習時數**
- 由淺至深：單元 00 → 10 為主線，後面單元會重複使用前面單元的共用函式（`gemini.gs`、`line.gs`）；單元 11 為選修延伸，Supabase PostgreSQL 為單元 07 後的選修實驗
- 學生不需要會 JavaScript，但要懂基本觀念；範例程式以「AI 產生 → 學生讀懂、修改」的方式教學，每個實作都附 AI 提示詞
- 每個單元都要有實作成品，並可讓學生自學（步驟完整、附自我檢核）
- 教材同時是**上課講義**，學員多為上班族：範例與練習優先使用職場情境（報表、催款、請假、會議、客服…）
- 每個單元都有「課堂練習（三選一）」：3 題職場情境，學生上課選 1 題做；每題含情境、要做出、AI 提示詞、完成標準；原有 `exercises/` 為課後練習
- 單元 00～01 用複製貼上；**單元 02 起一律用 Antigravity + clasp**，見 `resources/clasp-sync.md`。課程資料夾 `gas-course` 是 Node.js 小專案（只為安裝 clasp，範本在 `resources/clasp-starter/`），用 `npm run new -- <資料夾> <指令碼ID>` 建立專案資料夾（本機副檔名維持 `.gs`）。一個 Apps Script 專案對應一個子資料夾：`unit02`～`unit04`、`unit06`、`unit11`；單元 05、07～10 共用 `event-system`；單元 05 課堂練習用 `unit05-practice`。單元 README 的建立專案步驟寫成「建立試算表 → 複製指令碼 ID → `npm run new` → 複製 `.gs` → `clasp push`」；沿用專案時先 `clasp pull` 再複製檔案。AI 不可自行 `clasp push`；push 不等於部署
- AI 工具：單元 00～01 用 Gemini 對話產生程式；單元 02 起用 Google Antigravity 的 AI 直接修改檔案，Antigravity 也是單元 11 的 MCP 用戶端。教材不使用、不提及 Claude 等其他 AI 產品
- 必須整合 Antigravity App 與 Cloudflare（event-web 獨立安裝 Wrangler，Static Assets 搭配 Worker 轉送 GAS，D1 儲存每日統計）與 LINE（Messaging API，LINE Notify 已停止服務）

- 授課採老師講解示範、學生用 AI 跟做、核對結果、再獨立練習，見 resources/teaching-guide.md

## 結構
- `units/XX-name/README.md`：單元主教材（核心觀念、實作、課堂練習、常見問題、自我檢核）。不放「學習目標」、頂端導覽列與只列摘要的章節；課後練習只在自我檢核下方放一行連結
- 流程圖、架構圖一律用 SVG（`resources/diagrams/`），不用 ASCII 圖；根元素用 `viewBox` 加 `width="100%" height="100%" preserveAspectRatio="xMidYMid meet"` 與背景色，讓瀏覽器直接開啟時佔滿整個頁面；必須有 `<title>`、`<desc>` 與 Markdown 替代文字
- `units/XX-name/prompts/`、`code/`、`exercises/`：提示詞、參考程式碼（`.gs`）、練習
- `resources/`：共用資源（提示詞指南、JS 觀念速查、除錯、名詞解釋）

## 程式碼慣例
- Worker 機密使用 Secrets，本機 .dev.vars 不入版控。Apps Script 金鑰一律存在指令碼屬性（`PropertiesService`），不可寫在程式碼或前端
- 程式碼附繁體中文註解；試算表採批次讀寫
- 範例資料中「會過期」的日期（活動日期、觸發時間）一律依執行當天推算，不寫死特定日期
- 前端呼叫 GAS Web App 的 POST 使用 `text/plain` 傳送 JSON 字串

## Gemini 慣例（單元 06 起）
- 一律使用 `units/06-gemini-api/code/01-gemini.gs` 共用模組（`askGemini`、`askGeminiJson`，options 支援 `system`、`history`）
- REST `generateContent`；模型預設 `gemini-flash-latest`，可用指令碼屬性 `GEMINI_MODEL` 覆寫；不寫死特定版本名稱
- 結構化輸出用 `responseMimeType` + `responseJsonSchema`；不使用 `temperature` 等取樣參數（新模型已棄用）
- 提醒免費方案資料可能被用於改善產品；對外發送的 AI 內容遵守「人在迴圈中」

## LINE 與整合專案慣例（單元 08 起）
- 單元 05 起，Web App 的資料層使用 `getCourseSpreadsheet()`，依指令碼屬性 `COURSE_SPREADSHEET_ID` 開啟試算表。更新既有專案可執行 `saveCourseSpreadsheetId` 保留資料
- 一律使用 `units/08-line-messaging-api/code/01-line.gs` 共用模組（`lineReply`、`linePush`、`lineLoading`、`textMessage`…），Token 存指令碼屬性 `LINE_TOKEN`
- 同一個 `doPost` 以 `destination` + `events` 分辨 LINE Webhook 與網頁 API；Apps Script 讀不到標頭，教學直連需手動設 `LINE_LAB_WEBHOOK_ENABLED=true`，`LINE_BOT_USER_ID` 只核對收件帳號。主線透過 Worker 驗證 LINE 簽章，GAS 核對 LINE_RELAY_TOKEN，保持直連關閉
- 單元 05～10 的檔案會放進同一個 Apps Script 專案：**檔名與全域函式／常數名稱不可重複**；後面單元要改前面的檔案時，提供同名「取代」版本並在 README 標明
- `replyToken` 為 `'TEST'` 時只印出不送出，用於模擬測試

## Workspace MCP 慣例（單元 11，選修）
- 使用 Google 官方 Workspace MCP 伺服器（`https://<產品>mcp.googleapis.com/mcp/v1`），以官方設定指南為準：https://developers.google.com/workspace/guides/configure-mcp-servers
- 本單元**不修改**單元 05～10 的 Apps Script 專案；改寫成程式的練習放在新專案，函式名稱加 `11` 結尾（如 `draftReminders11`）
- OAuth 用戶端必須勾選「Use this client for an AI-powered agent」；用戶端密鑰只由學生自己貼進 Antigravity 的 MCP 設定，不可出現在對話、程式碼或教材範例
- 練習一律用試算表副本與測試資料；權限最小化（Gmail 只給讀取與建立草稿），對外動作只建立草稿，並教提示詞注入的防範
- 設定畫面與配額變動快，教材不寫死畫面細節與價格，提醒以官方文件為準
