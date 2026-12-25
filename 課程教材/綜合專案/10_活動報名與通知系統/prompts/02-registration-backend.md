# 提示詞 02：報名後端

> 參考答案：[`code/10-registration.gs`](../code/10-registration.gs)、[`code/11-notify.gs`](../code/11-notify.gs)、[`code/03-api.gs`](../code/03-api.gs)
>
> 專案中已有同名函式。寫自己的版本時，請 AI 把函式名稱加上 `10x` 結尾並放在新檔案，避免重複定義。

## 報名服務

```
我有一個 Google Apps Script 專案，已經有這些函式：
- readEvents()：讀取「活動」工作表，每筆有 _row（列號）、
  編號、名稱、日期（yyyy-MM-dd）、地點、名額、已報名、剩餘名額
- getEvent(id)、getEventSheet()

請寫報名服務：
1. 「報名」工作表欄位：
   報名編號 | 報名時間 | 活動編號 | 活動名稱 | 姓名 |
   Email | LINE userId | 狀態 | 已提醒
2. registerForEvent({ eventId, name, email })：
   - 驗證姓名必填、Email 格式；Email 存成小寫
   - 姓名與 Email 不接受 = + - @ 開頭，避免被試算表當成公式
   - 用 LockService 避免多人同時報名造成超賣
   - 檢查活動存在、還有名額、同一個 Email 沒有重複報名
   - 報名編號 R0001 起依序產生
   - 「活動」工作表的已報名 +1，釋放鎖之前呼叫 SpreadsheetApp.flush()
   - 鎖釋放後再寄確認信；寄信失敗不影響報名成功
3. cancelRegistration(報名編號, email)：
   兩者都正確才能取消，狀態改為「已取消」，已報名 -1
4. 回傳給前端的資料不可以包含 LINE userId
請加上繁體中文註解。
```

## 通知

```
請寫：
1. calendarLink(event)：
   產生「加入 Google 日曆」的網址（calendar.google.com/calendar/render?action=TEMPLATE），
   全天活動
2. sendConfirmation(reg, event)：HTML 確認信，
   姓名與活動名稱放進 HTML 前先轉換 < > & 等符號，
   包含報名編號、日期、地點、日曆連結，
   以及「在 LINE 傳『綁定 報名編號 Email』可以收到 LINE 提醒」的說明
3. remindTomorrow()：找出明天的活動中「已報名」且「已提醒」為空的報名；
   有 LINE userId 的用 linePush（我已經有這個函式），沒有的寄 Email；
   完成後在「已提醒」寫入 LINE 或 Email
4. setupTriggers10()：每天 9 點執行 remindTomorrow，重複執行不會安裝兩次
```

## 應用程式介面（API）

```
我的 doPost 用 ROUTES 物件分派 action，所有 POST 都要檢查 API 金鑰。
請修改成：
- 新增 register、cancel 兩個「公開」的 POST action（不需要金鑰），
  用 PUBLIC_POST 陣列列出
- 新增 registrations（需要金鑰）：回傳報名名單，可以用 eventId 篩選
【貼上 03-api.gs】
```
