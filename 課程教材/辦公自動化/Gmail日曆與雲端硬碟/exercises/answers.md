# 「Gmail、日曆與雲端硬碟」練習題答案

## A. 觀念題

**A1.** `MailApp` 只能寄信；`GmailApp` 還能讀信、搜尋、建立草稿、加標籤。只寄通知建議用 **`MailApp`**，因為它要求的權限比較小（不需要讀取你的信件），授權時比較安全，也比較不會讓使用者擔心。

**A2.** 寄到 `me@gmail.com`。Gmail 會忽略 `+` 後面的文字。這樣練習時看起來是寄給 5 個不同的人，其實都寄回自己的信箱，不會打擾到真實的人。
（Google Workspace 帳號通常也支援，其他信箱服務則不一定。）

**A3.** 寄信是「做了就收不回來」的動作。如果全部寄完才一次寫入狀態，程式中途發生錯誤或超時時，已寄出的人沒有紀錄，下次執行會被**重複寄送**。在這種情況下，「正確」比「快」重要。而且寄信本身就很花時間，每列多寫一次狀態影響不大。

**A4.** `小美 的分數是 {{分數}}`。資料中沒有「分數」，`fillTemplate` 會保留原樣，讓你一眼看出範本和資料對不上。

**A5.** 用 `while` 迴圈搭配 `hasNext()`（還有下一個嗎？）與 `next()`（取出下一個）：
```javascript
const files = folder.getFiles();
while (files.hasNext()) {
  const file = files.next();
  console.log(file.getName());
}
```

**A6.** 對文件做的修改會先暫存在記憶體中，`saveAndClose()` 後才會真正寫入雲端。如果沒有先儲存，轉出的可攜式文件格式（PDF）會是取代前的範本，內容還是 `{{姓名}}`。

**A7.** 失敗通常有原因（例如電子郵件（Email）打錯），直接重寄只會再失敗一次，甚至寄到錯誤的地址。讓人先檢查、修正資料後再重寄比較安全。重寄方法：修正資料後，把該列的「寄送狀態」清空再執行 `sendNotifications()`，或寫一個 `retryFailed()`（見 C4）。

## B. 讀程式

**B1.** 修改最上方的 `NOTIFY_CONFIG`：
```javascript
senderName: '學務處',
subject: '【提醒】繳費截止日 {{截止日}}',
```

**B2.** `sendNotifications()` 中的：
```javascript
const todo = records.filter(r => r.data['寄送狀態'] === '');
```
只挑出「寄送狀態」空白的人。

**B3.** 在 `sendOne()` 的 `MailApp.sendEmail({...})` 中加入 `cc: 'accounting@example.com',`。
注意：CC 的人數也會計入每日配額，5 封信加 CC 會用掉 10 個配額。

## C. 實作

完整程式：[answers-unit03.gs](./answers-unit03.gs)

**C1.** 在 `fillTemplate` 中加入數字判斷：
```javascript
if (typeof value === 'number') {
  return value.toLocaleString('zh-TW'); // 1200 → 1,200
}
```
並在 `htmlTemplate` 中加入 `<p>繳費帳號：台灣銀行（004）012-345678</p>`。
這個修改會讓**所有**使用 `fillTemplate` 的數字都加上千分位，這正是把共用邏輯寫成函式的好處。

**C2.** 合計金額應為 **5050 元**（1200 + 800 + 1500 + 600 + 950）。

**C3.** 使用 `CalendarApp.getDefaultCalendar().createAllDayEvent(標題, 日期, { description: 說明 })`。

**C4.** 用 `String(狀態).startsWith('失敗')` 篩選。用 `String()` 包起來是因為空白儲存格可能不是文字。

**C5.** 使用 `GmailApp.search('in:inbox', 0, 10)`，每個 thread 用 `getMessages()[0]` 取得第一封信。

**C6.** 使用 `folder.getFilesByType(MimeType.PDF)` 只取出 PDF 檔。
