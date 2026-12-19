# 單元 08：LINE 官方帳號與 Messaging API

> 完成後，你會在執行記錄看到 LINE 機器人的活動卡片。沿用單元 07 的 Apps Script 專案，先用模擬資料練習。

**老師示範**　比較回覆與推播，說明簽章。

**學生跟做**　先模擬「活動」，再驗證測試 Webhook。

**全班驗收**　模擬不發訊息，實機收到正確活動。

> **跟做方式**　用 Antigravity App 跟做。沿用 GAS 專案時，先確認本機沒有未同步的修改，再於專案資料夾執行 `npx clasp pull`，請 AI 只改指定檔案、不執行上傳。自己檢查差異後再執行 `npx clasp push`。網頁範例在 `event-web` 用 `npm run dev` 測試，不用 clasp。

## 第 1 節：LINE 如何把訊息送到程式

![LINE 收到使用者的訊息後送出 Webhook POST，程式讀取活動，再透過 Reply API 回覆。](../../resources/diagrams/api-and-webhook.svg)

| 名詞 | 說明 |
|------|------|
| **LINE 官方帳號** | 機器人在 LINE 上的身分，使用者加它為好友 |
| **Messaging API** | 讓程式透過官方帳號收發訊息的介面 |
| **Webhook** | 有事件發生時，LINE **主動呼叫你的網址**（Worker 驗簽後轉給 `doPost`） |
| **Channel access token** | 程式呼叫 LINE API 時使用的憑證（等同密碼） |
| **userId** | 每個使用者在你的官方帳號中的唯一識別碼 |

> ℹ️ 舊教學常用的 **LINE Notify 已於 2025 年 3 月 31 日結束服務**，通知功能請改用 Messaging API 的推播。

---

## 第 2 節：準備專案並模擬「活動」

沿用 `event-system` 資料夾：先 `npx clasp pull`，把[本單元程式](./code/)依下表複製進去（「取代」就是覆蓋同名檔案），再 `npx clasp push`。

| 動作 | 檔案 |
|------|------|
| **取代** | `03-api.gs` |
| **新增** | `00-line-setup.gs`、`01-line.gs`、`02-webhook.gs`、`04-bot-commands.gs`、`05-flex.gs`、`06-users.gs`、`07-push-notify.gs` |

1. 重新整理試算表，確認出現「**LINE 機器人**」選單。
2. 點「**模擬：傳送『活動』**」，或在編輯器執行 `simulateList`。授權後，執行記錄應印出 `【模擬回覆】` 和活動卡片 JSON。這一步只需要單元 05 的活動資料。
3. 卡片沒有出現時，先確認單元 05 的 `COURSE_SPREADSHEET_ID` 及「活動」工作表，再看「執行項目」的錯誤。
4. 要在手機上測試回覆與推播，依[LINE 測試帳號設定](./docs/line-setup.md)建立專用帳號，再設定 Worker 的 `/api/line`。模擬測試通過即可接著練習本單元的指令。

### 一個網址，兩種用途

單元 07 的網頁 API 和本單元的教學 Webhook 共用同一個 `doPost`。程式依內容的形狀分流，Worker 驗簽後由 GAS 核對轉送憑證，直連保持關閉。

```javascript
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.destination !== undefined && Array.isArray(body.events)) {
    return handleLineWebhook(body);   // Webhook 格式，來源驗證另由正式入口負責
  }
  return handleRequest('POST', body); // 網頁送來的 API 請求
}
```

---

### Webhook 事件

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

Worker 轉送的事件會記在「**LINE紀錄**」工作表，處理失敗時可查看備註與「執行項目」。

`simulateText('活動')` 會自己組出一個假的事件，`replyToken` 設為 `'TEST'`。`lineReply` 看到 `'TEST'` 時不會真的送出，只把要回覆的內容印在執行記錄中。修改指令後，先用模擬測試，確認沒問題再部署。

### 帶做｜模擬 LINE 指令

