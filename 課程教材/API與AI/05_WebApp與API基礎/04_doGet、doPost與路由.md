[課程總覽](../../../README.md) › [單元 05 Web App 與 API 基礎](./README.md) › 04 doGet、doPost 與路由

單元 05 ｜ [01](./01_前端、後端與API.md) · [02](./02_JSON.md) · [03](./03_準備資料與資料層.md) · **04 doGet、doPost 與路由** · [05](./05_部署為WebApp.md) · [06](./06_安全觀念.md) · [07](./07_UrlFetchApp與主動呼叫其他API.md) · [08](./08_課堂練習.md) · [09](./09_常見問題與自我檢核.md)

# 04 doGet、doPost 與路由

<a id="chapter-nav"></a>

**本章導覽** ｜ [入口函式](#area-1) ｜ [路由表](#area-2) ｜ [回應格式](#area-3) ｜ [不用部署就能測試](#area-4) ｜ [讀懂成功與失敗回應](#area-5)

**練習提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請產生一段路由範例，把讀取活動的 doGet 與寫入的 doPost 分開。模擬查詢 E002、查無編號、未知操作，統一回傳 ok 和 data 或 error，不新增第二個同名入口。
先在對話中給出範例與檢查方式，不改檔、不執行指令。程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　已知編號成功，另兩項失敗。改成未知操作時，錯誤原因應不同於查無活動。

想自己從資料層開始寫，可以用[試算表 API 提示詞](./prompts/01-sheet-api.md)逐步完成。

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

[↑ 回到本章導覽](#chapter-nav)

<a id="area-3"></a>

## 回應格式

所有回應都使用相同的結構，前端只要檢查 `ok` 就知道成功或失敗：

```
成功：{ "ok": true,  "data": ... }
失敗：{ "ok": false, "error": "找不到活動：E999" }
```

<a id="area-4"></a>

## 不用部署就能測試

先在編輯器執行 `testDoGet`，應看到「線上」活動與查無 E999 的結果。再執行 `testDoPost`，應看到「日期」為必填，活動筆數保持不變。這兩個函式會組出模擬的 `e` 物件，讓你在部署前檢查路由與驗證。

<a id="area-5"></a>

## 帶做｜讀懂成功與失敗回應

**老師示範**　展示查無活動與查無關鍵字兩種回應。

**學生跟做**　將下方提示詞貼到 Antigravity App。若有改檔，依[練習步驟](../../共用資源/ai-prompt-guide.md#練習操作)自行檢查、同步並驗證。

```text
在 event-system 新增 routeCheck05，模擬呼叫 doGet，分別查 get 的 E002 與 E999。用 getContentText 讀 JSON，只印 ok 和編號或錯誤，不部署。
```

**讀懂結果**　`action` 決定要呼叫的函式，`ok` 決定應讀取 `data` 還是 `error`。

**動手修改**　再加一個不存在的 action，由自己同步後在 Apps Script 編輯器執行測試函式。

**驗收**　E002 成功，另兩次都失敗，能說明兩種失敗的原因。

**換你試試**　若省略 action，預期看到什麼？

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./03_準備資料與資料層.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./05_部署為WebApp.md)
