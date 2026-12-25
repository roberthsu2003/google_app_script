# 提示詞 01：個人化通知信（本單元實作）

> 先執行 `createSampleData03()` 建立「通知名單」。分兩步完成，兩步都在同一個對話。

## 第 1 步：寄送通知信

```
我使用 Google Apps Script（綁定在 Google 試算表）。
工作表「通知名單」第 1 列是標題：
姓名 | Email | 金額 | 截止日 | 寄送狀態
王小明	me+test1@gmail.com	1200	{今天加 7 天，格式 yyyy-MM-dd}

請把程式寫在 unit03/03-send-notifications.gs，不執行上傳。
先閱讀 unit03/02-template.gs，直接沿用裡面的 fillTemplate，
不要重複定義。
請寫：
1. sendNotifications()：對「寄送狀態」空白的每一列，
   用 MailApp 寄出 HTML 格式的繳費通知信
   - 主旨與 HTML 範本放在程式最上方的設定區，
     使用 {{姓名}}、{{金額}}、{{截止日}} 佔位符
   - 寄件者名稱設為「總務處」
   - 每寄出一封，就立刻在「寄送狀態」寫入「已寄送 + 時間」
   - 用 try...catch 包住寄信，失敗時寫入「失敗：錯誤訊息」，繼續寄下一封
   - 寄送前用 MailApp.getRemainingDailyQuota() 檢查配額是否足夠
   - 執行記錄印出待寄送人數
2. testSend()：只把第一位的信寄給我自己（Session.getEffectiveUser().getEmail()）
請加上繁體中文註解。
```

## 第 2 步：重置功能

```
請在同一個檔案新增 resetStatus() 函式，
清空「寄送狀態」欄（保留標題），方便我重複測試。
```

📄 參考答案：[`code/02-template.gs`](../code/02-template.gs)、[`code/03-send-notifications.gs`](../code/03-send-notifications.gs)

## 自己動手改

- 主旨加上截止日
- 把信件改成「活動通知」、「成績通知」等其他用途
- 金額顯示千分位（1,200）
