# 單元 05：Web App 與 API 基礎

> 把 Apps Script 部署成網址，讓網頁、LINE、其他程式都能跟它溝通。這是後面串接 AI Studio 與 LINE 的關鍵。

[← 上一單元](../04-triggers-and-forms/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../06-gemini-api/)

## 學習目標

完成本單元後，你能夠：

- 說明前端、後端、API、請求、回應的基本觀念
- 看懂與產生 JSON 資料
- 用 `doGet` / `doPost` 接收請求，回傳 JSON
- 將 Apps Script 部署為 Web App，並在修改後更新版本、保持網址不變
- 用 `UrlFetchApp` 呼叫自己的 API 與外部 API
- 說明 Web App 公開存取的風險，並用金鑰保護寫入操作

## 本單元檔案

| 類型 | 檔案 | 說明 |
|------|------|------|
| 程式 | [`code/00-setup.gs`](./code/00-setup.gs) | 建立「活動」範例資料與 API 金鑰 |
| 程式 | [`code/01-json-basics.gs`](./code/01-json-basics.gs) | JSON 的轉換、巢狀結構、日期問題 |
| 程式 | [`code/02-events-service.gs`](./code/02-events-service.gs) | **資料層**：活動的查詢、新增、修改、刪除 |
| 程式 | [`code/03-api.gs`](./code/03-api.gs) | **API 入口**：`doGet`、`doPost`、路由、金鑰檢查 |
| 程式 | [`code/04-test-client.gs`](./code/04-test-client.gs) | 用 `UrlFetchApp` 測試 API |
| 程式 | [`code/05-fetch-open-data.gs`](./code/05-fetch-open-data.gs) | 呼叫外部匯率 API、快取 |
| 工具 | [`code/api-tester.html`](./code/api-tester.html) | 在瀏覽器中測試 API 的網頁 |
| 提示詞 | [`prompts/01-sheet-api.md`](./prompts/01-sheet-api.md) | 分三步把試算表變成 API |
| 提示詞 | [`prompts/02-api-spec.md`](./prompts/02-api-spec.md) | 整理 API 規格（單元 07 會用到） |
| 提示詞 | [`prompts/03-call-external-api.md`](./prompts/03-call-external-api.md) | 呼叫外部 API |
| 練習 | [`exercises/README.md`](./exercises/README.md) | 觀念、讀程式、實作、應用 |
| 答案 | [`exercises/answers.md`](./exercises/answers.md)、[`answers-unit05.gs`](./exercises/answers-unit05.gs) | 練習題答案 |

---

## 第 1 節：前端、後端與 API

```
   前端（使用者看到的畫面）              後端（處理資料的程式）
 ┌─────────────────────┐   請求    ┌───────────────────────┐      ┌──────────┐
 │ 網頁、LINE、App       │ ───────▶ │ Apps Script Web App   │ ───▶ │ 試算表    │
 │                     │ ◀─────── │ doGet / doPost        │ ◀─── │          │
 └─────────────────────┘   回應    └───────────────────────┘      └──────────┘
                         （JSON）
```

| 名詞 | 白話說明 | 本單元的例子 |
|------|---------|------------|
| **API** | 程式和程式之間溝通的窗口 | 活動 API |
| **請求（Request）** | 「我要什麼」 | `?action=get&id=E001` |
| **回應（Response）** | 「給你這個」 | `{"ok":true,"data":{...}}` |
| **GET** | 取得資料，不改變任何東西 | 查詢活動 |
| **POST** | 送出資料，會改變資料 | 新增、修改、刪除活動 |
| **JSON** | 程式之間交換資料的格式 | 見第 2 節 |

**本單元做出的「活動 API」是後面所有單元的基礎：**

- 單元 07：AI Studio 產生的網頁呼叫它，顯示活動列表
- 單元 08：LINE 機器人呼叫它的資料層，回答「有哪些活動？」
- 單元 10：綜合專案的報名系統就建立在它上面

---

## 第 2 節：JSON

JSON 長得很像 JavaScript 的物件，但它是**文字**：

```json
{
  "ok": true,
  "data": [
    { "編號": "E001", "名稱": "入門工作坊", "名額": 30 },
    { "編號": "E002", "名稱": "提示詞實戰", "名額": 50 }
  ]
}
```

| 轉換 | 寫法 | 何時使用 |
|------|------|---------|
| 物件 → 文字 | `JSON.stringify(物件)` | 送出資料前、回應前 |
| 文字 → 物件 | `JSON.parse(文字)` | 收到資料後 |

**JSON 的規則：** 欄位名稱和文字都要用**雙引號**；沒有日期型別；不能有註解。

