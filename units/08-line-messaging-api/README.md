# 單元 08：LINE 官方帳號與 Messaging API

> 讓 Apps Script 透過 LINE 跟使用者對話：查詢活動、接收新活動通知。

[← 上一單元](../07-ai-studio-frontend/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../09-line-ai-chatbot/)

## 學習目標

完成本單元後，你能夠：

- 建立 LINE 官方帳號並啟用 Messaging API
- 說明 Webhook 的運作流程：LINE 如何把使用者的訊息轉送到你的程式
- 用回覆（Reply）與推播（Push）傳送訊息，並說明兩者在費用上的差別
- 用 Flex Message 做出卡片式訊息，用快速回覆做出按鈕
- 記錄使用者名單，在有新活動時主動通知訂閱者
- 說明用 Apps Script 當 Webhook 的限制，並能排除常見問題

## 本單元檔案

本單元的專案 = 單元 07 的活動 API 專案 + 本單元 `code/` 的檔案。

| 類型 | 檔案 | 說明 |
|------|------|------|
| 文件 | [`docs/line-setup.md`](./docs/line-setup.md) | **LINE 官方帳號與 Messaging API 設定步驟** |
| 程式 | [`code/00-line-setup.gs`](./code/00-line-setup.gs) | 選單、設定 Token、檢查設定（檔名避開單元 05 的 `00-setup.gs`） |
| 程式 | [`code/01-line.gs`](./code/01-line.gs) | **LINE 共用模組**（之後的單元都會使用） |
| 程式 | [`code/02-webhook.gs`](./code/02-webhook.gs) | 接收 Webhook、分派事件、記錄、模擬測試 |
| 程式 | [`code/03-api.gs`](./code/03-api.gs) | 活動 API ＋ LINE 分流（**取代**單元 07 的同名檔案） |
| 程式 | [`code/04-bot-commands.gs`](./code/04-bot-commands.gs) | 機器人指令 |
| 程式 | [`code/05-flex.gs`](./code/05-flex.gs) | Flex Message 活動卡片 |
| 程式 | [`code/06-users.gs`](./code/06-users.gs) | 使用者名單 |
| 程式 | [`code/07-push-notify.gs`](./code/07-push-notify.gs) | 新活動推播通知 |
| 提示詞 | [`prompts/01-line-webhook.md`](./prompts/01-line-webhook.md) | 分三步完成 LINE 機器人 |
| 提示詞 | [`prompts/02-flex-message.md`](./prompts/02-flex-message.md) | 設計 Flex Message |
| 練習 | [`exercises/README.md`](./exercises/README.md) | 觀念、讀程式、實作、應用 |
| 答案 | [`exercises/answers.md`](./exercises/answers.md)、[`answers-unit08.gs`](./exercises/answers-unit08.gs) | 練習題答案 |

---

## 第 1 節：LINE 機器人的運作方式

```
                 ① 使用者傳「活動」
 使用者的 LINE ─────────────────▶ LINE 平台
      ▲                             │ ② Webhook：把事件 POST 到你的網址
      │                             ▼
      │                    Apps Script（/exec）
      │                    doPost → 判斷指令 → 讀取試算表
      │                             │ ③ 呼叫 LINE 的 reply API
      │   ④ 使用者收到卡片          ▼
      └──────────────────────── LINE 平台
```

| 名詞 | 說明 |
|------|------|
| **LINE 官方帳號** | 機器人在 LINE 上的身分，使用者加它為好友 |
| **Messaging API** | 讓程式透過官方帳號收發訊息的介面 |
| **Webhook** | 有事件發生時，LINE **主動呼叫你的網址**（就是單元 05 的 `doPost`） |
| **Channel access token** | 程式呼叫 LINE API 時使用的憑證（等同密碼） |
| **userId** | 每個使用者在你的官方帳號中的唯一識別碼 |

> ℹ️ 舊教學常用的 **LINE Notify 已於 2025 年 3 月 31 日結束服務**，通知功能請改用 Messaging API 的推播。

---

## 第 2 節：建立官方帳號與設定

依照 [`docs/line-setup.md`](./docs/line-setup.md) 的步驟完成：

1. 建立 LINE 官方帳號
2. 啟用 Messaging API
3. 回應設定：**關閉自動回應**、**開啟 Webhook**
4. 取得 Channel access token
5. 設定 Webhook URL（下一節部署後才有網址）

---

## 第 3 節：準備專案並部署