**老師示範**　展示 `simulateList` 的輸出，數出活動卡片張數。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
在 event-system 新增 query08，沿用 simulateText 模擬「查詢 線上」。說明 TEST 如何避免真的回覆，不修改 LINE 共用模組。
```

**讀懂結果**　文字交給指令處理函式，`replyToken` 為 `TEST` 時只印出模擬回覆。

**動手修改**　用原始活動資料執行，再把查詢換成不存在的關鍵字。

**驗收**　線上查詢找到 E002、E005，第二次有查無活動的回覆。

**換你試試**　若要排除額滿活動，應先篩選還是先產生卡片？

---

## 第 3 節：回覆與推播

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

### 指令、快速回覆與 Flex Message

從[指令處理程式](./code/04-bot-commands.gs)查看以下回覆。想新增自己的指令，用[提示詞 01](./prompts/01-line-webhook.md)。

| 使用者傳 | 機器人回覆 |
|---------|----------|
| 活動 | 還有名額的活動卡片 |
| 查詢 線上 | 搜尋結果卡片 |
| 查詢 E003 | 單一活動 |
| 訂閱 / 取消訂閱 | 更新訂閱狀態 |
| 我的ID | 自己的 userId |
| 其他文字 | 使用說明 |

注意 `handleTextMessage` 直接呼叫單元 05 的 `listEvents()`：**資料層和入口分開的好處**，網頁和 LINE 共用同一套資料功能。

**快速回覆**是訊息下方的按鈕。按下去等於使用者傳出那段文字：

```javascript
textMessage('你想做什麼？', ['活動', '查詢 線上', '訂閱', '說明'])
```

**Flex Message 卡片**用 JSON 描述版面，可以做出左右滑動的卡片。卡片上的按鈕使用 `message` 動作，按下去會傳出「查詢 E001」，機器人就會回覆這個活動。[卡片範例](./code/05-flex.gs)

設計自己的卡片：用官方的 [Flex Message Simulator](https://developers.line.biz/flex-simulator/) 拖拉設計，再用 [提示詞 02](./prompts/02-flex-message.md) 請 AI 改成函式。

> ⚠️ Flex Message 中的 text 不能是空字串，否則整則訊息會被拒絕。程式用 `e['說明'] || '（尚無說明）'` 避免這個問題。

---

### 訂閱與新活動通知

要主動推播，就要知道對方的 `userId`。程式在使用者加入好友或傳訊息時，自動記錄到「**使用者**」工作表。[名單程式](./code/06-users.gs)

| userId | 顯示名稱 | 加入時間 | 狀態 | 訂閱 | 最後互動 |
|--------|---------|---------|------|------|---------|

若已設定專用 LINE 測試帳號，可用以下步驟驗證[新活動推播](./code/07-push-notify.gs)。

1. 在 LINE 傳「訂閱」
2. 選單「**立即檢查新活動並通知**」（第一次執行只記錄現有活動）
3. 用單元 07 的管理介面或 `api-tester.html` 新增一個活動
4. 再執行一次「立即檢查新活動並通知」→ LINE 收到新活動卡片 🎉
5. 選單「安裝每小時檢查新活動觸發器」，之後就會自動通知

已通知過的活動編號記在指令碼屬性 `NOTIFIED_IDS`，不會重複通知。

### 帶做｜區分訂閱與推播

**老師示範**　展示訂閱狀態欄，說明加入好友與同意訂閱的差異。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
閱讀 event-system 的 getSubscribers，新增 countSubscribers08，只印出訂閱人數，不列 userId，不呼叫 linePush，也不設定觸發器。
```

**讀懂結果**　先找出符合條件的使用者，再決定是否發送。

**動手修改**　在測試副本只放兩位狀態為「好友」的假帳號（ID 用 U_DEMO_A 和 U_DEMO_B，避開會被排除的 U_TEST_USER），先讓一位訂閱，再讓兩位都訂閱。

**驗收**　人數從 1 變成 2，測試沒有推播。

**換你試試**　若有人已封鎖帳號，訂閱統計應如何處理？

---

## 第 4 節：正式部署的條件

Apps Script Web App 無法讀取 `X-Line-Signature` 標頭。`destination` 只核對收件帳號。教學直連只使用專用測試帳號和假資料，練完後關閉。

正式服務須使用能讀取原始請求內容及標頭的入口，本課程使用 Cloudflare Worker 的 `/api/line`。入口先驗證 LINE 簽章，通過後才處理，或經過已驗證的後端連線交給服務。正式環境應維持 Apps Script 的教學直連關閉。驗收時在 LINE 後台確認 Verify 成功，並測試使用者能收到回覆。[LINE 官方簽章文件](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/)

### 帶做｜確認入口會拒絕不合格的事件

