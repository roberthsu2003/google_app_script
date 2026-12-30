# 提示詞 01：把試算表變成 API（本單元實作）

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

> 這組提示詞用來在**另一份新試算表與專案**做出自己的版本。`event-system` 已有同名函式，不要貼到該專案。新專案先用〈準備資料與資料層〉的提示詞建立 `00-setup.gs`。

> 先執行 `setup05()` 建立「活動」工作表、應用程式介面（API）金鑰並記錄試算表識別碼（ID）。已有範例資料的專案只需執行 `saveCourseSpreadsheetId()`。建議分三步完成。

## 第 1 步：資料層

🎯 **目的**　先寫好讀取和修改試算表的函式。資料處理正確，後面接上網址時才容易找出問題。

```text
公司的活動資料都放在 Google 試算表，
我想用 Google Apps Script 做成一個服務，
讓網頁和其他程式也能查詢、新增活動。
程式會綁定在試算表。
我會分三次做，這是第一次，先處理資料。

「活動」工作表的第 1 列是標題：
編號 | 名稱 | 日期 | 地點 | 名額 | 已報名 | 說明
E001	Apps Script 入門工作坊	{今天加 7 天}	台北教室A	30	12	從零開始認識 Google Apps Script

請幫我寫這五個函式：
1. listEvents(keyword)：列出活動
   - 有給關鍵字時，從名稱、地點、說明裡找
   - 日期轉成 yyyy-MM-dd 的文字
   - 每一筆加上「剩餘名額」，就是名額減已報名
   - 用物件陣列回傳
2. getEvent(id)：查一場活動，
   找不到就 throw new Error('找不到活動：...')
3. addEvent(data)：新增活動
   - 名稱、日期、名額一定要有
   - 日期要是 yyyy-MM-dd，名額要是正整數
   - 編號自動往下排，像 E001、E002。
     用 LockService 避免兩筆拿到同一個編號
4. updateEvent(id, data)：修改活動，
   只能改名稱、日期、地點、名額、說明
5. deleteEvent(id)：刪除活動

專案的 00-setup.gs 已經有這兩樣，
請直接使用，不要重複寫：
- getCourseSpreadsheet()：打開試算表。
  部署成 Web App 以後，也要靠它找到資料
- EVENT_SHEET：工作表的名稱

錯誤訊息請用看得懂的繁體中文。
請加上繁體中文註解。
```

## 第 2 步：網頁應用程式（Web App）入口

🎯 **目的**　替上一步的函式加上對外的入口，讓別人用網址就能查詢和修改活動。

```text
資料的部分做好了，接下來是第二次。
我想讓別人用網址就能查詢和修改活動。

請接著剛才的程式，寫 Web App 的入口：
1. doGet(e) 負責查詢，看 e.parameter.action：
   - hello：打招呼
   - list：列出活動，可以加上 keyword
   - get：用 id 查一場
2. doPost(e) 負責修改，
   先讀出 e.postData.contents 裡的 JSON，再看 action：
   - add：新增
   - update：修改
   - delete：刪除
3. 用一個 ROUTES 物件，
   記下每個 action 要執行哪個函式，
   以後要加功能比較方便

都用 ContentService 回傳 JSON：
成功 { ok: true, data }，失敗 { ok: false, error }

查詢不用金鑰。
修改一定要帶 key，而且要和指令碼屬性 API_KEY 一樣，
不一樣就拒絕。

也請寫 testDoGet() 和 testDoPost()，
用假的 e 測試，讓我不用部署就能試。
請加上繁體中文註解。
```

## 第 3 步：部署與測試

🎯 **目的**　請 AI 帶你完成部署，並寫一支測試程式，確認網址上的查詢和修改都能使用。

```text
程式都寫好了，最後是第三次，
我要把它部署成網頁應用程式。
我是第一次做，請一步一步教我：

1. 怎麼部署？
   「執行身分」和「誰可以存取」要選哪一個，為什麼？
2. 怎麼用瀏覽器測試查詢？
3. 以後改了程式，要怎麼更新，
   網址才不會變？

修改活動的功能，沒辦法直接用瀏覽器測試。
請幫我寫一個函式，用 UrlFetchApp 送出 POST 來測試，
contentType 用 text/plain。
金鑰從指令碼屬性讀取，不要寫在程式裡。
```

📄 參考答案：[`code/02-events-service.gs`](../code/02-events-service.gs)、[`code/03-api.gs`](../code/03-api.gs)、[`code/04-test-client.gs`](../code/04-test-client.gs)
