# 提示詞 01：LINE 共用模組

> 「LINE 訂便當」、「設備報修系統」都會用到這三個檔案。先用人工智慧（AI）工具開啟 `gas-course`，把【專案資料夾】換成目前的資料夾，例如 `lunch/gas` 或 `repair/gas`。

> `gs` 資料夾裡已經有同名檔案時，不要再建立一份，函式會重複。

## 第 1 步：傳送訊息

每次傳 LINE 訊息都要附上權杖（Token）、整理格式、處理錯誤。把這些寫成共用函式，其他程式只要決定說什麼。

🎯 **目的**　把傳送 LINE 訊息的功能寫成共用程式。其他程式只要決定傳給誰、說什麼。

```text
我要用 Google Apps Script 做 LINE 機器人，
想先把傳訊息的部分寫好，讓其他程式一起使用。

請在【專案資料夾】/gs 新增檔案 01-line.gs。
寫之前先看這個資料夾現有的檔案，
已經有程式在用下面的函式時，要接得上。
LINE 的連線方式，請先看官方文件：
https://developers.line.biz/en/reference/messaging-api/

請寫這些函式，名稱要照著取，其他程式會用到：
1. textMessage：做出一則文字訊息。
   需要時可以附上按鈕，按下去等於傳出那段文字
2. lineReply：用 replyToken 回覆訊息，
   可以給它一段文字、一則訊息或好幾則訊息。
   replyToken 是 TEST 時表示我在測試，
   不要連到 LINE，只印出「【模擬回覆】」和內容，
   並把文字記在 lastTestReply，讓其他程式看得到
3. linePush：主動傳訊息給某個 userId
4. lineLoading：在對方的手機顯示輸入中的動畫，
   失敗時不要影響後面的程式
5. lineGetProfile：用 userId 查顯示名稱，
   查不到就留空白
6. lineGetBotInfo：查機器人自己的資料
7. lineQuota：查類型、上限和本月已用
8. showLineResult：把訊息印在執行記錄，
   也顯示在試算表右下角。
   自動執行時沒有人開著試算表，也不可以出錯

訊息太長或按鈕太多時，要符合 LINE 的限制，
不可以因此傳送失敗。

LINE 說有錯誤時，請改成看得懂的繁體中文：
- 回覆的時間過了：開頭寫「replyToken 無效」
- Token 不對：LINE_TOKEN 無效
- 找不到對象：可能封鎖了官方帳號
- 傳太多：推播額度已用完或太頻繁

Token 從指令碼屬性 LINE_TOKEN 讀取，
還沒設定時提醒我先設定 LINE Token。
Token 不可以寫在程式裡，也不要印出來。

其他檔案不要動，也不要上傳，我檢查後會自己來。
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
接下來要接收 LINE 送來的訊息，並記住使用者。

請先看【專案資料夾】/gs 現有的檔案，直接使用裡面的函式，
再到【專案資料夾】/gs 新增兩個檔案。名稱要照著取，其他程式會用到。

【02-webhook.gs】接收訊息
1. handleLineWebhook：處理 LINE 送來的內容
   - 先確認可以相信，不能相信就只回傳文字 ignored：
     平常要附上和指令碼屬性 LINE_RELAY_TOKEN
     一樣的憑證，憑證放在 relayToken。
     還沒設定憑證時，只有我把
     LINE_LAB_WEBHOOK_ENABLED 設成 true 才接受
   - 收件的機器人要和 LINE_BOT_USER_ID 一樣，
     沒有設定也不接受
   - 一次可能送來好幾則，其中一則出錯時，
     記下原因，繼續處理其他的
   - 全部處理完，回傳文字 OK
2. handleLineEvent：處理一則事件
   - 有人加好友：記成「好友」，回覆歡迎詞
   - 有人封鎖：記成「已封鎖」，取消他的訂閱，
     這時候不能回覆
   - 收到文字：更新最後互動的時間，
     再交給 handleTextMessage 處理
   - 收到貼圖或照片：回覆
     「目前只看得懂文字訊息喔！」，並附上選單按鈕
   歡迎詞 welcomeMessage、handleTextMessage
   和選單按鈕 MAIN_MENU 會寫在另一個檔案
3. logLineEvent：每收到一則，
   就在「LINE紀錄」工作表加一列，欄位是
   時間、事件、使用者、內容、備註
4. simulateText：假裝有人傳文字，
   replyToken 用 TEST，userId 用 U_TEST_USER
5. simulateFollow：假裝有人加好友
6. showSimulation：用 showLineResult 顯示
   「模擬完成，沒有送出訊息。回覆：」
   和機器人剛才的回覆

【06-users.gs】記住使用者
1. upsertUser：新增或更新一個人
   - 放在「使用者」工作表，欄位是
     userId、顯示名稱、加入時間、狀態、
     訂閱、最後互動
   - 沒有這個人就新增，並向 LINE 查他的名稱。
     U_TEST_USER 是測試帳號，名稱用「測試使用者」，
     不要連到 LINE
   - 已經有這個人，就更新資料，不要多出一列
2. getSubscribers：列出要收到推播的人，
   狀態是「好友」而且訂閱是「是」，
   每個人都要有 userId 和顯示名稱。
   不要包含 U_TEST_USER
3. getUserSheet：找到「使用者」工作表

工作表還沒有時，請自動建立。
接收訊息時沒有人開著試算表，
請用現有的 getCourseSpreadsheet 打開。

其他檔案不要動，也不要上傳。
請加上繁體中文註解。
```

**自己核對**　上傳前確認：

- [ ] `handleLineWebhook` 先檢查 `relayToken`，再處理事件
- [ ] `simulateText` 用的是 `'TEST'` 和 `'U_TEST_USER'`

📄 做不出來時，對照完成檔：[`01-line.gs`](../code/01-line.gs)、[`02-webhook.gs`](../code/02-webhook.gs)、[`06-users.gs`](../code/06-users.gs)
