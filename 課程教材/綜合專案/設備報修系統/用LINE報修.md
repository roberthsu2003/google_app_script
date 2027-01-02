[課程總覽](../../../README.md) › [設備報修系統](./README.md) › 用 LINE 報修

# 用 LINE 報修

**本章導覽** ｜ [請 AI 加上 LINE 入口](#area-code) ｜ [接上 LINE 帳號](#area-1) ｜ [用手機報修](#area-2) ｜ [綁定網頁的報修](#area-3) ｜ [動手做｜核對綁定的條件](#area-4) ｜ [動手做｜先猜，再弄壞](#area-break)

**工作資料夾**　`repair/web`、`repair/gas`　這一章兩個都會修改，在 `gas-course/AGENTS.md` 把兩個都寫上。

同事站在壞掉的印表機前面，拿出手機傳一句話就能報修，修好了也會收到通知。這一章把 LINE 接到同一套報修規則。

沒有 LINE 測試帳號時，可以用「模擬測試 → 自己輸入訊息」完成大部分的練習。

這一章不新增檔案，只修改下圖有底色的三個檔案。

![〈用 LINE 報修〉完成後的資料夾：修改 index.js、worker.test.js 與 10-setup.gs，機密存在 Cloudflare 和指令碼屬性](../../共用資源/diagrams/repair-line-folders.svg)

**先懂原理：每個窗口怎麼確認你是誰**

規則只有一套，但每個窗口確認身分的方法不同：

![四個入口各自核對身分，再交給同一套報修規則，寫入同一張試算表](../../共用資源/diagrams/repair-gates.svg)

LINE 的訊息要通過三關，每一關回答不同的問題：

| 關卡 | 在哪裡檢查 | 回答的問題 | 像什麼 |
| --- | --- | --- | --- |
| 簽章 | Worker | 真的來自 LINE，中途沒被改過嗎？ | 信封上的封條 |
| 轉送憑證 | Apps Script | 真的由你的 Worker 送來嗎？ | 公司內部的通行證 |
| userId | 報修規則 | 這筆報修是他的嗎？ | 登記簿上的名字 |

前兩關確認信的來源，第三關才確認能看哪一筆。少了任何一關，其他兩關都不能代替它。

<a id="area-code"></a>

## 請 AI 加上 LINE 入口

LINE 的指令〈建立試算表與報修規則〉已經寫好，還少了網路上的入口。任何人都能傳假訊息到你的網址，所以 Worker 要核對簽章，確認真的來自 LINE 才轉送。

📘 **要學的觀念**

- **簽章**　LINE 用只有你們知道的密碼替內容蓋章，內容改一個字就對不上
- **兩道關卡**　Worker 核對簽章，Apps Script 再核對 Worker 附上的憑證
- **同一套規則**　LINE 進來後，仍交給原本的報修規則處理

1. 在人工智慧（AI）工具貼上下列提示詞（Prompt）：

   🎯 **目的**　把 LINE 接上報修系統。訊息要先通過來源檢查，才會交給報修規則處理。

   ```text
   我要讓報修網站也能接收 LINE 的訊息。
   任何人都能傳假訊息到我的網址，
   所以要先確認真的來自 LINE，才交給 Apps Script。
   確認的方法請看官方文件：
   https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/

   LINE 會用 POST 把訊息送到 /api/line，收到時：
   - 沒有簽章，或內容被改過一個字：
     回答 401，不可以轉送
   - 簽章正確，但內容不是 LINE 的格式：回答 400
   - 都正確才轉給 Apps Script。
     原本的 destination 和 events 照樣送過去，
     再加上 relayToken，讓它知道是我的網站送的
   - Apps Script 回答 OK，才回答 200 和 OK，
     其他情況回答 502
   - 簽章的密碼或憑證還沒設定：回答 503

   請再加一個測試，不可以真的連到外面：
   - 沒有簽章、內容被更動：401，沒有轉送
   - 簽章和內容相符：200，有正確的 relayToken
   - 沒有設定憑證：503

   試算表的選單也需要這些設定功能：
   - 跳出對話框讓我貼上 Token，
     存好之後顯示機器人的名稱
   - 跳出對話框讓我貼上管理員的 userId
   - 檢查哪些設定還沒好，用 ✅ 和 ❌ 告訴我：
     三張工作表、COURSE_SPREADSHEET_ID、API_KEY、
     LINE_TOKEN、LINE_BOT_USER_ID、LINE_RELAY_TOKEN、
     GEMINI_API_KEY、ADMIN_USER_ID。
     LINE_LAB_WEBHOOK_ENABLED 不是 true 才算正常。
     只告訴我有沒有，不要顯示內容
   - 查看這個月推播了幾則、上限是多少

   請先看 repair/web 和 repair/gas/gs 現有的檔案，
   直接使用裡面的函式，原本的功能不要改。
   檔名和名稱請照教材取：
   - repair/web/src/index.js：接收 LINE 的訊息。
     我會自己設定 LINE_CHANNEL_SECRET（檢查簽章用）
     和 LINE_RELAY_TOKEN（轉送的憑證）
   - repair/web/test/worker.test.js：加上測試
   - repair/gas/gs/10-setup.gs：選單已經用了這些名稱
     - saveLineToken：存到指令碼屬性 LINE_TOKEN，
       機器人自己的 userId 存到 LINE_BOT_USER_ID
     - saveAdminId：存到 ADMIN_USER_ID
     - checkRepairSetup：檢查設定
     - showQuota：查看推播則數

   密碼和 Token 不要寫在程式裡或印出來，
   也不要打開 .dev.vars。
   不要部署。請加上繁體中文註解。
   ```

   🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

   🎯 **目的**　看懂一則 LINE 訊息進來之後，經過哪兩道檢查才變成報修。

   ```text
   程式寫好了，我想看懂它。
   請在 repair/web/src/index.js 接收 LINE 的部分，和
   repair/gas/gs/02-webhook.gs
   加上教學用的註解，
   告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
   - 簽章怎麼計算和比對
   - 為什麼要先檢查簽章，才讀內容
   - relayToken 在哪裡加上，在哪裡核對
   - 沒有通過時，會回答什麼

   請用「報修 EQ01 沒有畫面」當例子。
   不要讀取或印出密碼和 Token。
   只加註解，程式的做法不要改。
   ```

2. 確認 `src/index.js` 核對簽章的程式，在解析 JSON 和轉送**之前**。
3. 在 `repair/web` 執行 `npm test`，應顯示 `pass 4` 和 `fail 0`。這部分負責安全，所以再用 `unit10-03.zip` 裡的 `test/worker.test.js` 取代後測一次。「LINE 簽章正確才轉送」這一項一定要通過。其他項目沒通過時，把訊息貼給 AI，請它先說明是規則不同，還是寫法不同。
4. 執行 `npm run deploy`，更新線上的網站。
5. 到 `repair/gas` 執行 `npx clasp push`，重新整理試算表，再到 Apps Script 部署新版本。

<a id="area-1"></a>

## 接上 LINE 帳號

一個官方帳號同一時間只能接一個網址。沿用「LINE 訂便當」的帳號時，訂便當機器人會停止回覆。想兩個都保留，就另外建立一個官方帳號。

1. 依[LINE 測試帳號設定](../../LINE機器人/LINE官方帳號與MessagingAPI/docs/line-setup.md)完成步驟 ①～⑤。貼上權杖（Token）時，改選「**報修系統 → ② 設定 LINE Token**」，應顯示機器人的名稱。
2. 打開 Apps Script「⚙️ 專案設定 → 指令碼屬性」，複製 `LINE_RELAY_TOKEN` 的值。它在建立範例資料時已經自動產生。
3. 在 `repair/web` 設定兩個機密：

   ```sh
   npx wrangler secret put LINE_CHANNEL_SECRET
   npx wrangler secret put LINE_RELAY_TOKEN
   ```

   | 名稱 | 填入的值 |
   | --- | --- |
   | `LINE_CHANNEL_SECRET` | LINE 後台「Basic settings」的 Channel secret |
   | `LINE_RELAY_TOKEN` | 步驟 2 複製的值 |

4. 在 LINE Developers 的「Messaging API」分頁，把 Webhook URL 設成 `https://repair-web.你的子網域.workers.dev/api/line`。
5. 按「Verify」，應顯示成功，再開啟「Use webhook」。

| Verify 的結果 | 檢查項目 |
| --- | --- |
| 401 | `LINE_CHANNEL_SECRET` 是否貼錯 |
| 404 | 網址結尾是否為 `/api/line` |
| 502 | `LINE_RELAY_TOKEN` 是否和指令碼屬性相同，`GAS_URL` 是否正確，是否完成步驟 1 |
| 503 | Worker 少了其中一個機密 |

LINE 的訊息先由 Worker 核對簽章，確認真的來自 LINE，才轉給 Apps Script。

<a id="area-2"></a>

## 用手機報修

1. 把機器人加為好友，應收到歡迎訊息。
2. 依序傳送：

   | 傳送 | 應該收到 |
   | --- | --- |
   | `設備` | 5 項設備和編號 |
   | `報修 EQ01 沒有畫面` | 已報修和編號 |
   | `我的報修` | 剛才那一筆，狀態是待處理 |

3. 到管理頁按「讀取報修」，這筆的報修人下方顯示「LINE 通知」。
4. 處理說明填「10 分鐘後到」，按「處理中」。手機應收到進度通知，管理頁顯示「通知方式：LINE」。
5. 用手機傳「取消」加上這筆的編號，再按「確定取消」。應顯示「這筆報修處理中，不能取消」。

> 主動通知使用推播，會用掉每月的訊息額度。回覆同事的訊息不計入額度。

投影機已經有人報修時，換成其他設備，或先到管理頁結案。

<a id="area-3"></a>

## 綁定網頁的報修

在網頁報修的人，LINE 不知道是誰。所以要傳一次「綁定」，用確認信裡的編號和電子郵件（Email）核對。

![編號和 Email 都相符，才把 LINE 帳號寫入那筆報修](../../共用資源/diagrams/line-bind.svg)

1. 用網頁報修一筆飲水機，記下編號。
2. 用手機傳「綁定 編號 wrong@example.com」，應顯示「報修編號或 Email 不正確」。
3. 改成報修時填的 Email，應顯示「綁定成功」。
4. 傳「我的報修」，應列出這一筆。
5. 到管理頁更新狀態，這次改用 LINE 通知，不再寄 Email。

<a id="area-4"></a>

## 動手做｜核對綁定的條件

🎯 **目的**　確認別人只猜到報修編號時，不能把你的報修綁到他的 LINE。

**練習提示詞**　這段提示詞請 AI 工具從程式找答案。只看回答，不改檔。

```text
我擔心有人亂猜編號，把別人的報修綁到自己的 LINE。
請看 repair/gas/gs 的 bindTicket 和 findOwnTicket_，
用假編號 F009、假信箱 test@example.com 舉例告訴我：

1. 要符合哪些條件才能綁定？
2. 編號對、Email 錯的時候，
   機器人會說是哪一項錯嗎？為什麼？
3. 已經完成的報修還能綁定嗎？

只要說明就好，不要改檔案，也不要執行指令。
```

**自己核對**　編號和 Email 都要正確，而且還沒結案。錯誤訊息不會說是哪一項錯，避免別人一個一個猜編號。

> **為什麼這樣寫 Prompt**　刻意用假編號與假信箱問清楚「綁定條件與錯誤訊息寫法」，才能確保系統不會不小心洩漏「編號對了但信箱錯」，讓有心人逐一猜出同事的報修。

1. 先自己回答三個問題，再和 AI 的說明比較。
2. 用「模擬測試 → 自己輸入訊息」綁定一筆已完成的報修，應顯示「不用綁定」。

**換你試試**　只核對報修編號，不核對 Email，會有什麼問題？

答案：編號是照順序的，別人傳「綁定 F001」「綁定 F002」就能一筆一筆試，看到別人的報修，還能替他取消。

<a id="area-break"></a>

## 動手做｜先猜，再弄壞

**實驗一：拿掉信封上的封條**　只在電腦上測試，**這一項改壞後不要部署**。

1. 在 `repair/web/src/index.js` 找到簽章不符就回傳 401 的那一行，前面加上 `//`。
2. 先猜：你自己用手機傳訊息，會發現哪裡不對嗎？
3. 在 `repair/web` 執行 `npm test`。

   結果：`pass 3`、`fail 1`，沒通過的是「LINE 簽章正確才轉送」。
4. 把 `//` 刪掉，再測一次，應回到 `pass 4` 和 `fail 0`。

如果部署出去，你的手機完全正常，因為真的 LINE 訊息本來就會通過。**平常使用看不出少了檢查**，只有故意送假的訊息才知道。測試就是替你做這件事。

**實驗二：綁定時不核對 Email**　不需要 LINE 帳號，用「模擬測試 → 自己輸入訊息」。

1. 確認 F001 還沒結案。先傳 `綁定 F001 wrong@example.com`，應顯示「報修編號或 Email 不正確」。
2. 在 `11-repair-service.gs` 的 `findOwnTicket_`，把比對 Email 的條件暫時改成 `true`，上傳。做不出來時，請 AI 只改這個條件，並告訴你原本的寫法。
3. 先猜：再傳一次相同的內容，接著傳 `我的報修`，會看到什麼？

   結果：**沒有錯誤**，顯示「綁定成功」，還列出 F001。隨便猜一個編號，就能拿走別人的報修，也能替他取消。
4. 把條件改回來並上傳。到「報修」清空 F001 的「LINE userId」。

✅ **檢查**　再傳一次 `綁定 F001 wrong@example.com`，又顯示不正確，而且「我的報修」沒有 F001。

**換你試試**　LINE 的「Verify」顯示成功，能不能證明簽章檢查有作用？

答案：不能。Verify 送的是真的簽章，拿掉檢查也會成功。要用假的簽章測試，並看到 401，才算有作用。

---

[⬅️ 上一章](./管理頁與每日統計.md) ｜ [下一章 ➔](./用AI分類與回答.md)