執行 [`code/01-json-basics.gs`](./code/01-json-basics.gs) 的四個範例，特別注意 `demoDate`：日期轉成 JSON 會變成 UTC 時間，所以 API 回傳前要先轉成 `yyyy-MM-dd` 文字。

---

## 第 3 節：準備資料與資料層

1. 建立新試算表「單元05活動API」，開啟 Apps Script
2. 把 `code/` 中 6 個 `.gs` 檔案新增進專案
3. 執行 `setup05`：建立「活動」工作表，並產生 API 金鑰（存在指令碼屬性 `API_KEY`）
4. 執行 `02-events-service.gs` 的 `testService`，確認資料層可以讀取

### 為什麼要分成「資料層」和「入口」？

```
                ┌──────────────────────┐
 網頁 ──▶ doGet/doPost（03-api.gs）──┐  │
                                     ├─▶ listEvents / addEvent …（02-events-service.gs）──▶ 試算表
 LINE ──▶ doPost（單元 08）───────────┘  │
 編輯器 ──▶ testService ─────────────────┘
```

- **資料層**（`02-events-service.gs`）：只負責操作試算表，包含資料驗證
- **入口**（`03-api.gs`）：只負責接收請求、檢查金鑰、回傳 JSON

這樣同一套資料功能可以給網頁、LINE、編輯器共用，修改一處、處處生效。

---

## 第 4 節：doGet、doPost 與路由

### 入口函式

| 函式 | 何時執行 | 取得資料 |
|------|---------|---------|
| `doGet(e)` | 有人用 GET 呼叫網址（例如瀏覽器打開網址） | `e.parameter`：網址 `?` 後的參數 |
| `doPost(e)` | 有人用 POST 呼叫網址 | `e.postData.contents`：送來的文字，用 `JSON.parse` 解析 |

### 路由表

[`code/03-api.gs`](./code/03-api.gs) 用一個物件對應 `action` 與要執行的函式：

```javascript
const ROUTES = {
  GET:  { hello: ..., list: ..., get: ... },
  POST: { add: ..., update: ..., delete: ... },
};
```

要新增功能，只要在路由表加一行。

### 回應格式

所有回應都使用相同的結構，前端只要檢查 `ok` 就知道成功或失敗：

```
成功：{ "ok": true,  "data": ... }
失敗：{ "ok": false, "error": "找不到活動：E999" }
```

### 不用部署就能測試

執行 `testDoGet`、`testDoPost`：它們自己組出一個假的 `e` 物件交給 `doGet` / `doPost`，結果印在執行記錄中。**先在編輯器測試成功，再部署**，可以省下很多時間。

---

## 第 5 節：部署為 Web App

### 第一次部署

1. 編輯器右上角「**部署 → 新增部署作業**」
2. 「選取類型」旁的齒輪 ⚙️ → **網頁應用程式**
3. 設定：
   - 說明：`活動 API v1`
   - 執行身分：**我**（程式用你的權限讀寫試算表）
   - 誰可以存取：**所有人**（不需要登入就能呼叫，前端和 LINE 才能使用）
4. 點「部署」，完成授權
5. 複製「**網頁應用程式網址**」（`https://script.google.com/macros/s/.../exec`）
6. 把網址存入指令碼屬性 `WEBAPP_URL`（`04-test-client.gs` 會用到）

### 測試 GET

在瀏覽器網址列貼上：

```
你的網址?action=hello&name=小明
你的網址?action=list
你的網址?action=list&keyword=線上
你的網址?action=get&id=E003
```

應該看到 JSON 回應。

### 測試 POST

- **方法 1**：執行 `04-test-client.gs` 的 `testApiWrite`（新增 → 修改 → 刪除，並測試錯誤金鑰）
- **方法 2**：下載 [`code/api-tester.html`](./code/api-tester.html)，用瀏覽器打開，貼上網址與金鑰後操作

### ⚠️ 修改程式後要更新版本

**Web App 網址執行的是「部署時的版本」**，修改程式並儲存後，網址的結果不會改變。

| 想要 | 做法 | 網址 |
|------|------|------|
| 更新程式、**網址不變** | 部署 → 管理部署作業 → ✏️ 編輯 → 版本：**新版本** → 部署 | 不變 ✅ |
| 建立另一個獨立的部署 | 部署 → 新增部署作業 | **產生新網址** |

> 單元 07、08 會把網址交給 AI Studio 和 LINE。網址一變，兩邊都要重新設定，所以請養成「編輯 → 新版本」的習慣。

---

## 第 6 節：安全觀念

