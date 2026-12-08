# 單元 05：Web App 與 API 基礎

> 完成後，透過 Web App 網址就能查詢試算表裡的活動。請用新的試算表練習，並保留這個專案供單元 07～10 使用。

[← 上一單元](../04-triggers-and-forms/) ｜ [回課程首頁](../../README.md)

## 學習目標

完成本單元後，你能夠：

- 說明前端、後端、API、請求、回應的基本觀念
- 看懂與產生 JSON 資料
- 用 `doGet` / `doPost` 接收請求，回傳 JSON
- 將 Apps Script 部署為 Web App，並在修改後更新版本、保持網址不變
- 用 `UrlFetchApp` 呼叫自己的 API 與外部 API
- 說明 Web App 公開存取的風險，並用金鑰保護寫入操作

## 第 1 節：前端、後端與 API

![瀏覽器發出 GET 並從 doGet 取得 JSON。LINE 收到訊息時發出 Webhook POST，程式再呼叫 Reply API 傳送回覆。](../../resources/diagrams/api-and-webhook.svg)

本單元先做上半部的活動查詢。Apps Script 收到請求後讀取試算表，再把活動資料包成 JSON 回給瀏覽器。下半部的 LINE 事件會在單元 08 實作。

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
2. 把[程式範例](./code/)中的 6 個 `.gs` 檔案新增進專案
3. 執行 `setup05`，建立「活動」工作表，並在指令碼屬性儲存 `API_KEY` 與 `COURSE_SPREADSHEET_ID`
   > 💡 範例活動的日期會從**執行當天**往後推算（7 天後、14 天後……），所以教材中看到的日期只是範例，和你的不同是正常的。課程上了一段時間、活動都過期時，再執行一次 `setup05` 即可更新日期（會清空「活動」工作表）。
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