**老師示範**　展示測試報告，指出未帶簽章與內容被更動的兩個案例。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
閱讀 event-web/test/worker.test.js 和 src/index.js，列出 LINE 測試中三次請求的預期狀態碼及轉送次數。不要讀設定、改檔或部署。
```

**讀懂結果**　驗簽用原始請求內容，核對成功才把事件交給 GAS。

**動手修改**　在 `event-web` 執行 `npm test`，對照測試中的斷言與模擬轉送紀錄。

**驗收**　三次預期為 401、401、200，只有一次模擬轉送。

**換你試試**　為什麼只核對機器人的 ID 無法取代簽章？

---

## 課堂練習（三選一）

> 選一題做。在 Antigravity 的 AI 對話中貼上提示詞，並加一句「寫在 `event-system` 資料夾」；AI 改完，你確認後再 `npx clasp push`。`{ }` 換成你的內容，先用測試資料。
> 練習的程式請新增成獨立檔案（例如 `21-practice08.gs`），函式名稱加上 `08` 結尾，避免和其他單元重複。改完記得**部署新版本**，LINE 才會使用新程式。

**獨立挑戰**　可用[實作紀錄表](../../resources/practice-record.md)記錄結果。先讀情境與完成標準，自己寫提示詞。卡住時再展開參考。完成後展示成品、自己改過的一項需求，以及正常和例外情況各一次的測試結果。

### 練習 A：部門公告一鍵推播

**情境：** 重要公告用 Email 常被忽略，大家比較常看 LINE。

**要做出：** 在「公告」工作表寫好公告，從選單一鍵推播給所有訂閱的同事，並記錄發送結果。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

```
我使用 Google Apps Script，專案中已有 LINE 共用模組（linePush(to, messages)、textMessage(text)），
Token 存在指令碼屬性 LINE_TOKEN，「使用者」工作表有 userId 欄位與「訂閱」欄位（是／否）。
請寫函式 pushAnnouncement08()：
1. 讀取「公告」工作表中「狀態」空白的第一筆公告（欄位：標題、內容、狀態、發送時間、發送人數）
2. 推播給「訂閱」為「是」的使用者，訊息格式：【公告】標題 + 內容
3. 發送前用 Browser.msgBox 顯示「將發送給 N 人」讓我確認
4. 發送後寫入狀態「已發送」、發送時間、成功人數；失敗的 userId 記到執行記錄
5. 加上 TEST_MODE：為 true 時只推播給指令碼屬性 ADMIN_USER_ID（我自己）
6. 加到自訂選單「LINE 工具 → 推播最新公告」
請加上繁體中文註解，並說明推播（Push）為什麼會用掉每月額度。
```

</details>

✅ **完成標準：** 測試模式下只有你自己收到；公告狀態正確更新；同一則公告不會被推播兩次。

### 練習 B：LINE 查分機

**情境：** 同事想在 LINE 直接問「分機 王小明」就得到答案。

**要做出：** 新增 LINE 指令「分機 關鍵字」，回覆符合的姓名、部門、分機。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

```
我使用 Google Apps Script，專案中已有 LINE 共用模組（lineReply(replyToken, messages)、textMessage(text)），
並已有處理文字訊息的 Webhook 程式。
請寫函式 handleExtension08(text, replyToken)：
1. 訊息格式是「分機 關鍵字」，例如「分機 王小明」或「分機 業務部」
2. 從「通訊錄」工作表（姓名、部門、職稱、分機）找出姓名或部門包含關鍵字的人
3. 最多回覆 5 筆，格式：姓名（部門／職稱）分機 xxxx
4. 超過 5 筆時提示「請輸入更完整的名字」；查不到時回覆「找不到，請確認名字是否正確」
5. 告訴我要在現有的指令判斷中哪裡加入這個指令
6. 寫 testExtension08()：用 replyToken 'TEST' 模擬測試（只印出、不送出）
請加上繁體中文註解。
```

</details>

✅ **完成標準：** 用 testExtension08 測試三種情況（1 筆、多筆、查無）都正確；部署新版本後在 LINE 實際查詢成功。

### 練習 C：每天早上推播今日行程

**情境：** 每天早上想先看一眼今天的會議和待辦，不想打開好幾個 App。

**要做出：** 每個工作日早上 8 點，自動把今天的日曆行程和到期待辦推播到你的 LINE。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

```
我使用 Google Apps Script，專案中已有 LINE 共用模組（linePush(to, messages)、textMessage(text)），
我的 LINE userId 存在指令碼屬性 ADMIN_USER_ID。
請寫：
1. morningBriefing08()：
   - 讀取我預設 Google 日曆今天的活動（時間、標題、地點）
   - 讀取「待辦」工作表中截止日是今天、狀態不是「完成」的項目
   - 組成一則訊息推播給我；兩者都沒有時，推播「今天沒有排定的行程 🎉」
   - 週六、週日不推播
2. setupMorningTrigger08()：安裝每天早上 8 點的時間觸發器，不重複安裝
請加上繁體中文註解，並估算一個月會用掉多少推播額度。
```

</details>

✅ **完成標準：** 手動執行時 LINE 收到正確的今日行程；週末執行不會推播；觸發器只有一個。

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
- [ ] 我用模擬測試驗證活動查詢，並能說明訂閱和新活動推播的流程
- [ ] 我能說出用 Apps Script 當 Webhook 的限制

> 課後練習：[練習題](./exercises/README.md)（答案在同一個資料夾）

接著學習 [單元 09：LINE × Gemini 智慧客服機器人 →](../09-line-ai-chatbot/)