1. 開啟單元 07 的專案，把本單元 `code/` 的 8 個檔案加入（`03-api.gs` **取代**舊的版本）
2. 重新整理試算表 → 選單「**LINE 機器人 → ① 設定 LINE Token**」貼上 Token
3. 選單「**② 檢查設定**」→ 全部打勾
4. **不用 LINE 也能先測試**：選單「模擬：傳送「活動」」，到執行記錄查看機器人會回覆什麼
5. 部署新版本（管理部署作業 → 編輯 → 新版本），網址不變
6. 回到 LINE Developers Console，把 `/exec` 網址填入 **Webhook URL**，開啟「Use webhook」
7. 用手機掃描 QR code 加入好友 → 收到歡迎訊息 🎉

### 一個網址，兩種用途

單元 07 的網頁和本單元的 LINE 都會 POST 到同一個網址。一個專案只能有一個 `doPost`，所以用內容來分辨：

```javascript
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.destination !== undefined && Array.isArray(body.events)) {
    return handleLineWebhook(body);   // LINE 送來的（一定有 destination 和 events）
  }
  return handleRequest('POST', body); // 網頁送來的 API 請求
}
```

---

## 第 4 節：Webhook 事件

LINE 送來的內容：

```json
{
  "destination": "U機器人的ID",
  "events": [{
    "type": "message",
    "replyToken": "回覆用的憑證",
    "source": { "type": "user", "userId": "U使用者的ID" },
    "message": { "type": "text", "text": "活動" }
  }]
}
```

本單元處理的事件（[`code/02-webhook.gs`](./code/02-webhook.gs)）：

| 事件 | 何時發生 | 程式的處理 | 有 replyToken？ |
|------|---------|-----------|:---:|
| `follow` | 加入好友、解除封鎖 | 記錄使用者、傳歡迎訊息 | ✅ |
| `unfollow` | 封鎖 | 狀態改為「已封鎖」、取消訂閱 | ❌ |
| `message` | 傳訊息 | 依指令回覆 | ✅ |

### 看得到 LINE 送來什麼：「LINE紀錄」工作表

Webhook 在背景執行，看不到過程。程式把每個事件都記錄到「**LINE紀錄**」工作表，出錯時備註欄會寫下原因。這是除錯最重要的工具。

### 模擬測試

`simulateText('活動')` 會自己組出一個假的事件，`replyToken` 設為 `'TEST'`。`lineReply` 看到 `'TEST'` 時不會真的送出，只把要回覆的內容印在執行記錄中。修改指令後，先用模擬測試，確認沒問題再部署。

---

## 第 5 節：回覆、推播與訊息額度

[`code/01-line.gs`](./code/01-line.gs) 是之後單元都會使用的共用模組：

| 函式 | 用途 | 計入每月額度？ |
|------|------|:---:|
| `lineReply(replyToken, messages)` | 回覆使用者剛傳的訊息 | **否** |
| `linePush(userId, messages)` | 主動傳訊息給某人 | **是** |
| `lineLoading(userId, 秒數)` | 顯示「輸入中」動畫（單元 09 會用到） | — |
| `lineGetProfile(userId)` | 取得顯示名稱與頭像 | — |
| `lineQuota()` | 查詢本月推播額度與用量 | — |

- `replyToken` 約 **1 分鐘**內有效、**只能用一次**
- 每次最多傳 **5 則**訊息
- 推播的額度依官方帳號的方案而定，**超過時會被拒絕**（429 錯誤）。用選單「查詢本月推播額度」查看你的方案

**原則：能用回覆就用回覆；推播只用在真正需要主動通知的時候。**

---

## 第 6 節：指令、快速回覆與 Flex Message

### 指令（[`code/04-bot-commands.gs`](./code/04-bot-commands.gs)）

| 使用者傳 | 機器人回覆 |
|---------|----------|
| 活動 | 還有名額的活動卡片 |
| 查詢 線上 | 搜尋結果卡片 |
| 查詢 E003 | 單一活動 |
| 訂閱 / 取消訂閱 | 更新訂閱狀態 |
| 我的ID | 自己的 userId |
| 其他文字 | 使用說明 |

注意 `handleTextMessage` 直接呼叫單元 05 的 `listEvents()`：**資料層和入口分開的好處**，網頁和 LINE 共用同一套資料功能。

### 快速回覆

訊息下方的按鈕，按下去等於使用者傳出那段文字：

```javascript
textMessage('你想做什麼？', ['活動', '查詢 線上', '訂閱', '說明'])
```

### Flex Message 卡片（[`code/05-flex.gs`](./code/05-flex.gs)）

Flex Message 用 JSON 描述版面，可以做出左右滑動的卡片。卡片上的按鈕使用 `message` 動作，按下去會傳出「查詢 E001」，機器人就會回覆這個活動。

