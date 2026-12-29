# 「LINE 訂便當」練習題答案

## A. 觀念題

**A1.**
```
使用者的 LINE → LINE 平台 → Webhook（POST 到 Worker 的 /api/line，核對簽章）
→ Worker 加上轉送憑證，轉給 Apps Script 的 /exec 網址
→ doPost → handleLineWebhook → handleTextMessage → placeOrder（寫入「訂單」）
→ lineReply（呼叫 LINE 的 reply API）→ LINE 平台 → 使用者的 LINE
```

**A2.**

| | Reply（回覆） | Push（推播） |
|---|---|---|
| 時機 | 使用者傳訊息後，回覆他 | 任何時候主動傳送 |
| 需要 | `replyToken`（約 1 分鐘內有效、只能用一次） | 對方的 `userId` |
| 額度 | **不計入**每月額度 | **計入**每月額度 |
| 適合 | 回答問題、回應指令 | 訂餐提醒、到期通知 |

**A3.** 不行。`replyToken` 大約只有 1 分鐘的時效，而且只能使用一次。之後要傳訊息給同一個人，要用 `userId` 推播（會計入額度）。

**A4.** 封鎖事件**沒有** `replyToken`，而且使用者已經封鎖了官方帳號，也收不到任何訊息。程式只需要更新名單，把狀態改成「已封鎖」，之後就不會再推播給他（推播給封鎖的人也不會成功）。

**A5.** `lunch/gas` 是 Apps Script，負責指令、菜單和訂單，用 `npx clasp push` 上傳。`lunch/worker` 是 Cloudflare Worker，負責驗證來源並轉送，用 `npm run deploy` 部署。

只改回覆的文字，要在 `lunch/gas` 執行 `npx clasp push`，再到「管理部署作業」部署**新版本**。Worker 不用重新部署。

**A6.** Apps Script 的 `doPost(e)` 讀不到請求的標頭，拿不到 `X-Line-Signature`。Worker 可以同時讀到標頭和原始內容，所以由它計算並比對簽章，通過後才轉送。

**A7.**
- **完全沒有紀錄**：檢查 Worker 轉送憑證、收件帳號、Webhook 網址（URL）、部署版本與「Use webhook」。即使請求有送達，憑證不符時也會在寫入紀錄前結束。
- **有紀錄但沒回覆**：程式收到了，但處理或回覆時出錯。看紀錄的「備註」欄，或 Apps Script 的「執行項目」中的錯誤訊息（例如權杖（Token）錯誤、Flex 格式錯誤）。

**A8.** `destination` 可以核對這則事件是不是送給你的官方帳號。它不是密碼，知道的人都能在假請求中填入。簽章要用 Channel secret 計算，不知道它就算不出來。

**A9.** 推播到一半可能中斷，例如額度用完或執行逾時。送出一位就記錄一位，再執行一次時，只會補送還沒收到的人。全部送完才記錄的話，前面的人會收到兩次。

**A10.** 不能。LINE Notify 已於 **2025 年 3 月 31 日**結束服務。發送通知請改用 Messaging API 的 Push（本單元的 `linePush`）。

## B. 讀程式

**B1.** `04-bot-commands.gs` 的 `handleTextMessage()`，在最後的 `return reply(helpMessage());` 之前加一段 `if (text === '推薦') { ... }`。也可以加到 `MAIN_MENU` 讓它出現在快速回覆按鈕中。

**B2.** 不會出錯。`menuBubble()` 中寫了 `m.說明 || '（尚無說明）'`，說明是空的時候改用替代文字。這很重要，因為 LINE 不允許卡片訊息（Flex Message）中出現空字串的 text，否則整則訊息會被拒絕（400 錯誤）。

**B3.** 每次最多回覆 **5 則**訊息（`normalizeMessages` 中的 `slice(0, 5)`）；carousel 最多 **12 張**卡片（`menuCarousel` 中的 `slice(0, 12)`）。快速回覆按鈕最多 13 個（`textMessage` 中的 `slice(0, 13)`）。

## C. 實作

完整程式：[answers-unit08.gs](./answers-unit08.gs)。在 `handleTextMessage()` 最前面加入 `if (handleExtraCommands(event, text)) return;` 即可使用。上傳後執行 `testExtra08`，可以一次核對 C1、C2、C5 的模擬回覆與 C4 的統計文字。

**C1.** 從「使用者」工作表找到該 userId 的列，依「訂閱」欄回覆，快速回覆按鈕給相反的動作。

**C2.** 用 `getTodaySummary()` 取得各品項的份數，由多到少排序後取前 3 個。測試訂單加上 `testExtra08` 訂的 1 份排骨便當，雞腿便當和排骨便當都是 3 份。

**C3.** LINE Official Account Manager →「圖文選單」→ 建立 → 選擇版型（例如 3 格）→ 每一格的動作選「文字」，分別填入「菜單」、「我的訂單」、「說明」→ 上傳圖片（可以用 Canva 或簡報軟體製作）→ 儲存。不需要寫程式，因為按下按鈕等於使用者傳出那段文字。

**C4.** `summaryText08()` 把統計整理成一則文字，`pushSummaryToAdmin08()` 負責推播。先執行 `testExtra08` 核對文字，再設定 `ADMIN_USER_ID` 並手動執行一次。確認收到後才執行 `setupSummaryTrigger08`。練習結束後，到「觸發條件」刪除觸發器。

**C5.** 每一列是水平排列的 box，左邊放項目名稱，右邊放內容，用 `flex` 分配寬度。卡片中的 text 必須是文字，所以數字要先用 `String()` 轉換。沒有訂單時回傳 `false`，由原本的流程回覆「還沒有訂便當」。

**C6.** 先傳「我的ID」取得自己的 userId，存入指令碼屬性 `ADMIN_USER_ID`。不是管理員時回傳 `false`，讓原本的流程顯示使用說明，一般使用者不會發現有這個指令。
