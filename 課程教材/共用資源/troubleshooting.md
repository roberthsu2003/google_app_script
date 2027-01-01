[課程總覽](../../README.md) › [共用資源](./README.md) › 常見錯誤與除錯

# 常見錯誤與除錯

**本頁導覽** ｜ [Apps Script](#area-1) ｜ [網頁應用程式](#area-2) ｜ [Gemini](#area-3) ｜ [LINE](#area-4) ｜ [電腦工具與網站](#area-5) ｜ [看懂錯誤訊息](#area-6) ｜ [除錯好習慣](#area-7)

<a id="area-1"></a>

## Apps Script 一般問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| `TypeError: Cannot read properties of null` | 工作表名稱打錯，找不到工作表 | 檢查 `getSheetByName()` 的名稱與實際分頁名稱 |
| 出現「需要授權」或「這個應用程式未經驗證」 | 第一次使用某個服務 | 點「進階 → 前往（不安全）」完成授權（僅限自己的程式） |
| 觸發器沒有執行 | 觸發器未建立、或執行失敗 | 到左側「觸發條件」與「執行項目」查看記錄 |
| `ReferenceError: … is not defined` | 函式或變數名稱打錯，或前面章節的函式還沒寫 | 看訊息中的名稱，在專案中搜尋它。找不到時，回到教那個函式的章節，請 AI 補上 |
| `SyntaxError: Identifier '…' has already been declared` | 同一個名稱出現在兩個檔案，常見於自己的練習檔與參考程式並存 | 刪除其中一個檔案，再儲存或上傳 |
| 儲存時出現 `SyntaxError` | 複製時少了括號，或把說明文字一起貼上 | 只貼程式碼區塊內的文字，重新貼一次 |
| `Cannot call SpreadsheetApp.getUi() from this context` | 由觸發器或獨立專案執行需要對話框的函式 | 回到試算表，從選單執行 |
| 選單沒有出現 | 試算表還沒重新整理，或 `onOpen` 有錯誤 | 重新整理試算表並稍等。仍沒有時，在編輯器執行 `onOpen` 看錯誤 |
| 函式清單找不到新函式 | 尚未儲存，或上傳後編輯器沒有重新整理 | 儲存後再看，用 clasp 上傳時重新整理編輯器 |
| 執行超過時間上限 | 一格一格讀寫、資料太多 | 改用 `getValues()` / `setValues()` 批次處理 |
| 寄信失敗 | 超過每日寄信配額 | 執行 `console.log(MailApp.getRemainingDailyQuota())` 查看剩餘封數，減少數量或分天寄送 |

<a id="area-2"></a>

## 網頁應用程式（Web App）問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 修改程式後網址仍是舊結果 | 沒有建立新版本 | 「部署 → 管理部署作業 → 編輯 → 版本：新版本 → 部署」。不要選「新增部署作業」，否則網址會改變 |
| 前端出現跨來源資源共用（CORS）錯誤 | 提交請求（POST）使用 `application/json` 觸發預檢請求 | 改用 `text/plain` 傳送 JavaScript 物件表示法（JSON）字串 |
| `hello` 成功但 `list` 讀取不到試算表 | 未記錄試算表 ID，或部署版本仍使用舊資料層 | 在綁定的編輯器執行 `saveCourseSpreadsheetId`，重新部署後以 `/exec?action=list` 驗收 |
| 回應是超文字標記語言（HTML）登入頁而不是 JSON | 存取權未設為「所有人」 | 重新檢查部署的存取權設定 |

### 更新既有專案的試算表設定

更新下表中專案已有的檔案。有取代版本時，以目前單元要求的版本為準。

| 來源 | 需要更新的檔案 |
|------|---------------|
| 「Web App 與 API 基礎」 | `00-setup.gs`、`02-events-service.gs`。若專案仍停在「Web App 與 API 基礎」，也更新 `03-api.gs` 的模擬測試 |
| 「LINE 訂便當」 | `02-webhook.gs`、`06-users.gs`、`08-lunch-service.gs` |
| 「LINE 智慧客服」 | `01-knowledge.gs`、`05-chat-log.gs` |
| 目前單元（08 或 09） | 各自版本的 `00-line-setup.gs` |

從原本的試算表開啟 Apps Script，執行 `saveCourseSpreadsheetId`。它只更新指令碼屬性。接著部署新版本，再用 `/exec?action=list` 確認原有活動仍可讀取。

<a id="area-3"></a>

## Gemini API 問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 400 且訊息提到 API key、401、403 | 金鑰錯誤或未設定 | 檢查指令碼屬性 `GEMINI_API_KEY` |
| 404 | 模型名稱已更新或拼錯 | 到 [Gemini 模型清單](https://ai.google.dev/gemini-api/docs/models) 確認目前可用的模型名稱 |
| 429 | 超過免費額度或請求太頻繁 | 稍後再試、降低頻率 |
| 500 / 503 | Gemini 暫時忙碌 | 共用模組會自動重試。仍失敗時，過幾分鐘再執行 |

<a id="area-4"></a>

## LINE 機器人問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 教學帳號傳訊息沒有反應 | Worker 驗簽失敗、網址錯誤或未部署新版本 | 先執行 `simulateList`，再檢查 Worker 與 Google Apps Script（GAS）的 `LINE_RELAY_TOKEN` 與 Developers Console 的「Use webhook」 |
| 機器人回了預設訊息 | 官方帳號的自動回應未關閉 | 在 LINE Official Account Manager 關閉自動回應 |
| 教學事件通知（Webhook）的 Verify 顯示 302 或逾時 | Apps Script 的文字回應可能轉址 | 對照 LINE 後台和 Apps Script「執行項目」，必要時用 `simulateList` 繼續練習。正式入口須通過 Verify |
| `Invalid reply token` | replyToken 已使用過或逾時 | 每個 replyToken 只回覆一次，處理太久時改用 Push |
| 推播失敗 | 超過當月訊息則數 | 查看官方帳號方案與用量 |
| 不確定 LINE 有沒有送到程式 | — | 看「LINE紀錄」工作表：沒有紀錄＝Webhook 設定或部署問題；有紀錄但沒回覆＝看備註欄的錯誤（「LINE 訂便當」） |
| 人工智慧（AI）客服一直回「暫時無法回答」 | Gemini 金鑰、額度或部署版本 | 看「對話紀錄」AI回答欄的錯誤訊息（「LINE 智慧客服」） |
| Apps Script 不允許新增同名檔案 | 不同單元的檔案同名 | 同一個功能只留一份檔案；「LINE 訂便當」起 LINE 的設定檔名為 `00-line-setup.gs` |

<a id="area-5"></a>

## 電腦工具與網站問題

執行 `npm`、`npx clasp` 時出錯，先確認終端機在專案資料夾，例如 `unit02`，再查下表：

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 找不到 `node`、`npm` 或 `npx` | 安裝後還沒重新開啟終端機（Terminal） | 完全關閉終端機與 AI 工具再開啟，仍找不到就重新安裝 Node.js |
| `User has not enabled the Apps Script API` | 上傳權限沒有開啟 | 到 `script.google.com` 首頁的「設定」開啟，等幾分鐘再試 |
| `No credentials found.` 或 `invalid_grant` | 還沒登入，或登入超過 7 天 | 執行 `npx clasp login --creds ../clasp-creds.json`。`lunch/gas` 這類兩層的資料夾，`../` 改成 `../../` |
| `Need to install the following packages` | 這個資料夾沒有安裝工具 | 輸入 `n` 取消，切到專案資料夾。裡面沒有 `node_modules` 時，執行 `npm install` |
| `Project settings not found` | 資料夾裡沒有 `.clasp.json` | 確認終端機的位置，再檢查檔名最前面有一個點 |
| `Invalid script ID` | 指令碼 ID 填錯 | 到「⚙️ 專案設定」重新複製 |
| `EJSONPARSE` | 設定檔少了逗號，或引號變成全形 | 和章節列出的完整內容逐行比對 |
| `Script is already up to date.`，線上卻沒有更新 | 檔案沒有存檔，或改到別的資料夾 | 存檔後再執行 `npx clasp push` |
| 新增的程式沒有上傳 | 檔案放在 `gs` 資料夾外面 | 移進專案的 `gs` 資料夾，再執行 `npx clasp push` |
| 上傳時說檔名重複 | 有同名的 `.js` 和 `.gs` | 保留正確的 `.gs`，刪除 `.js` |

執行 `npx wrangler` 或網站沒有資料，看[依順序找出問題](../網站設計與部署/建立型錄網站/依順序找出問題.md)

<a id="area-6"></a>

## 動手做｜從一則錯誤訊息找到原因

1. 在「程式入門練習」的 Apps Script 新增檔案，貼上下列程式並儲存。

   ```javascript
   function demoFindError() {
     const sheet = SpreadsheetApp.getActiveSpreadsheet()
       .getSheetByName('不存在的工作表');
     console.log(sheet.getName());
   }
   ```

2. 執行 `demoFindError`。這次**應該出現錯誤**，訊息類似 `TypeError: Cannot read properties of null (reading 'getName')`，後面有檔名與行號。
3. 依下表拆解訊息。

   | 訊息中的文字 | 意思 |
   |------|------|
   | `TypeError` | 用錯了資料的種類 |
   | `of null` | 前面那個東西是空的，這裡是 `sheet` |
   | `reading 'getName'` | 出錯時正要使用 `getName` |
   | 檔名後的數字 | 第幾行出錯，再往前找 `sheet` 是怎麼來的 |

4. 把「不存在的工作表」改成試算表下方真正的分頁名稱，再執行一次，應印出該名稱。
5. 確認後刪除這個檔案。

<a id="area-7"></a>

## 除錯好習慣

1. 用 `console.log()` 印出中間資料
2. 到「執行項目」查看每次執行的記錄與錯誤
3. 把**完整錯誤訊息與行號**交給 AI
4. 一次只改一個地方，改完立即測試
5. 會寄信、推播或刪除資料的程式出錯時，先停止重跑，確認哪些動作已經完成
