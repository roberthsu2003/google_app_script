[課程總覽](../../README.md) › [單元 08 LINE 官方帳號與 Messaging API](./README.md) › 01 LINE 如何把訊息送到程式

單元 08 ｜ **01 LINE 如何把訊息送到程式** · [02](./02_準備專案並模擬活動.md) · [03](./03_回覆與推播.md) · [04](./04_正式部署的條件.md) · [05](./05_課堂練習.md) · [06](./06_常見問題與自我檢核.md)

# 01 LINE 如何把訊息送到程式

![LINE 收到使用者的訊息後送出 Webhook POST，程式讀取活動，再透過 Reply API 回覆。](../../resources/diagrams/api-and-webhook.svg)

| 名詞 | 說明 |
|------|------|
| **LINE 官方帳號** | 機器人在 LINE 上的身分，使用者加它為好友 |
| **Messaging API** | 讓程式透過官方帳號收發訊息的介面 |
| **事件通知（Webhook）** | 有事件發生時，LINE **主動呼叫你的網址**（Worker 驗簽後轉給 `doPost`） |
| **頻道存取權杖（Channel access token）** | 程式呼叫 LINE API 時使用的憑證（等同密碼） |
| **userId** | 每個使用者在你的官方帳號中的唯一識別碼 |

> ℹ️ 舊教學常用的 **LINE Notify 已於 2025 年 3 月 31 日結束服務**，通知功能請改用 Messaging API 的推播。

---

[🏠 回總覽](./README.md) ｜ [下一章 ➔](./02_準備專案並模擬活動.md)
