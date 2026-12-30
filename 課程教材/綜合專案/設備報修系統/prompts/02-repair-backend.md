# 提示詞 02：報修規則與通知

> 參考答案：[`11-repair-service.gs`](../code/11-repair-service.gs)、[`12-api.gs`](../code/12-api.gs)、[`13-notify.gs`](../code/13-notify.gs)
>
> 報修系統的提示詞寫在〈建立試算表與報修規則〉、〈做出報修網頁〉、〈逾期提醒與每日彙整〉。這裡的版本用來做自己的題目，請換成自己的工作表和欄位，再交給人工智慧（AI）工具。
>
> `repair/gas` 已有同名函式，請在新的專案使用。

## 報修規則

🎯 **目的**　把報修、更新和取消的規則寫成程式。不管從網頁或 LINE 報修，都照同一套規則處理。

```text
公司設備壞了，同事都用口頭或訊息跟總務說，
常常漏掉或重複報修。我想用試算表做一個報修系統，
請幫我用 Google Apps Script 寫規則的部分。

我有兩張工作表：
「設備」：編號 | 名稱 | 地點 | 可報修 | 保管人
「報修」：編號 | 報修時間 | 設備編號 | 設備名稱 | 地點 | 問題 |
姓名 | Email | LINE userId | 狀態 | 處理說明 | 更新時間 | 已提醒

請幫我寫這四個函式：

1. 報修 createTicket({ equipmentId, problem,
   name, email, userId })
   - 「可報修」是「是」的設備才能報修
   - 問題要 2 到 200 字，姓名 1 到 30 字，
     開頭不能是 = + - @，免得被當成公式
   - 同一台設備如果還有「待處理」或「處理中」的報修，
     就不能再報修
   - 編號從 F001 開始，一筆一筆往下編
   - 可能有兩個人同時送出，請用 LockService 排隊，
     放開鎖之前先呼叫 SpreadsheetApp.flush()
   - 確認信等放開鎖之後再寄，
     信寄不出去，報修還是算成功
2. 查進度 queryTicket(編號, email)
   - 兩個都對才能看，
     錯的時候不要說是哪一個錯
3. 取消 cancelTicket(編號, { email 或 userId })
   - 要確認是本人，而且只有「待處理」可以取消
4. 更新進度 updateTicket(編號, 狀態, 處理說明)
   - 改成「已完成」一定要寫處理說明
   - 結案後就不能再改

還有兩件事請注意：
- 回傳給報修人的資料，
  不能有 Email 和 LINE userId
- 時間都存成 yyyy-MM-dd HH:mm 的文字

請加上繁體中文註解。
```

## 應用程式介面（API）

🎯 **目的**　讓網頁和 LINE 能使用報修規則，同時擋下沒有金鑰的人，也不公開保管人的資料。

```text
報修的規則寫好了，我想讓網頁和 LINE 也能使用。
請幫我寫 doGet 和 doPost。

誰都可以看的：
- GET ?action=equipment 回傳設備的編號、名稱、地點，
  不要讓外面的人看到保管人

要有金鑰才能用的：
- POST { key, action, ... }，
  key 要和指令碼屬性 API_KEY 一樣
- action 有 create、query、cancel、
  list、update、stats

LINE 傳來的：
- POST 的內容有 destination 和 events，
  就交給現成的 handleLineWebhook(body)

請注意：
- 成功回傳 { ok: true, data }，
  失敗回傳 { ok: false, error }
- create 只拿需要的欄位，
  就算網頁傳了 userId 也不要收，免得有人冒充

請加上繁體中文註解。
```

## 通知

🎯 **目的**　狀態改變時自動通知報修人，放太久沒處理時提醒總務，減少來回詢問。

```text
同事報修後常常來問「修好了沒」，
總務也會忘記還沒處理的報修。
我想讓系統自動通知，請幫我寫：

1. notifyReporter_(報修)：狀態改變時告訴報修人
   - 有綁定 LINE 就用 linePush，沒有就寄 Email
   - 回傳這次用的是哪一種方式
   - 通知失敗就記錄錯誤，
     不要影響已經更新好的狀態
2. remindOverdue()：提醒總務
   - 找出滿 3 天還沒結案、也還沒提醒過的報修
   - 合成一封信寄出，再到「已提醒」填上日期
3. dailySummary()：每天寄出還沒結案的清單和筆數
4. setupTriggers10()：
   - 每天 8 點寄彙整，9 點寄提醒
   - 執行很多次，也不會重複安裝

請加上繁體中文註解。
```
