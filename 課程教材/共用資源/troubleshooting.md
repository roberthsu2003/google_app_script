# 常見錯誤與除錯

## Apps Script 一般問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| `TypeError: Cannot read properties of null` | 工作表名稱打錯，找不到工作表 | 檢查 `getSheetByName()` 的名稱與實際分頁名稱 |
| 出現「需要授權」或「這個應用程式未經驗證」 | 第一次使用某個服務 | 點「進階 → 前往（不安全）」完成授權（僅限自己的程式） |
| 觸發器沒有執行 | 觸發器未建立、或執行失敗 | 到左側「觸發條件」與「執行項目」查看記錄 |
| 執行超過時間上限 | 一格一格讀寫、資料太多 | 改用 `getValues()` / `setValues()` 批次處理 |
| 寄信失敗 | 超過每日寄信配額 | 減少寄送數量，或分天寄送 |

## 網頁應用程式（Web App）問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 修改程式後網址仍是舊結果 | 沒有建立新版本 | 「管理部署作業 → 編輯 → 版本：新版本」 |
| 前端出現跨來源資源共用（CORS）錯誤 | 提交請求（POST）使用 `application/json` 觸發預檢請求 | 改用 `text/plain` 傳送 JavaScript 物件表示法（JSON）字串 |
| `hello` 成功但 `list` 讀取不到試算表 | 未記錄試算表 ID，或部署版本仍使用舊資料層 | 在綁定的編輯器執行 `saveCourseSpreadsheetId`，重新部署後以 `/exec?action=list` 驗收 |
| 回應是超文字標記語言（HTML）登入頁而不是 JSON | 存取權未設為「所有人」 | 重新檢查部署的存取權設定 |

### 更新既有專案的試算表設定

更新下表中專案已有的檔案。有取代版本時，以目前單元要求的版本為準。

| 來源 | 需要更新的檔案 |
|------|---------------|
| 單元 05 | `00-setup.gs`、`02-events-service.gs`。若專案仍停在單元 05，也更新 `03-api.gs` 的模擬測試 |
| 單元 08 | `02-webhook.gs`、`06-users.gs` |
| 單元 09 | `01-knowledge.gs`、`05-chat-log.gs` |
| 單元 10 | `10-registration.gs` |
| 目前單元（08、09 或 10） | 各自版本的 `00-line-setup.gs` |

從原本的試算表開啟 Apps Script，執行 `saveCourseSpreadsheetId`。它只更新指令碼屬性。接著部署新版本，再用 `/exec?action=list` 確認原有活動仍可讀取。

## Gemini API 問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 401 / 403 | 金鑰錯誤或未設定 | 檢查指令碼屬性 `GEMINI_API_KEY` |
| 404 | 模型名稱已更新或拼錯 | 到 [Gemini 模型清單](https://ai.google.dev/gemini-api/docs/models) 確認目前可用的模型名稱 |
| 429 | 超過免費額度或請求太頻繁 | 稍後再試、降低頻率 |

## LINE 機器人問題

| 症狀 | 可能原因 | 處理方式 |
|------|---------|---------|
| 教學帳號傳訊息沒有反應 | Worker 驗簽失敗、網址錯誤或未部署新版本 | 先執行 `simulateList`，再檢查Worker 與 Google Apps Script（GAS）的 `LINE_RELAY_TOKEN` 與 Developers Console 的「Use webhook」 |
| 機器人回了預設訊息 | 官方帳號的自動回應未關閉 | 在 LINE Official Account Manager 關閉自動回應 |
| 教學事件通知（Webhook）的 Verify 顯示 302 或逾時 | Apps Script 的文字回應可能轉址 | 對照 LINE 後台和 Apps Script「執行項目」，必要時用 `simulateList` 繼續練習。正式入口須通過 Verify |
| `Invalid reply token` | replyToken 已使用過或逾時 | 每個 replyToken 只回覆一次，處理太久時改用 Push |
| 推播失敗 | 超過當月訊息則數 | 查看官方帳號方案與用量 |
| 不確定 LINE 有沒有送到程式 | — | 看「LINE紀錄」工作表：沒有紀錄＝Webhook 設定或部署問題；有紀錄但沒回覆＝看備註欄的錯誤（單元 08） |
| 人工智慧（AI）客服一直回「暫時無法回答」 | Gemini 金鑰、額度或部署版本 | 看「對話紀錄」AI回答欄的錯誤訊息（單元 09） |
| Apps Script 不允許新增同名檔案 | 不同單元的檔案同名 | 依單元 README 的檔案表「取代」或「新增」；單元 08 起 LINE 的設定檔名為 `00-line-setup.gs` |

## 除錯好習慣

1. 用 `console.log()` 印出中間資料
2. 到「執行項目」查看每次執行的記錄與錯誤
3. 把**完整錯誤訊息與行號**交給 AI
4. 一次只改一個地方，改完立即測試
