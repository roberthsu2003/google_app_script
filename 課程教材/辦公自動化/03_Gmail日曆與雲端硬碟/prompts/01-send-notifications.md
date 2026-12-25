# 提示詞 01：個人化通知信（本單元實作）

> 先執行 `createSampleData03()` 建立「通知名單」。建議分兩步完成。

## 第 1 步：寄送通知信

```
我使用 Google Apps Script（綁定在 Google 試算表）。
工作表「通知名單」第 1 列是標題：
姓名 | Email | 金額 | 截止日 | 寄送狀態
王小明	me+test1@gmail.com	1200	{今天加 7 天，格式 yyyy-MM-dd}

請寫程式：
1. fillTemplate(template, data)：把範本中的 {{欄位名稱}} 換成 data 物件中的值，
   日期格式化為 yyyy-MM-dd，找不到的欄位保留原樣
2. sendNotifications()：對「寄送狀態」空白的每一列，
   用 MailApp 寄出 HTML 格式的繳費通知信
   - 主旨與 HTML 範本放在程式最上方的設定區，
     使用 {{姓名}}、{{金額}}、{{截止日}} 佔位符
   - 寄件者名稱設為「總務處」
   - 每寄出一封，就立刻在「寄送狀態」寫入「已寄送 + 時間」
   - 用 try...catch 包住寄信，失敗時寫入「失敗：錯誤訊息」，繼續寄下一封
   - 寄送前用 MailApp.getRemainingDailyQuota() 檢查配額是否足夠
3. testSend()：只把第一位的信寄給我自己（Session.getEffectiveUser().getEmail()）
請加上繁體中文註解。
```

## 第 2 步：重置功能

```
請新增 resetStatus() 函式，清空「寄送狀態」欄（保留標題），方便我重複測試。
```

📄 參考答案：[`code/02-template.gs`](../code/02-template.gs)、[`code/03-send-notifications.gs`](../code/03-send-notifications.gs)

## 自己動手改

- 主旨加上截止日
- 把信件改成「活動通知」、「成績通知」等其他用途
- 金額顯示千分位（1,200）
