# 單元 10 練習答案

## A. 系統理解

**A1.**
```
網頁 fetch POST（text/plain）→ doPost → handleRequest → ROUTES.POST.register
→ registerForEvent：validateRegistration → 取得鎖 → readEvents（檢查名額）→ readRegistrations（檢查重複）
  → appendRow 寫入「報名」→ changeRegisteredCount 更新「活動」→ 釋放鎖
→ sendConfirmation → MailApp 寄出確認信
→ 回傳 { ok: true, data: 報名結果 } → 網頁顯示報名編號
```

**A2.** 報名本來就是讓任何人使用的功能，前端必須能直接呼叫，而**前端放不了祕密**（單元 07）。取消雖然公開，但需要報名編號 + 電子郵件（Email）兩者都正確。報名名單包含所有人的姓名與 Email，屬於個資，只能讓管理者看，所以需要金鑰，並且只從 Cloudflare Worker呼叫。

**A3.** `LockService.getScriptLock()` 讓同一時間只有一個報名在執行：第一個人拿到鎖、檢查名額、寫入、釋放；第二個人等到鎖釋放後才檢查，這時名額已經是 0，就會得到「已額滿」。寄信需要比較久的時間，放在鎖裡面會讓其他人排隊等待，甚至等太久而失敗；而且寄信不會影響名額，所以放在鎖外面。

**A4.** 用「綁定」把兩邊連起來：網頁報名時記錄 Email，使用者在 LINE 傳「綁定 報名編號 Email」，程式把 LINE userId 寫進那筆報名。要兩者都正確，是因為只有報名的本人（收到確認信的人）才同時知道報名編號和 Email。只用報名編號的話，別人猜到 R0001、R0002 就能綁定別人的報名，進而查看或取消。

**A5.** 取消是不可逆的動作，而且很容易誤觸（例如複製貼上錯誤）。二次確認可以避免誤操作。這和單元 06、09 的「人在迴圈中」是同樣的精神：重要的動作要再確認一次。

**A6.** 「已提醒」記錄這筆報名是否已經提醒過，以及用了哪個管道。拿掉的話，只要同一天執行兩次（例如手動測試後觸發器又執行），使用者就會收到兩次提醒。這是單元 03 寄送狀態欄位的應用。

**A7.**

| 單元 | 在本專案中的用途 |
|------|---------------|
| 02 | 試算表批次讀寫、依標題找欄位 |
| 03 | 確認信、提醒信、日曆連結 |
| 04 | 時間觸發器：每日彙整、活動提醒；LockService |
| 05 | 網頁應用程式（Web App）應用程式介面（API）、ROUTES、text/plain、指令碼屬性 |
| 06 | Gemini 共用模組：人工智慧（AI）客服、活動介紹 |
| 07 | Antigravity App 報名頁與管理頁、環境變數與伺服器端轉送 |
| 08 | LINE 指令、推播提醒、使用者名單 |
| 09 | AI 客服依據知識庫回答報名問題 |

## B. 測試

依實際情況記錄。值得補充的情境：
- 取消後用同一個 Email 再報名（應該成功）
- 綁定時 Email 大小寫不同（應該成功，因為程式都轉成小寫）
- 在 LINE 取消別人的報名（應該失敗）
- 同一天手動執行兩次提醒（第二次應該是 0 位）
- 活動網址帶錯誤的 `?event=E999`（不應該出錯）

## C. 延伸挑戰

完整程式：[answers-unit10.gs](./answers-unit10.gs)，檔案開頭有整合方式。

**C1.** 先嘗試一般報名，錯誤訊息包含「已額滿」時改為登記「候補」。取消時呼叫 `promoteWaitlist`，在鎖中找出最早的候補（工作表由上往下的第一筆），改為「已報名」、已報名人數 +1，並通知。注意：取消「候補」本身不影響已報名人數。

**C2.** 用 `ensureRegColumn('簽到時間')` 在報名工作表最後加一欄。比對活動日期與今天的日期，只有當天可以簽到；已經有簽到時間就回覆「已經簽到過」。

**C3.** 用「已寄問卷」欄避免重複寄送。每天執行一次，找出「昨天」的活動。問卷回覆在表單連結的試算表中，可以把單元 06 的 `analyzeFeedback` 的工作表名稱改成問卷回覆的工作表。

**C4.** 在 Apps Script 新增需要金鑰的提交請求（POST） action（例如 `attendance`），統計每個活動的「已報名」與「有簽到時間」的筆數；請 Antigravity App 在 Worker src/index.js 新增伺服器端路由轉送，管理頁呼叫該路由。

**C5.** 參考單元 06 的 `generateInsightReport`，把統計數字組成提示詞，用 `askGemini` 產生報告，再用 `DocumentApp.create()` 建立文件寫入內容。報告是**草稿**，由管理者修改後才對外使用。

**C6.** 防護方式：
1. **檢查重複**：同一個 Email 不能重複報名（本專案已實作）
2. **限制頻率**：用 `CacheService` 記錄每個 Email 最近一次報名的時間，1 分鐘內只能報名一次
3. **蜜罐欄位**：表單中放一個使用者看不到的欄位，真人不會填，機器人常會全部填滿；有值就拒絕
4. **人機驗證**：使用 reCAPTCHA 等服務（需要伺服器端驗證，較進階）
5. **監控**：每日彙整中，報名數突然暴增就要注意

頻率限制範例：
```javascript
function checkRateLimit(email) {
  const cache = CacheService.getScriptCache();
  const key = 'reg_' + email;
  if (cache.get(key)) throw new Error('操作太頻繁，請 1 分鐘後再試');
  cache.put(key, '1', 60);
}
// 在 registerForEvent 的 validateRegistration 之後呼叫 checkRateLimit(input.email)
```