設計自己的卡片：用官方的 [Flex Message Simulator](https://developers.line.biz/flex-simulator/) 拖拉設計，再用 [提示詞 02](./prompts/02-flex-message.md) 請 AI 改成函式。

> ⚠️ Flex Message 中的 text 不能是空字串，否則整則訊息會被拒絕。程式用 `e['說明'] || '（尚無說明）'` 避免這個問題。

---

## 第 7 節：使用者名單與推播通知

### 使用者名單（[`code/06-users.gs`](./code/06-users.gs)）

要主動推播，就要知道對方的 `userId`。程式在使用者加入好友或傳訊息時，自動記錄到「**使用者**」工作表：

| userId | 顯示名稱 | 加入時間 | 狀態 | 訂閱 | 最後互動 |
|--------|---------|---------|------|------|---------|

### 新活動通知（[`code/07-push-notify.gs`](./code/07-push-notify.gs)）

1. 在 LINE 傳「訂閱」
2. 選單「**立即檢查新活動並通知**」（第一次執行只記錄現有活動）
3. 用單元 07 的管理介面或 `api-tester.html` 新增一個活動
4. 再執行一次「立即檢查新活動並通知」→ LINE 收到新活動卡片 🎉
5. 選單「安裝每小時檢查新活動觸發器」，之後就會自動通知

已通知過的活動編號記在指令碼屬性 `NOTIFIED_IDS`，不會重複通知。

---

## 第 8 節：用 Apps Script 當 Webhook 的限制

Apps Script 免費、容易上手，很適合學習與小型服務，但有幾個限制要知道：

| 限制 | 影響 | 本單元的處理 |
|------|------|------------|
| LINE 要求 **2 秒內**回應 200，Apps Script 會先**轉址**、冷啟動也較慢 | 後台的「Verify」或錯誤統計可能顯示錯誤 | 不影響運作，以實際傳訊息測試為準；Webhook 重新傳送保持關閉，避免重複處理 |
| `doPost` **讀不到請求標頭** | 無法驗證 `x-line-signature` 簽章 | 檢查 `destination` 是否為自己的機器人；不公開網址；不讓 LINE 訊息觸發危險操作 |
| 每天的執行次數與時間有配額 | 使用者很多時可能不夠 | 適合小型服務；大量使用時改用 Cloud Run 等伺服器 |

> 知道工具的限制，才能在對的地方使用它。

---

## 第 9 節：練習題

完成 [`exercises/README.md`](./exercises/README.md)：

- **A. 觀念題**：Webhook 流程、Reply 與 Push、replyToken 時效、請求分流、Verify 錯誤、除錯判斷、簽章限制
- **B. 讀程式**：新增指令、空字串處理、數量限制
- **C. 實作**：我的訂閱、熱門活動、**圖文選單（不用寫程式）**、明日活動提醒、詳細資訊卡片、管理員指令
- **D. 應用**：班級、店家、社團小幫手

---

## 常見問題

**Q：傳訊息給機器人沒有反應？**
A：依 [`docs/line-setup.md`](./docs/line-setup.md) 最後的檢查清單。最快的判斷方式：看「LINE紀錄」有沒有紀錄。

**Q：每則訊息都多收到一則「感謝您的訊息…」？**
A：官方帳號的「自動回應訊息」沒有關閉。

**Q：改了指令，LINE 上還是舊的回覆？**
A：Webhook 執行的是部署版本。要「管理部署作業 → 編輯 → 新版本」。

**Q：出現「replyToken 無效」？**
A：同一個 replyToken 用了兩次，或處理太久超過時效。檢查是否重複回覆，或開啟了 Webhook 重新傳送。

**Q：推播失敗，錯誤是 429？**
A：本月推播額度用完了。用「查詢本月推播額度」確認，或等下個月。

**Q：「使用者」工作表的顯示名稱是空的？**
A：使用者封鎖了官方帳號，或在 LINE 的隱私設定中沒有同意，就取不到個人資料，不影響其他功能。

---

## 自我檢核

- [ ] 我能建立 LINE 官方帳號、啟用 Messaging API 並取得 Token
- [ ] 我能說明 Webhook 的運作流程
- [ ] 我能說明一個網址如何同時處理網頁 API 與 LINE 的請求
- [ ] 我能說明 Reply 與 Push 的差別，以及哪一種會計入額度
- [ ] 我能用「LINE紀錄」與模擬測試找出問題
- [ ] 我能用 Flex Message 與快速回覆改善使用體驗
- [ ] 我完成了 LINE 機器人：查詢活動、訂閱、新活動推播
- [ ] 我能說出用 Apps Script 當 Webhook 的限制

全部打勾後，前往 [單元 09：LINE × Gemini 智慧客服機器人 →](../09-line-ai-chatbot/)