存取權設為「所有人」= **任何知道網址的人，都能呼叫你的 API**。

本單元的保護方式：

| 操作 | 是否需要金鑰 | 理由 |
|------|:---:|------|
| GET 讀取活動 | 否 | 活動資訊本來就是公開的 |
| POST 新增、修改、刪除 | **是** | 會改變資料 |

另外，資料層也做了**伺服器端驗證**：

- 檢查必填欄位、日期格式、名額是否為正整數
- `update` 只允許修改特定欄位，送來 `已報名: 999` 會被忽略
- 不相信前端送來的任何資料

> 🔑 **金鑰分兩種：**
> - 本單元的 `API_KEY` 是「簡易門鎖」。若寫在前端網頁中，任何人都能從原始碼看到，只能擋住一般人。
> - Gemini API 金鑰、LINE Token 是**真正的機密**，只能存在 Apps Script 的指令碼屬性，**絕對不能**出現在前端。

---

## 第 7 節：UrlFetchApp：主動呼叫其他 API

`doGet` / `doPost` 是「別人呼叫我」；`UrlFetchApp` 是「我呼叫別人」。

```javascript
const res = UrlFetchApp.fetch(網址, {
  method: 'post',
  contentType: 'text/plain;charset=utf-8',
  payload: JSON.stringify(資料),
  muteHttpExceptions: true,   // 錯誤時不要直接中斷，讓我們自己處理
});
res.getResponseCode();         // 狀態碼：200 成功
JSON.parse(res.getContentText()); // 回應內容
```

### 延伸實作：匯率

執行 [`code/05-fetch-open-data.gs`](./code/05-fetch-open-data.gs) 的 `updateRateSheet`：呼叫免金鑰的匯率 API，把常用幣別的匯率寫入「匯率」工作表。

程式中示範了兩個好習慣：

1. **檢查狀態碼**：不是 200 就丟出清楚的錯誤
2. **快取**：`CacheService` 把結果存 6 小時，重複呼叫不用每次都連外部

> 單元 06 會用同樣的方式呼叫 **Gemini API**，單元 08 用它呼叫 **LINE Messaging API**。

---

## 第 8 節：練習題

完成 [`exercises/README.md`](./exercises/README.md)：

- **A. 觀念題**：GET 與 POST、JSON 解析、日期、部署版本、存取權、CORS
- **B. 讀程式**：路由表、伺服器端驗證
- **C. 實作**：統計 API、篩選、**免金鑰的報名 API**、參數檢查、匯率換算
- **D. 應用**：把自己的試算表變成 API，並整理成 API 規格

---

## 常見問題

**Q：瀏覽器打開網址，出現 Google 登入畫面或「需要權限」？**
A：部署時「誰可以存取」沒有選「所有人」。到「管理部署作業 → 編輯」修改。

**Q：出現 `Script function not found: doGet`？**
A：專案中沒有 `doGet` 函式，或部署的版本中還沒有。確認後部署新版本。

**Q：專案中可以有兩個 `doGet` 嗎？**
A：不行。一個專案只有一個 Web App 入口，用路由表依 `action` 分流。

**Q：網址最後是 `/dev`，別人打不開？**
A：`/dev` 是「測試部署作業」的網址，只有你自己登入時能用。給別人要用 `/exec` 的網址。

**Q：Apps Script 可以回傳 HTTP 狀態碼（例如 404）嗎？**
A：不行，Web App 一律回傳 200。所以用回應中的 `ok` 和 `error` 表示成功或失敗。

**Q：網頁呼叫時出現 CORS 錯誤？**
A：POST 請用 `Content-Type: text/plain`（見 `api-tester.html`），並確認網址是 `/exec` 結尾、存取權為「所有人」。

---

## 自我檢核

- [ ] 我能說明前端、後端、API、請求、回應的意思
- [ ] 我能看懂 JSON，並說出 `JSON.stringify` 與 `JSON.parse` 的用途
- [ ] 我能說明 `doGet` 與 `doPost` 分別在什麼時候執行、怎麼取得資料
- [ ] 我能部署 Web App，並在修改後更新版本、保持網址不變
- [ ] 我能說明「所有人」存取權的風險，以及金鑰的兩種等級
- [ ] 我能用 `UrlFetchApp` 呼叫 API 並檢查狀態碼
- [ ] 我完成了活動 API，並用瀏覽器與 `api-tester.html` 測試成功
- [ ] 我把 API 規格與網址記錄下來，準備在單元 07 使用

全部打勾後，前往 [單元 06：在 Apps Script 中使用 Gemini AI →](../06-gemini-api/)
