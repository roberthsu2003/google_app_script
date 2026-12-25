# 單元 08 練習題答案

## A. 觀念題

**A1.**
```
使用者的 LINE → LINE 平台 → Webhook（POST 到 Worker 的 /api/line，核對簽章）
→ Worker 加上轉送憑證，轉給 Apps Script 的 /exec 網址
→ doPost → handleLineWebhook → handleTextMessage → listEvents（讀取試算表）
→ eventCarousel（組成卡片）→ lineReply（呼叫 LINE 的 reply API）
→ LINE 平台 → 使用者的 LINE
```

**A2.**

| | Reply（回覆） | Push（推播） |
|---|---|---|
| 時機 | 使用者傳訊息後，回覆他 | 任何時候主動傳送 |
| 需要 | `replyToken`（約 1 分鐘內有效、只能用一次） | 對方的 `userId` |
| 額度 | **不計入**每月額度 | **計入**每月額度 |
| 適合 | 回答問題、回應指令 | 新活動通知、提醒、到期通知 |

**A3.** 不行。`replyToken` 大約只有 1 分鐘的時效，而且只能使用一次。之後要傳訊息給同一個人，要用 `userId` 推播（會計入額度）。

**A4.** 封鎖事件**沒有** `replyToken`，而且使用者已經封鎖了官方帳號，也收不到任何訊息。程式只需要更新名單，把狀態改成「已封鎖」，之後就不會再推播給他（推播給封鎖的人也不會成功）。

**A5.** 看請求的內容形狀。教學事件通知（Webhook）路徑會辨識 `destination` 和 `events`，再檢查教學開關：
```javascript
if (body.destination !== undefined && Array.isArray(body.events)) {
  return handleLineWebhook(body);   // Webhook 格式
}
return handleRequest('POST', body); // 網頁 API
```

**A6.** Apps Script 的文字回應可能經過轉址。對照 LINE 後台與 Apps Script「執行項目」確認何處失敗。正式入口須通過 Verify 並測試實際回覆。

**A7.**
- **完全沒有紀錄**：檢查 Worker 轉送憑證、收件帳號、Webhook 網址（URL）、部署版本與「Use webhook」。即使請求有送達，憑證不符時也會在寫入紀錄前結束。
- **有紀錄但沒回覆**：程式收到了，但處理或回覆時出錯。看紀錄的「備註」欄，或 Apps Script 的「執行項目」中的錯誤訊息（例如權杖（Token）錯誤、Flex 格式錯誤）。

**A8.** `destination` 核對收件帳號。`doPost(e)` 讀不到簽章標頭，正式服務要讓能讀取原始請求內容與標頭的入口先驗簽，通過後才處理事件。

**A9.** 第一次執行時，程式還不知道哪些活動「已經通知過」。如果直接比對，現有的 6 個活動全部都會被當成新活動推播出去，浪費額度也打擾使用者。所以第一次只記錄現有活動，之後新增的才會通知。

**A10.** 不能。LINE Notify 已於 **2025 年 3 月 31 日**結束服務。發送通知請改用 Messaging API 的 Push（本單元的 `linePush`）。

## B. 讀程式

**B1.** `04-bot-commands.gs` 的 `handleTextMessage()`，在最後的 `return reply(helpMessage());` 之前加一段 `if (text === '今天') { ... }`。也可以加到 `MAIN_MENU` 讓它出現在快速回覆按鈕中。

**B2.** 不會出錯。`eventBubble()` 中寫了 `e['說明'] || '（尚無說明）'`，說明是空的時候改用替代文字。這很重要，因為 LINE 不允許卡片訊息（Flex Message）中出現空字串的 text，否則整則訊息會被拒絕（400 錯誤）。

**B3.** 每次最多回覆 **5 則**訊息（`normalizeMessages` 中的 `slice(0, 5)`）；carousel 最多 **12 張**卡片（`eventCarousel` 中的 `slice(0, 12)`）。快速回覆按鈕最多 13 個（`textMessage` 中的 `slice(0, 13)`）。

## C. 實作

完整程式：[answers-unit08.gs](./answers-unit08.gs)。在 `handleTextMessage()` 最前面加入 `if (handleExtraCommands(event, text)) return;` 即可使用。上傳後執行 `testExtra08`，可以一次核對 C1、C2、C5 的模擬回覆。

**C1.** 從「使用者」工作表找到該 userId 的列，依「訂閱」欄回覆，快速回覆按鈕給相反的動作。

**C2.** 依「已報名 ÷ 名額」排序。範例資料的結果：E003（100%）、E002（96%）、E001（40%）。

**C3.** LINE Official Account Manager →「圖文選單」→ 建立 → 選擇版型（例如 3 格）→ 每一格的動作選「文字」，分別填入「活動」、「訂閱」、「說明」→ 上傳圖片（可以用 Canva 或簡報軟體製作）→ 儲存。不需要寫程式，因為按下按鈕等於使用者傳出那段文字。

**C4.** 用 `Utilities.formatDate` 把明天的日期轉成 `yyyy-MM-dd`，和活動的「日期」比對。記得安裝時間觸發器。可以暫時把試算表中某個活動的日期改成明天來測試，再執行 `remindTomorrowEvents`。沒有明天的活動時，執行記錄會顯示「明天沒有活動」。測完改回日期，並到「觸發條件」刪除練習用的觸發器。

**C5.** 進度條是兩層 box：外層灰色、內層彩色，內層的 `width` 設為報名百分比。注意寬度不能是 0%，所以至少設為 1%。

**C6.** 先傳「我的ID」取得自己的 userId，存入指令碼屬性 `ADMIN_USER_ID`。不是管理員時回傳 `false`，讓原本的流程顯示使用說明，一般使用者不會發現有這個指令。
