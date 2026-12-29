# LINE 官方帳號與 Messaging API

[課程總覽](../../../README.md) › LINE機器人 › LINE 訂便當

- **適用情境**　總務每天在群組收便當訂單，要一則一則抄下來。做一個 LINE 機器人，讓同事自己看菜單、訂餐和取消，總務直接看統計。
- **先備知識**　完成「Web App 與 API 基礎」的 `doPost` 與部署，以及[建立型錄網站](../../網站設計與部署/建立型錄網站/README.md) 的 Wrangler 部署與 Secrets。
- **環境需求**　Google 試算表、人工智慧（AI）工具與 [clasp 同步環境](../../共用資源/clasp-sync.md)。〈用 Wrangler 部署 LINE 入口〉起需要 Wrangler、Cloudflare 帳號和 LINE 官方帳號，章節內有設定步驟。
- **完成標準**　模擬測試不會發出訊息。用手機傳「菜單」會收到 5 張便當卡片，傳「訂 A 2」後，試算表多一筆訂單。

本單元使用新的試算表和新的資料夾，不會動到前面單元的專案。

| 資料夾 | 內容 | 工具 |
| --- | --- | --- |
| `lunch/gas` | 菜單、訂單與回覆訊息的程式 | clasp |
| `lunch/worker` | 接收 LINE 訊息並驗證來源 | Wrangler |

> **操作方式**　依章節順序操作。請 AI 只改指定檔案，檢查差異後，自己執行 `npx clasp push`。操作方式與除錯提示詞見 [AI 提示詞撰寫指南](../../共用資源/ai-prompt-guide.md#練習操作)。

### 下 Prompt 前先認識這幾個關鍵字

| 專有名詞（關鍵字） | 先懂這個觀念 | 自己下 Prompt 時怎麼說 |
| --- | --- | --- |
| Webhook 與簽章驗證 | LINE 把訊息送到你的網址；由 Worker 驗證簽章確認不是假訊息 | 「由 Worker 驗證 LINE 簽章後再轉送給 GAS」 |
| `lineReply` 與 `linePush` | `Reply` 用在回覆當下訊息（免費）；`Push` 是主動推播（計額度） | 「一般回覆用 `lineReply`，定時提醒才用 `linePush`」 |
| 卡片訊息（Flex Message） | 像手機 App 一樣排版的漂亮卡片訊息（如菜單、統計卡） | 「請用 Flex Message 呈現今天的便當菜單」 |
| 模擬測試（`replyToken: 'TEST'`） | 還沒接上 LINE 帳號前，只印出訊息不真的發送 | 「`replyToken` 為 `TEST` 時只印出不送出」 |
| `LINE_RELAY_TOKEN` | Worker 與 Apps Script 之間的通關密碼，防止外人亂呼叫 | 「轉送請求要附上 `LINE_RELAY_TOKEN` 給 GAS 核對」 |

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [LINE 如何把訊息送到程式](./LINE如何把訊息送到程式.md) | 辨認訊息來源和回覆路徑 |
| [準備專案並模擬訂餐](./準備專案並模擬訂餐.md) | 不用 LINE 帳號，也能訂一份便當並看到統計 |
| [回覆與推播](./回覆與推播.md) | 區分主動推播與回覆，預覽提醒名單 |
| [用 Wrangler 部署 LINE 入口](./用Wrangler部署LINE入口.md) | 用手機訂便當，並收到提醒 |
| [課堂練習](./課堂練習.md) | 三選一，展示測試結果與修改內容 |
| [常見問題與自我檢核](./常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |
