# 提示詞 02：報修規則與通知

> 參考答案：[`11-repair-service.gs`](../code/11-repair-service.gs)、[`12-api.gs`](../code/12-api.gs)、[`13-notify.gs`](../code/13-notify.gs)
>
> 專案中已有同名函式。寫自己的版本時，請人工智慧（AI）把函式名稱加上 `10x` 結尾並放在新檔案，避免重複定義。

## 報修規則

```text
我有一個 Google Apps Script 專案，試算表有兩張工作表：
「設備」：編號 | 名稱 | 地點 | 可報修 | 保管人
「報修」：編號 | 報修時間 | 設備編號 | 設備名稱 | 地點 | 問題 |
姓名 | Email | LINE userId | 狀態 | 處理說明 | 更新時間 | 已提醒
請寫報修服務：
1. createTicket({ equipmentId, problem, name, email, userId })
   - 只接受「可報修」是「是」的設備
   - 問題 2 到 200 字，姓名 1 到 30 字，開頭不能是 = + - @
   - 用 LockService，同一台設備只能有一筆
     「待處理」或「處理中」的報修
   - 編號從 F001 起依序產生
   - 釋放鎖之前呼叫 SpreadsheetApp.flush()
   - 釋放鎖之後再寄確認信，寄信失敗不影響報修成功
2. queryTicket(編號, email)：兩者都正確才回傳，
   錯誤訊息不要說是哪一項錯
3. cancelTicket(編號, { email 或 userId })：
   核對身分，只有「待處理」可以取消
4. updateTicket(編號, 狀態, 處理說明)：
   改成「已完成」一定要有處理說明，結案後不能再改
5. 回傳給報修人的資料不可以包含 Email 和 LINE userId
時間一律存成 yyyy-MM-dd HH:mm 的文字。
請加上繁體中文註解。
```

## 應用程式介面（API）

```text
請寫 doGet 和 doPost：
- GET ?action=equipment：任何人都能用，只回傳編號、名稱、地點，
  不要回傳保管人
- POST { key, action, ... }：key 要和指令碼屬性 API_KEY 相同，
  action 有 create、query、cancel、list、update、stats
- POST 內容有 destination 和 events 時是 LINE 的事件，
  交給現有的 handleLineWebhook(body)
- 成功回傳 { ok: true, data }，失敗回傳 { ok: false, error }
- create 只取需要的欄位，不要接受網頁傳來的 userId
```

## 通知

```text
請寫：
1. notifyReporter_(報修)：狀態改變時通知報修人。
   有 LINE userId 用 linePush，沒有就寄 Email，
   回傳使用的方式。失敗時記錄錯誤，不影響狀態更新
2. remindOverdue()：找出滿 3 天未結案、還沒提醒過的報修，
   合併成一封信寄給總務，寄出後在「已提醒」寫入日期
3. dailySummary()：每天寄出未結案的清單和數量
4. setupTriggers10()：每天 8 點彙整、9 點提醒，
   重複執行不會安裝兩次
```
