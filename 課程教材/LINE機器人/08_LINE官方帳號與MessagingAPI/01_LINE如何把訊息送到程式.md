[課程總覽](../../../README.md) › [單元 08 LINE 官方帳號與 Messaging API](./README.md) › 01 LINE 如何把訊息送到程式

# 01 LINE 如何把訊息送到程式

同事不想每次都開網頁，希望在 LINE 傳「活動」兩個字，就能收到還有名額的活動。這一章先看懂訊息怎麼從 LINE 送到你的程式，再送回手機。

![LINE 收到使用者的訊息後送出 Webhook POST，程式讀取活動，再透過 Reply API 回覆。](../../共用資源/diagrams/api-and-webhook.svg)

| 名詞 | 說明 |
|------|------|
| **LINE 官方帳號** | 機器人在 LINE 上的身分，使用者加它為好友 |
| **Messaging API** | 讓程式透過官方帳號收發訊息的介面 |
| **事件通知（Webhook）** | 有事件發生時，LINE **主動呼叫你的網址**（Worker 驗簽後轉給 `doPost`） |
| **頻道存取權杖（Channel access token）** | 程式呼叫 LINE API 時使用的憑證（等同密碼） |
| **userId** | 每個使用者在你的官方帳號中的唯一識別碼 |

> ℹ️ 舊教學常用的 **LINE Notify 已於 2025 年 3 月 31 日結束服務**，通知功能請改用 Messaging API 的推播。

**比較網頁和 LINE 的請求**

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具說明每個角色負責什麼。只看回答，不用寫程式。

```text
請比較瀏覽器查活動、LINE 傳「活動」兩種請求，
說明 Worker、doPost、destination、events、lineReply 的角色，
並指出哪裡負責驗證簽章。
先在對話中給出範例與檢查方式，不改檔、不執行指令。
```

**自己核對**　Worker 負責驗證 LINE 的簽章，通過後轉給 Apps Script 的 `doPost`。`destination` 是收件的官方帳號，`events` 是發生的事件，`lineReply` 負責送出回覆。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 對照上方的圖，依序指出訊息經過哪些地方。
3. 追問：「只檢查 `destination` 能不能確認訊息來自 LINE？」答案是不能，因為知道帳號的人也能填入相同的值，還是要驗證簽章。

**換你試試**　使用者在 LINE 傳「活動」，但活動資料存在試算表。哪一個程式負責讀取試算表？

答案：Apps Script。Worker 只驗證簽章並轉送，不會讀取試算表。

---

[下一章 ➔](./02_準備專案並模擬活動.md)
