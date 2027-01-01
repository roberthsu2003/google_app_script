# 「Gmail、日曆與雲端硬碟」練習題

**練習檔案** ｜ [下載練習檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit03-exercise.zip)　內有練習要用的 `03-send-notifications.gs` 和答案程式，答案寫完再打開。

> 先執行 [`code/00-sample-data.gs`](../code/00-sample-data.gs) 的 `createSampleData03()`。
> 答案在 [answers.md](./answers.md)，C 部分完整程式在 [answers-unit03.gs](./answers-unit03.gs)。

## A. 觀念題

**A1.** `MailApp` 和 `GmailApp` 有什麼不同？只需要寄通知信時，建議用哪一個？為什麼？

**A2.** 寄信給 `me+abc@gmail.com`，信會寄到哪裡？本單元為什麼要用這種寫法？

**A3.** 「試算表自動化」強調要「批次寫入」，但 `sendNotifications()` 卻在每寄出一封後立刻寫入狀態。為什麼？

**A4.** 下面程式會印出什麼？
```javascript
console.log(fillTemplate('{{姓名}} 的分數是 {{分數}}', { 姓名: '小美' }));
```

**A5.** `folder.getFiles()` 回傳的不是陣列，而是「迭代器」。要怎麼取出每一個檔案？

**A6.** 用文件範本產生可攜式文件格式（PDF）時，為什麼一定要先 `doc.saveAndClose()` 才轉 PDF？

**A7.** `sendNotifications()` 不會重寄「失敗」的人。為什麼這樣設計？如果要重寄該怎麼做？

## B. 讀程式

閱讀〈實作：自動寄送個人化繳費通知信〉的參考答案 `code/03-send-notifications.gs`：

**B1.** 要把寄件者名稱改成「學務處」、主旨改成「【提醒】繳費截止日 {{截止日}}」，要改哪裡？
**B2.** 哪一行程式讓「已寄過的人」不會再收到信？
**B3.** 如果每封信都要副本（CC）給 `accounting@example.com`，要在哪個函式加什麼？

## C. 實作

操作步驟：

1. C 部分會用到〈實作：自動寄送個人化繳費通知信〉參考答案的 `NOTIFY_CONFIG`、`sendOne` 與 `getNotifyRecords`。先用練習檔案的 [`03-send-notifications.gs`](../code/03-send-notifications.gs) 取代 `unit03/gs` 中的同名檔案。
2. 請人工智慧（AI）把新函式寫在 `unit03/gs` 的新檔案，不執行上傳。
3. 自己執行 `npx clasp push`，重新整理編輯器後測試。
4. 對答案前，先刪除自己的練習檔，再複製答案檔到 `unit03/gs`，避免函式名稱重複。C1 是修改原有檔案，請依答案說明手動修改。

**C1.** 信件中加入「繳費帳號：台灣銀行（004）012-345678」，並讓金額顯示千分位（1200 → 1,200）。

**C2.** 寫 `sendSummaryToMe()`：寄一封摘要信給自己，用超文字標記語言（HTML）表格列出每個人的姓名、金額、寄送狀態，最後一列顯示合計。

**C3.** 寫 `addDueDateToCalendar()`：在截止日建立一個全天活動，標題是「繳費截止日（5 人，共 5050 元）」，說明欄列出每個人的姓名與金額。

**C4.** 寫 `retryFailed()`：只重寄「寄送狀態」以「失敗」開頭的人。
（測試方法：把某人的電子郵件（Email）改成錯誤格式例如 `abc`，寄送後再改回正確的，執行 `retryFailed`）

**C5.** 寫 `logInbox()`：把收件匣最近 10 封信的日期、寄件者、主旨、是否未讀，整理到「收件匣摘要」工作表。

**C6.** 寫 `listPdfFiles()`：把「郵件日曆練習/繳費通知單」資料夾中的 PDF 檔名、網址、建立時間，列到「檔案清單」工作表。先完成〈延伸實作：文件範本產生可攜式文件格式（PDF）〉，資料夾中才會有 PDF。

## D. 應用

選一個你身邊的情境，請人工智慧（AI）協助完成（記得先用加號別名寄給自己測試）：

- 生日祝福信：每天檢查名單，當天生日的人自動寄祝福（「觸發器與表單」學會觸發器後可以每天自動執行）
- 會議通知：從試算表讀取會議資料，寄出通知並建立日曆邀請
- 結業證書：用文件範本為每位學員產生 PDF 證書並寄出
