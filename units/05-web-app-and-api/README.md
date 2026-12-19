# 單元 05：Web App 與 API 基礎

> 完成後，透過 Web App 網址就能查詢試算表裡的活動。請用新的試算表練習，並保留這個專案供單元 07～10 使用。

**老師示範**　從試算表追到 JSON 欄位。

**學生跟做**　部署活動查詢，修改關鍵字。

**全班驗收**　搜尋「線上」只有兩場。

> **跟做方式**　用 Antigravity App 跟做。沿用 GAS 專案時，先確認本機沒有未同步的修改，再於專案資料夾執行 `npx clasp pull`，請 AI 只改指定檔案、不執行上傳。自己檢查差異後再執行 `npx clasp push`。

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

- 單元 07：Antigravity App 產生的網頁呼叫它，顯示活動列表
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

1. 建立新試算表「單元05活動API」→「擴充功能 → Apps Script」→「⚙️ 專案設定」複製指令碼 ID
2. 在 Antigravity 終端機（`gas-course`）執行 `npm run new -- event-system "指令碼ID"`
3. 把教材 `units/05-web-app-and-api/code/` 的 `.gs` 檔（6 個，不要複製 `api-tester.html`）複製到 `event-system`，執行 `cd event-system` 與 `npx clasp push`（[步驟說明](../../resources/clasp-sync.md#每個單元開始時)）
4. 在 Apps Script 編輯器重新整理，執行 `setup05`，建立「活動」工作表，並在指令碼屬性儲存 `API_KEY` 與 `COURSE_SPREADSHEET_ID`
   > 💡 這個專案資料夾 `event-system` 會一路用到單元 10。範例活動的日期會從**執行當天**往後推算（7 天後、14 天後……），所以教材中看到的日期只是範例，和你的不同是正常的。課程上了一段時間、活動都過期時，再執行一次 `setup05` 即可更新日期（會清空「活動」工作表）。
5. 執行 `02-events-service.gs` 的 `testService`，確認資料層可以讀取

### 為什麼要分成「資料層」和「入口」？

![網頁、LINE、編輯器都透過入口呼叫同一個資料層，再讀寫試算表](../../resources/diagrams/data-layer.svg)

- **資料層**（`02-events-service.gs`）：只負責操作試算表，包含資料驗證
- **入口**（`03-api.gs`）：只負責接收請求、檢查金鑰、回傳 JSON

這樣同一套資料功能可以給網頁、LINE、編輯器共用，修改一處、處處生效。

Web App 在背景執行時，資料層依已儲存的 ID 用 `SpreadsheetApp.openById()` 開啟試算表。已有專案時，請依[既有專案更新步驟](../../resources/troubleshooting.md#更新既有專案的試算表設定)保留活動資料並更新部署。

### 帶做｜查出符合條件的活動

**老師示範**　投影試算表中的線上場次，再查看 `testService` 的輸出。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
在 event-system 新增 search05.gs，函式 search05 沿用 listEvents 查「線上」，只印出編號與名稱，不動 API 入口。
```

**讀懂結果**　查詢由資料層完成，回傳給外部的活動不含內部列號。

**動手修改**　換成一個不存在的關鍵字，再改回「線上」。

**驗收**　查無結果是空陣列，原始測試資料的線上場次為 E002、E005。

**換你試試**　改查「台北」，如何核對地點欄？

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

### 帶做｜讀懂成功與失敗回應

**老師示範**　展示查無活動與查無關鍵字兩種回應。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
在 event-system 新增 routeCheck05，模擬呼叫 doGet，分別查 get 的 E002 與 E999。用 getContentText 讀 JSON，只印 ok 和編號或錯誤，不部署。
```

**讀懂結果**　`action` 決定要呼叫的函式，`ok` 決定應讀取 `data` 還是 `error`。

**動手修改**　再加一個不存在的 action，由自己同步後在 Apps Script 編輯器執行測試函式。

**驗收**　E002 成功，另兩次都失敗，能說明兩種失敗的原因。

**換你試試**　若省略 action，預期看到什麼？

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

> 單元 07、08 會把網址交給 Antigravity App 和 LINE。網址一變，兩邊都要重新設定，所以請養成「編輯 → 新版本」的習慣。

### 帶做｜確認部署版本可被查詢

**老師示範**　在瀏覽器展示已部署網址回傳的活動清單。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
依 event-system 的 03-api.gs 產生兩個唯讀 GET 測試，用 BASE_URL 當占位符。第一個列出活動，第二個查 E003。不要執行或部署。
```

**讀懂結果**　部署網址後的查詢參數決定要讀取哪一筆。

**動手修改**　自己將 BASE_URL 換成測試專案的 /exec 網址，開啟後把 E003 改成 E002。

**驗收**　初始資料共六筆，E003 剩餘 0，E002 剩餘 2。

**換你試試**　如果編輯器測試正確但線上結果沒變，要核對哪個版本？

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

### 帶做｜驗算匯率換算方向

**老師示範**　對照「一元台幣可換多少外幣」與報表欄名。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
閱讀 event-system 的 updateRateSheet。新增 rateCheck05，用假設匯率 0.025 測試換算，加入零值檢查，不連線、不寫表。
```

**讀懂結果**　用 1 除以原匯率取得反向價格，除之前要檢查分母。

**動手修改**　依序以 0.025、0、0.05 執行。

**驗收**　輸出依序為 40、無效匯率提示、20。

**換你試試**　報表若要顯示 100 單位外幣的成本，該改哪一步？

---

## 課堂練習（三選一）

> 選一題做。先建立新試算表，用 `npm run new -- unit05-practice "指令碼ID"` 建立練習資料夾。在 Antigravity 的 AI 對話中貼上提示詞，並加一句「寫在 `unit05-practice` 資料夾」；AI 改完，你確認後再 `npx clasp push`。`{ }` 換成你的內容，先用測試資料。
> ⚠️ 不要寫進 `event-system`：同一個專案只能有一個 `doGet`／`doPost`。

**獨立挑戰**　可用[實作紀錄表](../../resources/practice-record.md)記錄結果。先讀情境與完成標準，自己寫提示詞。卡住時再展開參考。完成後展示成品、自己改過的一項需求，以及正常和例外情況各一次的測試結果。

### 練習 A：同事分機查詢 API

**情境：** 新同事常常問「某某的分機幾號」。

**要做出：** 輸入姓名或部門就能查到分機的 API，之後可以接網頁或 LINE。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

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

</details>

✅ **完成標準：** 部署後用瀏覽器查詢得到 JSON；回應中沒有私人手機；查不到時有清楚的錯誤訊息。

### 練習 B：庫存查詢與出貨 API

**情境：** 業務在外面跑客戶，想隨時查庫存，倉管出貨後也要更新數量。

**要做出：** GET 查詢庫存、POST 出貨扣庫存；出貨需要金鑰，庫存不足時拒絕。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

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

</details>

✅ **完成標準：** 不帶金鑰或金鑰錯誤會被拒絕；庫存不足時不扣庫存；出貨紀錄有新增；低庫存的商品有標示。

### 練習 C：簡易打卡 API

**情境：** 外勤同事沒有打卡機，想用手機打卡。

**要做出：** POST 上班／下班打卡寫入試算表，GET 查詢今天的出勤狀況。

<details>
<summary>參考 AI 提示詞（需要時展開）</summary>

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

</details>

✅ **完成標準：** 打卡碼錯誤會被拒絕；重複打卡不會重複寫入；today 的回應中沒有打卡碼。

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

> 課後練習：[練習題](./exercises/README.md)（答案在同一個資料夾）

接著學習 [單元 06：在 Apps Script 中使用 Gemini AI →](../06-gemini-api/)