Web App 在背景執行時，資料層依已儲存的 ID 用 `SpreadsheetApp.openById()` 開啟試算表。已有專案時，請依[既有專案更新步驟](../../resources/troubleshooting.md#更新既有專案的試算表設定)保留活動資料並更新部署。

---

## 第 4 節：doGet、doPost 與路由

想自己從資料層開始寫，可以用[試算表 API 提示詞](./prompts/01-sheet-api.md)逐步完成。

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

先在編輯器執行 `testDoGet`，應看到「線上」活動與查無 E999 的結果。再執行 `testDoPost`，應看到「日期」為必填，活動筆數保持不變。這兩個函式會組出模擬的 `e` 物件，讓你在部署前檢查路由與驗證。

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

**部署驗收**。用無痕視窗開啟以 `/exec?action=list` 結尾的網址。剛完成 `setup05` 時，JSON 應有 `"ok": true`，且 `data` 有 6 筆、編號 E001～E006。只測 `hello` 只能確認網址可呼叫。若 `list` 失敗，先在專案設定確認 `COURSE_SPREADSHEET_ID`，再到「執行項目」查看錯誤。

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

執行 [`code/05-fetch-open-data.gs`](./code/05-fetch-open-data.gs) 的 `updateRateSheet`，把常用幣別的匯率寫入「匯率」工作表。想換一個資料來源時，使用[外部 API 提示詞](./prompts/03-call-external-api.md)。

程式中示範了兩個好習慣：

1. **檢查狀態碼**：不是 200 就丟出清楚的錯誤
2. **快取**：`CacheService` 把結果存 6 小時，重複呼叫不用每次都連外部

> 單元 06 會用同樣的方式呼叫 **Gemini API**，單元 08 用它呼叫 **LINE Messaging API**。

---

## 課堂練習（三選一）

> 上課時**選一題**做。每題都用「AI 寫程式 → 自己執行 → 核對完成標準」的流程。提示詞中的 `{ }` 請換成你的內容；先用測試資料，成功後再套用到自己的工作資料。
> ⚠️ 練習請建立**新的試算表專案**，不要放進活動 API 專案：同一個專案只能有一個 `doGet`／`doPost`。


### 練習 A：同事分機查詢 API

**情境：** 新同事常常問「某某的分機幾號」。

**要做出：** 輸入姓名或部門就能查到分機的 API，之後可以接網頁或 LINE。

```
我使用 Google Apps Script（綁定在試算表）。「通訊錄」工作表欄位：
姓名、部門、職稱、分機、Email、私人手機
請寫 Web App：
1. doGet(e)：
   - ?action=search&q=關鍵字：姓名或部門包含關鍵字的人
   - ?action=departments：列出所有部門
2. 回傳 JSON 格式 { ok: true, data: [...] } 或 { ok: false, error: '訊息' }
3. 回傳資料**不可以包含「私人手機」欄**
4. 沒有 action 或關鍵字空白時，回傳清楚的錯誤訊息
5. 寫 testSearch()：組出模擬的 e 物件，不用部署就能測試
另外寫 createSampleDirectory() 建立 10 筆範例資料。
請加上繁體中文註解，並教我怎麼部署成 Web App、怎麼用瀏覽器測試。
```

✅ **完成標準：** 部署後用瀏覽器查詢得到 JSON；回應中沒有私人手機；查不到時有清楚的錯誤訊息。

### 練習 B：庫存查詢與出貨 API

**情境：** 業務在外面跑客戶，想隨時查庫存，倉管出貨後也要更新數量。

**要做出：** GET 查詢庫存、POST 出貨扣庫存；出貨需要金鑰，庫存不足時拒絕。

```
我使用 Google Apps Script（綁定在試算表）。「庫存」工作表欄位：
商品編號、商品名稱、庫存數量、安全庫存、更新時間
請寫 Web App：
1. doGet：?action=list 列出全部商品；?action=get&id=商品編號 查詢單一商品；庫存低於安全庫存的加上 low: true
2. doPost：接收 text/plain 的 JSON 字串 { action: 'ship', key, id, qty }
   - key 要和指令碼屬性 API_KEY 相同，否則拒絕
   - 庫存不足時拒絕並回傳目前庫存
   - 成功時扣庫存、更新時間，並在「出貨紀錄」工作表新增一列
   - 用 LockService 避免兩筆同時扣庫存出錯
3. 回傳 { ok, data } 或 { ok: false, error }
4. 寫 testGet()、testShip() 用模擬的 e 物件測試
請加上繁體中文註解。
```

✅ **完成標準：** 不帶金鑰或金鑰錯誤會被拒絕；庫存不足時不扣庫存；出貨紀錄有新增；低庫存的商品有標示。

### 練習 C：簡易打卡 API

**情境：** 外勤同事沒有打卡機，想用手機打卡。

**要做出：** POST 上班／下班打卡寫入試算表，GET 查詢今天的出勤狀況。

```
我使用 Google Apps Script（綁定在試算表）。請寫 Web App：
1. 「員工」工作表：員工編號、姓名、打卡碼（每人一組 6 位數字）
2. doPost：接收 text/plain 的 JSON { action: 'punch', id, code, type }，type 是 'in' 或 'out'
   - 員工編號與打卡碼不符就拒絕
   - 同一天重複打上班卡時，回傳已打過的時間，不重複寫入
   - 成功時在「打卡紀錄」寫入：日期、時間、員工編號、姓名、上班／下班
3. doGet：?action=today 回傳今天每位員工的上班、下班時間（不要回傳打卡碼）
4. 時間一律使用台北時區
5. 寫 testPunch()、testToday() 用模擬的 e 物件測試
另外寫 createSampleStaff() 建立 5 位範例員工。
請加上繁體中文註解，並說明為什麼打卡碼不能放在 GET 的網址參數。
```

✅ **完成標準：** 打卡碼錯誤會被拒絕；重複打卡不會重複寫入；today 的回應中沒有打卡碼。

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

**Q：前端怎麼知道找不到活動？**
A：本單元用 ContentService 回傳 JSON，程式透過 `ok` 和 `error` 回報查詢結果。瀏覽器仍可能遇到登入、轉址或其他 HTTP 錯誤。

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
- [ ] 我用 [API 規格範本](./prompts/02-api-spec.md)記錄了請求格式與網址，準備在單元 07 使用

接著學習 [單元 06：在 Apps Script 中使用 Gemini AI →](../06-gemini-api/)
