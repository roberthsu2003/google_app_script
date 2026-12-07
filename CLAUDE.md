# 專案說明（給 AI 協作者）

本 repo 是「Google Apps Script × AI 自動化實戰」自學課程教材。

## 課程原則
- 全部使用繁體中文
- 課程內容**不寫學習時數**
- 由淺至深：單元 00 → 10，後面單元會重複使用前面單元的共用函式（`gemini.gs`、`line.gs`）
- 學生不需要會 JavaScript，但要懂基本觀念；範例程式以「AI 產生 → 學生讀懂、修改」的方式教學，每個實作都附 AI 提示詞
- 每個單元都要有實作成品，並可讓學生自學（步驟完整、附自我檢核）
- 必須整合 Google AI Studio（Build 模式產生的前端介面，呼叫 GAS Web App）與 LINE（Messaging API，LINE Notify 已停止服務）

## 結構
- `units/XX-name/README.md`：單元主教材（學習目標、核心觀念、實作、提示詞、自我檢核）
- `units/XX-name/prompts/`、`code/`、`exercises/`：提示詞、參考程式碼（`.gs`）、練習
- `resources/`：共用資源（提示詞指南、JS 觀念速查、除錯、名詞解釋）

## 程式碼慣例
- 金鑰一律存在指令碼屬性（`PropertiesService`），不可寫在程式碼或前端
- 程式碼附繁體中文註解；試算表採批次讀寫
- 前端呼叫 GAS Web App 的 POST 使用 `text/plain` 傳送 JSON 字串

## Gemini 慣例（單元 06 起）
- 一律使用 `units/06-gemini-api/code/01-gemini.gs` 共用模組（`askGemini`、`askGeminiJson`，options 支援 `system`、`history`）
- REST `generateContent`；模型預設 `gemini-flash-latest`，可用指令碼屬性 `GEMINI_MODEL` 覆寫；不寫死特定版本名稱
- 結構化輸出用 `responseMimeType` + `responseJsonSchema`；不使用 `temperature` 等取樣參數（新模型已棄用）
- 提醒免費方案資料可能被用於改善產品；對外發送的 AI 內容遵守「人在迴圈中」

## LINE 與整合專案慣例（單元 08 起）
- 單元 05 起，Web App 的資料層使用 `getCourseSpreadsheet()`，依指令碼屬性 `COURSE_SPREADSHEET_ID` 開啟試算表。更新既有專案可執行 `saveCourseSpreadsheetId` 保留資料
- 一律使用 `units/08-line-messaging-api/code/01-line.gs` 共用模組（`lineReply`、`linePush`、`lineLoading`、`textMessage`…），Token 存指令碼屬性 `LINE_TOKEN`
- 同一個 `doPost` 以 `destination` + `events` 分辨 LINE Webhook 與網頁 API；Apps Script 讀不到標頭，教學直連需手動設 `LINE_LAB_WEBHOOK_ENABLED=true`，`LINE_BOT_USER_ID` 只核對收件帳號。正式入口需先驗證 LINE 簽章
- 單元 05～10 的檔案會放進同一個 Apps Script 專案：**檔名與全域函式／常數名稱不可重複**；後面單元要改前面的檔案時，提供同名「取代」版本並在 README 標明
- `replyToken` 為 `'TEST'` 時只印出不送出，用於模擬測試
