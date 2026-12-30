[課程總覽](../../../README.md) › [Web App 與 API 基礎](./README.md) › doGet、doPost 與路由

# doGet、doPost 與路由

**本章導覽** ｜ [入口函式](#area-1) ｜ [路由表](#area-2) ｜ [回應格式](#area-3) ｜ [請 AI 寫 03-api.gs](#area-code) ｜ [不用部署就能測試](#area-4) ｜ [讀懂成功與失敗回應](#area-5) ｜ [先猜，再弄壞](#area-6)

同一個網址會收到不同的要求：有人要看全部活動，有人只查 E003，管理員還要新增活動。這一章學會讓程式分辨每個請求，再交給對應的函式處理。

<a id="area-1"></a>

## 入口函式

**先懂原理**　你在編輯器按「執行」，程式才會動。現在希望**有人打開網址**時，程式就自己執行。Google 的做法是約定好兩個函式名稱：收到 GET 就找 `doGet`，收到 POST 就找 `doPost`。所以名稱不能改，一個專案也各只能有一個。

括號裡的 `e` 是 Google 準備好的**信封**，對方送來的內容都放在裡面。例如打開 `?action=get&id=E003`，信封裡就是：

```js
e.parameter = { action: 'get', id: 'E003' }
```

| 函式 | 何時執行 | 取得資料 |
|------|---------|---------|
| `doGet(e)` | 有人用讀取請求（GET）呼叫網址（例如瀏覽器打開網址） | `e.parameter`：網址 `?` 後的參數 |
| `doPost(e)` | 有人用提交請求（POST）呼叫網址 | `e.postData.contents`：送來的文字，用 `JSON.parse` 解析 |

<a id="area-2"></a>

## 路由表

![網址的 action 決定執行 getEvent，id 指定 E003，最後回傳活動資料](../../共用資源/diagrams/route-request.svg)

這一章的 `03-api.gs` 用一個物件對應 `action` 與要執行的函式：

```javascript
const ROUTES = {
  GET:  { hello: ..., list: ..., get: ... },
  POST: { add: ..., update: ..., delete: ... },
};
```

要新增功能，只要在路由表加一行。

<a id="area-3"></a>

## 回應格式

所有回應都使用相同的結構，前端只要檢查 `ok` 就知道成功或失敗：

```
成功：{ "ok": true,  "data": ... }
失敗：{ "ok": false, "error": "找不到活動：E999" }
```

<a id="area-code"></a>

## 動手做｜請 AI 寫 03-api.gs

**為什麼需要它**　上一章的函式只有你能在編輯器執行。`03-api.gs` 是對外的窗口，負責看懂請求、檢查金鑰，再交給上一章的函式處理。

🎯 **目的**　做出對外的窗口。完成後，別人用同一個網址就能查活動，有金鑰的人才能修改。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具寫出入口程式。

```text
我想讓別人用同一個網址，
可以查活動，也可以新增、修改和刪除活動。

請先看 event-system 現有的檔案，
直接使用裡面的函式，再新增檔案 03-api.gs：

1. 用一個物件 ROUTES，記下每個 action
   要執行哪個函式，以後加功能只要加一行
   GET（查詢，不用金鑰）：
   - hello：回傳 message，內容是「你好，小明！」，
     名字來自參數 name，沒有就用「訪客」
   - list：列出活動，可以加 keyword
   - get：用 id 查一場
   POST（修改，要檢查金鑰）：
   - add：用 data 新增
   - update：用 id 和 data 修改
   - delete：用 id 刪除
2. doGet(e) 從 e.parameter 讀參數。
   doPost(e) 用 JSON.parse 讀 e.postData.contents
3. POST 要先檢查 key 和指令碼屬性 API_KEY 一樣，
   才能修改資料。不一樣就回傳「API 金鑰錯誤」。
   檢查的部分寫成 checkApiKey(key)。
   doGet 和 doPost 都交給
   handleRequest(method, params) 處理
4. 都用 ContentService 回傳 JSON：
   成功 { "ok": true, "data": … }
   失敗 { "ok": false, "error": "原因" }
5. 這兩種錯誤的訊息請照這樣寫：
   - 沒有 action：
     缺少 action 參數，例如 ?action=list
   - 不認識的 action：
     不支援的 GET action：「test」，
     可用的有：hello, list, get（寫成一行）
6. testDoGet()：用假的 e 呼叫兩次 doGet，
   先用 list 搜尋「線上」，再用 get 查 E999，
   印出回傳的文字
7. testDoPost()：用正確的金鑰送出一筆
   故意沒有日期的活動，印出回傳的文字。
   金鑰從指令碼屬性讀取，不要印出來

doGet 和 doPost 各只能有一個。
其他檔案不要動，也不要執行 clasp push 或部署。
請加上繁體中文註解。
```

**自己核對**　上傳前，先看懂再預測：

> **為什麼這樣寫 Prompt**　明確要求「先看現有檔案、直接使用裡面的函式」，讓路由檔只負責「接待分流」而不重寫讀表邏輯；以後試算表改欄位，只要改一個檔案。

1. 找出依 `action` 選擇函式的位置，和上方的路由表比較。
2. 找出檢查金鑰的位置。它要在執行新增、修改、刪除**之前**。
3. 自己寫下這三個請求的 `ok`：查 E002、查不存在的編號、要求不認識的操作。答案依序是 `true`、`false`、`false`，兩個錯誤訊息應該不同。
4. 在 `event-system` 執行 `npx clasp push`，重新整理編輯器。

想替自己的資料做一套，可以在另一份新試算表與專案使用[試算表 API 提示詞](./prompts/01-sheet-api.md)。程式一直修不好時，對照[完成檔](./code/03-api.gs)。

<a id="area-4"></a>

## 不用部署就能測試

1. 在編輯器點選 `03-api.gs`，執行 `testDoGet`。第一筆回應是 `"ok":true`，包含 E002 與 E005；最後一筆是 `{"ok":false,"error":"找不到活動：E999"}`。
2. 執行 `testDoPost`，應看到 `{"ok":false,"error":"「日期」為必填"}`。回到試算表，活動仍是 6 筆。

執行時可能出現紅色的錯誤記錄。這是程式故意測試錯誤情況並留下紀錄，只要最後顯示執行完畢就是正常。

這兩個函式會組出模擬的 `e` 物件，讓你在部署前檢查路由與驗證。

<a id="area-5"></a>

## 動手做｜讀懂成功與失敗回應

1. 回頭看 `testDoGet` 的執行記錄，比較成功與失敗的回應各有哪些欄位。
2. 把下方提示詞貼到 AI 工具。改好後檢查差異，自行執行 `npx clasp push`，再到編輯器測試。

   🎯 **目的**　部署前先在編輯器試一次，看懂查得到和查不到時，回應各長什麼樣子。

   ```text
   部署之前，我想先在編輯器裡測試 doGet 對不對。

   請在 event-system 新增一個函式 routeCheck05，
   假裝有人打開網址，呼叫 doGet 兩次：
   - action 是 get，查 E002
   - action 是 get，查 E999，這個編號不存在

   用 getContent() 讀出回傳的 JSON 文字，
   每次印出 ok。成功時再印編號，失敗時印錯誤訊息。

   doGet 本身不要改，也不要部署。
   ```

3. 看懂重點：`action` 決定要呼叫的函式，`ok` 決定應讀取 `data` 還是 `error`。
4. 請 AI 再加一次 `action` 是 `test` 的呼叫。自己執行 `npx clasp push`，再執行 `routeCheck05`。
5. 核對結果：

   | 請求 | ok | 編號或錯誤 |
   | --- | :---: | --- |
   | `get`，E002 | true | E002 |
   | `get`，E999 | false | 找不到活動：E999 |
   | `test` | false | 不支援的 GET action：「test」，可用的有：hello, list, get |

<a id="area-6"></a>

## 動手做｜先猜，再弄壞

程式不會猜你的意思，大小寫不同就當成不同的字。請 AI 在 `routeCheck05` 再加上下列四次呼叫，先寫下每一次的 `ok` 會是什麼，再上傳並執行。這次成功時改印筆數。

| 送出的參數 | 先猜 | 完成檔的結果 |
| --- | --- | --- |
| `action` 是 `List`，L 大寫 | 找得到嗎？ | false，不支援的 GET action：「List」 |
| `action` 是 `get`，`id` 是小寫的 `e002` | 找得到嗎？ | false，找不到活動：e002 |
| `action` 是 `add` | 用 GET 可以新增嗎？ | false，不支援的 GET action：「add」。會修改資料的功能只放在 POST |
| `action` 是 `list`，`Keyword` 是「線上」，K 大寫 | 會得到 2 筆嗎？ | true，但是有 **6 筆** |

最後一項沒有錯誤，結果卻不對。程式只認得 `keyword`，大寫的 `Keyword` 被當成沒有填，所以列出全部。查詢結果比預期多時，先檢查參數名稱。

**換你試試**　若省略 `action`，或用 `list` 搜尋不存在的關鍵字，各會看到什麼？

答案：省略時 `ok` 是 false，錯誤是「缺少 action 參數，例如 ?action=list」。搜尋不到時 `ok` 仍是 true，`data` 是空陣列 `[]`，因為查詢本身成功，只是沒有符合的資料。

---

[⬅️ 上一章](./準備資料與資料層.md) ｜ [下一章 ➔](./部署為WebApp.md)
