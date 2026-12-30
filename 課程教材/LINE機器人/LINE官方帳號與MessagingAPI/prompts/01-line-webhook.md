# 提示詞 01：LINE 共用模組

> 「LINE 訂便當」、「設備報修系統」都會用到這三個檔案。先用人工智慧（AI）工具開啟 `gas-course`，把【專案資料夾】換成目前的資料夾，例如 `lunch/gas` 或 `repair/gas`。

> 資料夾裡已經有同名檔案時，不要再建立一份，函式會重複。

## 第 1 步：傳送訊息

每次傳 LINE 訊息都要附上權杖（Token）、整理格式、處理錯誤。把這些寫成共用函式，其他程式只要決定說什麼。

🎯 **目的**　把傳送 LINE 訊息的功能寫成共用程式。其他程式只要決定傳給誰、說什麼。

```text
我要用 Google Apps Script 做 LINE 機器人，
想先把傳訊息的部分寫好，讓其他程式一起使用。

請在【專案資料夾】新增檔案 01-line.gs。
LINE 的網址開頭是 https://api.line.me/v2/bot
Token 從指令碼屬性 LINE_TOKEN 讀取，
沒有設定時說明要先設定 LINE Token。

請寫這些函式：
1. textMessage(text, quickReplies)：
   做出一則文字訊息，最多 5000 字。
   quickReplies 是按鈕文字的陣列，
   按下去等於傳出那段文字，
   最多 13 個，按鈕上最多顯示 20 個字
2. lineReply(replyToken, messages)：
   回覆訊息，用 /message/reply。
   messages 可以是文字、一則訊息或陣列，
   最多傳 5 則。
   replyToken 是 'TEST' 時不要連到 LINE：
   印出「【模擬回覆】」和內容的 JSON，
   並把文字（沒有文字就用 altText）
   存到全域變數 lastTestReply
3. linePush(userId, messages)：
   主動推播，用 /message/push
4. lineLoading(userId, seconds)：
   顯示輸入中的動畫，用 /chat/loading/start。
   失敗只記錄，不要讓程式停下來
5. lineGetProfile(userId)：查名稱，用 /profile/。
   查不到時 displayName 給空白
6. lineGetBotInfo()：查機器人自己，用 /info
7. lineQuota()：用 /message/quota
   和 /message/quota/consumption，
   回傳 { 類型, 上限, 本月已用 }
8. showLineResult(message)：印在執行記錄，
   也用 toast 顯示在試算表右下角。
   觸發器執行時沒有開啟試算表，不可以出錯

LINE 回傳錯誤時，請改成看得懂的繁體中文：
- 400 而且和 reply token 有關：
  開頭寫「replyToken 無效」
- 401：LINE_TOKEN 無效
- 404：找不到對象，可能封鎖了官方帳號
- 429：推播額度已用完或太頻繁

不要印出 Token，其他檔案不要動，
也不要執行 clasp push，我檢查後會自己上傳。
請加上繁體中文註解。
```

**自己核對**　上傳前確認：

- [ ] `replyToken === 'TEST'` 的檢查在連線**之前**，而且會 `return`
- [ ] 程式裡沒有 Token，只有讀取 `LINE_TOKEN` 的程式

## 第 2 步：接收訊息與記錄使用者

有人傳訊息時，LINE 會把內容送到你的程式。這一步負責確認來源、留下紀錄，再依照事件類型處理。

🎯 **目的**　讓程式能接收 LINE 送來的訊息，先確認來源可信，再記錄使用者並處理內容。

```text
傳送訊息的 01-line.gs 寫好了，
接下來要接收 LINE 送來的事件。

請在【專案資料夾】新增兩個檔案，
試算表一律用 getCourseSpreadsheet() 開啟，
這個函式寫在其他檔案，直接使用就好。

【02-webhook.gs】
1. handleLineWebhook(body)
   先確認訊息可以相信，不符合就回傳文字 ignored：
   - 指令碼屬性有 LINE_RELAY_TOKEN 時，
     body.relayToken 一定要和它一樣
   - 沒有 LINE_RELAY_TOKEN 時，只有
     LINE_LAB_WEBHOOK_ENABLED 是 true 才接受
   - body.destination 要和 LINE_BOT_USER_ID 一樣，
     沒有設定也不接受
   通過後逐一處理 body.events：
   先用 logLineEvent 記錄，再交給 handleLineEvent。
   一個事件出錯，記錄原因後繼續處理下一個。
   最後用 ContentService 回傳文字 OK
2. handleLineEvent(event)
   - follow（加好友）：用 upsertUser 記錄，
     狀態是「好友」，再回覆 welcomeMessage()
   - unfollow（封鎖）：狀態改「已封鎖」，
     訂閱清空。這個事件不能回覆
   - message：更新最後互動的時間。
     文字交給 handleTextMessage(event, 文字)，
     前後空白先去掉。其他類型回覆
     「目前只看得懂文字訊息喔！」，
     並附上 MAIN_MENU 按鈕
   welcomeMessage、handleTextMessage 和 MAIN_MENU
   會寫在指令的檔案，這裡直接使用
3. logLineEvent(event, note)
   寫到「LINE紀錄」工作表，沒有就建立，欄位是
   時間、事件、使用者、內容、備註
4. simulateText(text)：假裝有人傳訊息，
   replyToken 用 'TEST'，userId 用 'U_TEST_USER'
5. simulateFollow()：假裝有人加好友
6. showSimulation()：用 showLineResult 顯示
   「模擬完成，沒有送出訊息。回覆：」
   和 lastTestReply

【06-users.gs】
1. upsertUser(userId, fields)
   「使用者」工作表沒有就建立，欄位是：
   userId、顯示名稱、加入時間、狀態、
   訂閱、最後互動
   - 沒有這個人就新增一列，
     名稱用 lineGetProfile 查詢
   - U_TEST_USER 的名稱用「測試使用者」，
     不要連到 LINE
   - 已經有這個人，就更新 fields 的欄位
     和最後互動的時間
2. getSubscribers()：回傳狀態是「好友」、
   訂閱是「是」的人，
   每筆有 userId 和顯示名稱，不含 U_TEST_USER
3. getUserSheet()：取得「使用者」工作表

其他檔案不要動，也不要執行 clasp push。
請加上繁體中文註解。
```

**自己核對**　上傳前確認：

- [ ] `handleLineWebhook` 先檢查 `relayToken`，再處理事件
- [ ] `simulateText` 用的是 `'TEST'` 和 `'U_TEST_USER'`

📄 做不出來時，對照完成檔：[`01-line.gs`](../code/01-line.gs)、[`02-webhook.gs`](../code/02-webhook.gs)、[`06-users.gs`](../code/06-users.gs)
