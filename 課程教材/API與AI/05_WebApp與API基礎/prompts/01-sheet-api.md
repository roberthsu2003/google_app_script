# 提示詞 01：把試算表變成 API（本單元實作）

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

> 這組提示詞用來在**另一份新試算表與專案**做出自己的版本。`event-system` 已有同名函式，不要貼到該專案。新專案先放入 `00-setup.gs`。

> 先執行 `setup05()` 建立「活動」工作表、應用程式介面（API）金鑰並記錄試算表識別碼（ID）。已有範例資料的專案只需執行 `saveCourseSpreadsheetId()`。建議分三步完成。

## 第 1 步：資料層

```
我使用 Google Apps Script（綁定在 Google 試算表）。
工作表「活動」第 1 列是標題：
編號 | 名稱 | 日期 | 地點 | 名額 | 已報名 | 說明
E001	Apps Script 入門工作坊	{今天加 7 天}	台北教室A	30	12	從零開始認識 Google Apps Script

專案的 00-setup.gs 已提供 getCourseSpreadsheet()，
它會依儲存的試算表 ID 開啟資料。
工作表名稱使用 00-setup.gs 的 EVENT_SHEET，不要重複定義。
請用這個函式寫資料層，讓部署為 Web App 時也能操作試算表：
1. listEvents(keyword)：回傳物件陣列，keyword 有值時在名稱、地點、說明中搜尋；
   日期轉成 yyyy-MM-dd 文字；每筆加上「剩餘名額」＝名額 − 已報名
2. getEvent(id)：回傳單一活動，找不到就 throw new Error('找不到活動：...')
3. addEvent(data)：檢查名稱、日期、名額必填，日期格式 yyyy-MM-dd，名額為正整數；
   編號自動產生（E001、E002…），用 LockService 避免重複編號
4. updateEvent(id, data)：只允許修改名稱、日期、地點、名額、說明
5. deleteEvent(id)
錯誤訊息請用清楚的繁體中文。
加上繁體中文註解。
```

## 第 2 步：網頁應用程式（Web App）入口

```
接續上面的資料層，請寫 Web App 的入口：
1. doGet(e)：
   依 e.parameter.action 執行 hello、list（可帶 keyword）、get（帶 id）
2. doPost(e)：解析 e.postData.contents 的 JSON，
   依 action 執行 add、update、delete
3. 用一個 ROUTES 物件對應 action 與函式，方便日後新增功能
4. 所有回應用 ContentService 回傳 JSON：
   成功 { ok: true, data }，失敗 { ok: false, error }
5. POST 必須帶 key，並與指令碼屬性 API_KEY 比對；GET 不需要金鑰
6. 寫 testDoGet()、testDoPost()，用模擬的 e 物件在編輯器中測試，不需要部署
請加上繁體中文註解。
```

## 第 3 步：部署與測試

```
請一步一步告訴我：
1. 如何把這個 Apps Script 部署為網頁應用程式（執行身分、存取權該怎麼選、為什麼）
2. 如何用瀏覽器測試 GET
3. 修改程式後，如何更新部署但保持網址不變
4. 寫一個用 UrlFetchApp 測試 POST 的函式，POST 的 contentType 使用 text/plain
```

📄 參考答案：[`code/02-events-service.gs`](../code/02-events-service.gs)、[`code/03-api.gs`](../code/03-api.gs)、[`code/04-test-client.gs`](../code/04-test-client.gs)
