# 提示詞 01：個人化通知信（本單元實作）

> 先執行 `createSampleData03()` 建立「通知名單」。分兩步完成，兩步都在同一個對話。

## 第 1 步：寄送通知信

🎯 **目的**　依名單自動寄出每個人的繳費通知，並記錄寄送狀態，避免同一個人收到兩次。

```text
總務處每個月都要寄繳費通知，
每個人的金額不同，現在都是一封一封寫。
我想用 Google Apps Script 自動寄出，
程式會綁定在 Google 試算表。

資料在「通知名單」工作表，第 1 列是標題：
姓名 | Email | 金額 | 截止日 | 寄送狀態
王小明	me+test1@gmail.com	1200	{今天加 7 天，格式 yyyy-MM-dd}

請在 unit03/03-send-notifications.gs 寫兩個函式。

第一個是 sendNotifications()，寄信給所有還沒寄的人：
- 「寄送狀態」是空白的才寄
- 用 MailApp 寄 HTML 格式的信，
  寄件者名稱是「總務處」
- 設定放在最上面的常數 NOTIFY_CONFIG，方便我修改，
  裡面有 sheetName、senderName、
  subject、htmlTemplate。主旨和信件範本
  用 {{姓名}}、{{金額}}、{{截止日}} 標出要填的地方
- 寄之前用 MailApp.getRemainingDailyQuota()
  看今天還可以寄幾封，不夠就不要寄
- 每寄出一封，就馬上在「寄送狀態」寫上
  「已寄送」和時間，才不會重複寄
- 其中一封寄失敗時，寫上「失敗：錯誤訊息」，
  再繼續寄下一封（用 try...catch）
- 在執行記錄印出要寄給幾個人

第二個是 testSend()，讓我先看看信的樣子：
- 只用第一個人的資料，寄給我自己
  （Session.getEffectiveUser().getEmail()）

請先看 unit03/02-template.gs，
直接使用裡面的 fillTemplate，不要重複寫。
讀名單的部分請寫成 getNotifyRecords()，
每一筆回傳 { row: 第幾列, data: 這一列的資料 }，
寄一封信的部分寫成 sendOne(to, data)。
這些之後做 PDF 和練習時還會用到。
不要上傳，我會自己來。
請加上繁體中文註解。
```

## 第 2 步：重置功能

🎯 **目的**　清空寄送狀態，方便重複測試。清空後再執行，會把信重新寄出，只能用在測試名單。

```text
我想多測試幾次，
但寄過的人都有寄送狀態，不會再寄。

請在同一個檔案新增一個函式 resetStatus()，
把「寄送狀態」這一欄清空，標題要留著。
其他欄位和函式都不要動。
```

📄 參考答案：[`code/02-template.gs`](../code/02-template.gs)、[`code/03-send-notifications.gs`](../code/03-send-notifications.gs)

## 自己動手改

- 主旨加上截止日
- 把信件改成「活動通知」、「成績通知」等其他用途
- 金額顯示千分位（1,200）
