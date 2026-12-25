# 提示詞 01：LINE Webhook 與指令（本單元實作）

> 本單元的程式已經完整提供在 `code/`。這些提示詞用來：請人工智慧（AI）解釋程式、或寫出你自己的版本後和參考答案比較。
> 專案中已有同名函式。寫自己的版本時，請 AI 把函式名稱加上 `08` 結尾並放在新檔案，避免重複定義。

## 第 1 步：用模擬資料做鸚鵡機器人

```
我要在 Google Apps Script 編輯器用假資料練習 LINE 事件。
專案已有 lineReply；replyToken 為 TEST 時會把回覆印在執行記錄。
1. 寫一個接收事件物件的函式，從文字事件讀取 message.text，
   再用 lineReply 回覆同一句話。
2. 寫一個模擬函式，用 TEST 和文字「活動」測試，執行記錄應印出相同文字。
3. 保留原本的 doPost 與教學直連開關，練習使用模擬函式。
請加上繁體中文註解。
```

## 第 2 步：指令與卡片

```
我已經有 lineReply(replyToken, messages) 和 listEvents(keyword) 兩個函式
（listEvents 回傳活動陣列，
欄位有 編號、名稱、日期、地點、名額、已報名、說明、剩餘名額）。
請寫 handleTextMessage(event, text)：
- 「活動」：回覆還有名額的活動，
  用 Flex Message carousel 卡片顯示（最多 12 張），
  每張卡片有名稱、日期、地點、說明、剩餘名額，
  以及一個「查看這個活動」按鈕（message action，傳出「查詢 編號」）
- 「查詢 關鍵字」：搜尋活動；關鍵字是 E 開頭三位數字時，查詢單一活動
- 其他文字：回覆使用說明，並附上快速回覆（quickReply）按鈕
請加上繁體中文註解。
```

## 第 3 步：使用者名單與推播

```
請新增：
1. 收到 follow 事件時，
   把 userId 與 LINE 顯示名稱（GET /v2/bot/profile/{userId}）記錄到「使用者」工作表，
   並回覆歡迎訊息
2. unfollow 事件時，把狀態改成「已封鎖」
3. 「訂閱」「取消訂閱」指令，更新使用者的訂閱欄位
4. notifyNewEvents()：找出還沒通知過的新活動（已通知的編號存在指令碼屬性），
   用 push API 推播給所有訂閱者；第一次執行只記錄、不推播
請說明 reply 與 push 在費用上的差別。
```

📄 參考答案：[`code/`](../code/README.md) 資料夾
