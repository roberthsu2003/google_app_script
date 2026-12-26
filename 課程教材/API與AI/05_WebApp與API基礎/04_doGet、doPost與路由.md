[課程總覽](../../../README.md) › [單元 05 Web App 與 API 基礎](./README.md) › 04 doGet、doPost 與路由

# 04 doGet、doPost 與路由

**本章導覽** ｜ [入口函式](#area-1) ｜ [路由表](#area-2) ｜ [回應格式](#area-3) ｜ [不用部署就能測試](#area-4) ｜ [讀懂成功與失敗回應](#area-5)

同一個網址會收到不同的要求：有人要看全部活動，有人只查 E003，管理員還要新增活動。這一章學會讓程式分辨每個請求，再交給對應的函式處理。

<a id="area-1"></a>

## 入口函式

| 函式 | 何時執行 | 取得資料 |
|------|---------|---------|
| `doGet(e)` | 有人用讀取請求（GET）呼叫網址（例如瀏覽器打開網址） | `e.parameter`：網址 `?` 後的參數 |
| `doPost(e)` | 有人用提交請求（POST）呼叫網址 | `e.postData.contents`：送來的文字，用 `JSON.parse` 解析 |

<a id="area-2"></a>

## 路由表

![網址的 action 決定執行 getEvent，id 指定 E003，最後回傳活動資料](../../共用資源/diagrams/route-request.svg)

[`code/03-api.gs`](./code/03-api.gs) 用一個物件對應 `action` 與要執行的函式：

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

**先預測三個請求的結果**

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具模擬三種請求。只看回答，不要貼到 `event-system`，否則會有兩個 `doGet`。

```text
請產生一段路由範例，把讀取活動的 doGet 與寫入的 doPost 分開。
模擬查詢 E002、查無編號、未知操作，
統一回傳 ok 和 data 或 error，不新增第二個同名入口。
先在對話中給出範例與檢查方式，不改檔、不執行指令。
程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　查詢 E002 成功，`ok` 是 `true`。查無編號和未知操作都失敗，`ok` 是 `false`，但兩個錯誤訊息應該不同。

1. 先自己寫下三個請求的 `ok` 會是什麼。
2. 複製上方的提示詞，貼到 AI 工具並送出，再比較結果。
3. 在回答的程式裡找出依 `action` 選擇函式的位置，和上方的路由表比較。

想自己從資料層開始寫，可以在另一份新試算表與專案使用[試算表 API 提示詞](./prompts/01-sheet-api.md)。

<a id="area-4"></a>

## 不用部署就能測試

1. 在編輯器點選 `03-api.gs`，執行 `testDoGet`。第一筆回應是 `"ok":true`，包含 E002 與 E005；最後一筆是 `{"ok":false,"error":"找不到活動：E999"}`。
2. 執行 `testDoPost`，應看到 `{"ok":false,"error":"「日期」為必填"}`。回到試算表，活動仍是 6 筆。

兩次執行都會出現紅色的錯誤記錄。這是程式故意測試錯誤情況並留下紀錄，只要最後顯示執行完畢就是正常。

這兩個函式會組出模擬的 `e` 物件，讓你在部署前檢查路由與驗證。

<a id="area-5"></a>

## 動手做｜讀懂成功與失敗回應

1. 回頭看 `testDoGet` 的執行記錄，比較成功與失敗的回應各有哪些欄位。
2. 把下方提示詞貼到 AI 工具。改好後檢查差異，自行執行 `npx clasp push`，再到編輯器測試。

   ```text
   在 event-system 新增 routeCheck05，
   模擬呼叫 doGet，分別查 get 的 E002 與 E999。
   用 getContent() 讀出 JSON 文字，
   只印 ok 和編號或錯誤，不部署。
   ```

3. 看懂重點：`action` 決定要呼叫的函式，`ok` 決定應讀取 `data` 還是 `error`。
4. 請 AI 再加一次 `action` 是 `test` 的呼叫。自己執行 `npx clasp push`，再執行 `routeCheck05`。
5. 核對結果：

   | 請求 | ok | 編號或錯誤 |
   | --- | :---: | --- |
   | `get`，E002 | true | E002 |
   | `get`，E999 | false | 找不到活動：E999 |
   | `test` | false | 不支援的 GET action：「test」，可用的有：hello, list, get |

**換你試試**　若省略 `action`，或用 `list` 搜尋不存在的關鍵字，各會看到什麼？

答案：省略時 `ok` 是 false，錯誤是「缺少 action 參數，例如 ?action=list」。搜尋不到時 `ok` 仍是 true，`data` 是空陣列 `[]`，因為查詢本身成功，只是沒有符合的資料。

---

[⬅️ 上一章](./03_準備資料與資料層.md) ｜ [下一章 ➔](./05_部署為WebApp.md)
