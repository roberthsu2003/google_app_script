# 提示詞 03：對話記憶與對話紀錄

> 「LINE 智慧客服」、「設備報修系統」都會用到這兩個檔案。先用人工智慧（AI）工具開啟 `gas-course`，把【專案資料夾】換成目前的資料夾，例如 `lunch/gas` 或 `repair/gas`。

> 資料夾裡已經有同名檔案時，不要再建立一份，函式會重複。

## 第 1 步：保存對話與紀錄

Gemini 不會記得上一句話，所以要自己保存最近的對話。它的回答也可能有錯，所以每一題都要留下紀錄，讓真人核對。

```text
我要做 LINE 的 AI 客服，
需要記住最近的對話，也要留下紀錄讓總務核對。

請先看【專案資料夾】現有的檔案，
直接使用裡面的函式，再新增兩個檔案。

【02-memory.gs】用 CacheService 存對話
1. getHistory(userId)：回傳這個人的對話，
   格式是 [{ role: 'user' 或 'model', text }]，
   沒有就回傳空陣列
2. saveTurn(userId, question, answer)：
   存一問一答，只留最近 5 輪，保存 30 分鐘
3. clearHistory(userId)：清除這個人的對話
每個人要分開存，不可以混在一起

【05-chat-log.gs】
1. 常數 LOG_SHEET：對話紀錄
   常數 LOG_HEADER：時間、userId、顯示名稱、
   問題、意圖、AI回答、需要真人、
   真人回覆、處理狀態
2. getLogSheet()：取得工作表，沒有就建立
3. getDisplayName(userId)：
   從 getUserSheet() 找名稱，沒有就空白
4. logChat(userId, question, result, review)
   - result 有回答、意圖、需要真人
   - 新增一列，並回傳是第幾列
   - 需要真人時填「是」，否則空白
   - review 是 true 或需要真人時，
     處理狀態填「待處理」，否則空白
5. requestHuman(userId, question, row)
   - 沒有 row 就先用 logChat 記一筆，
     意圖是「其他」，需要真人是 true
   - 推播通知管理員，告訴他是哪個問題、第幾列。
     他的 userId 在指令碼屬性 ADMIN_USER_ID
   - 沒有設定管理員，或使用者是 U_TEST_USER，
     只印在執行記錄，不要推播
   - 通知失敗只記錄，不要讓程式停下來

其他檔案不要動，也不要執行 clasp push，
我檢查後會自己上傳。
請加上繁體中文註解。
```

**自己核對**　上傳前確認：

- [ ] 快取的名稱包含 `userId`，兩個人才不會共用記憶
- [ ] `requestHuman` 遇到 `U_TEST_USER` 時不會推播

## 第 2 步：送出真人回覆與改進知識庫

草稿要由真人看過才能送出，答不出來的問題也要整理回知識庫。先完成 AI 客服，確認「對話紀錄」有資料，再貼上這段提示詞。

```text
AI 客服的草稿都記在「對話紀錄」了，
我想讓總務看過以後，直接從試算表回覆同事，
也想知道知識庫還缺少哪些問答。

請修改 【專案資料夾】/05-chat-log.gs，加上兩個函式：

1. sendHumanReply()
   - 要先選取「對話紀錄」的一列，
     不是這張工作表或選到標題列，就提醒我
   - 「真人回覆」空白時不要送出
   - 已經是「已回覆」時，先問我要不要再傳一次
   - userId 是 U_TEST_USER 時，只顯示
     「這是模擬紀錄，不會送出訊息」
   - 用 linePush 傳出問題和「真人回覆」，
     不是傳「AI回答」
   - 成功才把處理狀態改成「已回覆」，
     用 saveTurn 記住，並顯示「已傳送給使用者」
   - 失敗時顯示「沒有送出」和原因，狀態不變
2. suggestFaqFromLogs()
   - 找出「需要真人」是「是」的問題，
     沒有就顯示「沒有需要真人的紀錄」
   - 用 askGeminiJson 整理成
     類別、問題、答案，相似的合併成一則
   - 有真人回覆的，用它當答案。沒有的寫
     「（請管理者填寫）」，不要自己編
   - 只送出問題和真人回覆，不要送姓名和 userId
   - 清空「知識庫建議」工作表再寫入，
     不要動到「知識庫」，最後用 showLineResult
     顯示「已產生 N 則建議」

原本的函式不要改。
其他檔案不要動，也不要執行 clasp push，
我檢查後會自己上傳。
請加上繁體中文註解。
```

**自己核對**　`sendHumanReply` 傳出的是「真人回覆」欄，而且狀態在 `linePush` 成功**之後**才改。

📄 做不出來時，對照完成檔：[`02-memory.gs`](../code/02-memory.gs)、[`05-chat-log.gs`](../code/05-chat-log.gs)
