# 單元 08：LINE 官方帳號與 Messaging API

> 讓 Apps Script 透過 LINE 跟使用者對話：查詢資料、接收通知。

[← 上一單元](../07-ai-studio-frontend/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../09-line-ai-chatbot/)

## 學習目標

- 建立 LINE 官方帳號並啟用 Messaging API
- 理解 Webhook：LINE 把使用者訊息「轉送」到你的 Apps Script
- 能用回覆（Reply）與推播（Push）傳送訊息
- 能記錄使用者 ID，之後主動推播通知
- 了解訊息則數、免費方案與 LINE Notify 已停止服務等現況

## 核心觀念

- **LINE Notify 已於 2025 年 3 月停止服務**，通知功能改用 Messaging API
- **官方帳號與 Channel**：在 LINE Official Account Manager 建立官方帳號 → 啟用 Messaging API → 在 LINE Developers Console 取得 Channel access token
- **Webhook**：使用者傳訊息 → LINE 伺服器 → 呼叫你的 Web App 網址（`doPost`）
- **事件物件**：訊息內容、使用者 ID（`userId`）、`replyToken`
- **Reply 與 Push**：
  - Reply：回覆使用者剛傳的訊息，須使用 `replyToken`，有時效、只能用一次
  - Push：主動傳訊給指定使用者，會計入每月訊息則數
- **訊息類型**：文字、貼圖、圖片、Flex Message（卡片式訊息）
- **關閉自動回應**：在官方帳號後台關閉預設的自動回應訊息，避免干擾

## 實作：LINE 查詢與推播機器人

**情境：** 讓使用者在 LINE 上查詢單元 05 的資料，並在有新資料時收到通知。

1. 建立官方帳號、啟用 Messaging API、取得 Channel access token，存入指令碼屬性
2. 撰寫 `doPost(e)`：收到文字就原封不動回覆（鸚鵡機器人），確認 Webhook 連通
3. 指令功能：輸入「查詢 關鍵字」→ 從試算表搜尋並回覆結果
4. 記錄使用者：有人加好友或傳訊時，把 `userId` 存到「使用者」工作表
5. 推播通知：試算表新增資料時（或每日定時），推播給已登記的使用者
6. （延伸）用 Flex Message 做出卡片式的查詢結果

## AI 提示詞範例

```
我要用 Google Apps Script 當 LINE Messaging API 的 Webhook。
Channel access token 存在指令碼屬性 LINE_TOKEN。
請寫：
1. doPost(e)：解析 LINE 傳來的事件，處理 message（文字）與 follow 事件
2. 收到「查詢 xxx」時，呼叫單元 05 的 listEvents(xxx) 搜尋活動並回覆
3. 其他文字回覆使用說明
4. follow 事件時，把 userId 與時間記錄到「使用者」工作表
5. replyMessage(replyToken, text) 與 pushMessage(userId, text) 兩個共用函式
6. 列出在 LINE 官方帳號後台與 Developers Console 需要做的設定步驟
請加上繁體中文註解。
```

## 規劃中的教材檔案

- `prompts/`：Webhook、Reply/Push、Flex Message 提示詞
- `code/line.gs`（共用函式，後續單元沿用）、`code/line-bot.gs`
- `docs/line-setup.md`：LINE 官方帳號與 Channel 設定圖文步驟
- `exercises/`：圖文選單、每日提醒推播、Flex Message 卡片

## 自我檢核

- [ ] 我能說明 Webhook 的運作流程
- [ ] 我能分辨 Reply 與 Push 的使用時機與成本
- [ ] 我能取得並保存使用者的 userId
- [ ] 機器人沒反應時，我知道要檢查哪些地方
