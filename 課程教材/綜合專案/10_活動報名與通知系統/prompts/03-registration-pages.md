# 提示詞 03：用人工智慧（AI）工具做報名頁與管理頁

> 先準備好活動網站 `event-web`。開始前把 Apps Script 部署為新版本，並用瀏覽器測試 `?action=list`。
> 參考網頁：[`code/register-page.html`](../code/register-page.html)、[`code/roster-page.html`](../code/roster-page.html)

## 報名網頁（公開）

```
建立 event-web/public/register.html，
保留首頁及 D1 日報，不修改 event-system 或執行 clasp。
請做一個活動報名網站（繁體中文、手機優先）。
後端是 Google Apps Script Web App：

BASE_URL = /api/events

API：
1. GET  {BASE_URL}?action=list
   回傳 { "ok": true, "data": [
     { "編號": "E001", "名稱": "Apps Script 入門工作坊",
       "日期": "執行日後第 7 天的 yyyy-MM-dd",
       "地點": "台北教室A", "名額": 30, "已報名": 12,
       "說明": "...", "剩餘名額": 18 } ] }
2. POST {BASE_URL}，body 為 JSON 字串，
   Content-Type 必須是 "text/plain;charset=utf-8"（避免 CORS 問題）
   報名：
   { "action": "register",
     "data": { "eventId": "E001", "name": "王小明", "email": "me@gmail.com" } }
   成功：
   { "ok": true,
     "data": { "報名編號": "R0001", "活動名稱": "...",
          "日期": "...", "地點": "...",
          "日曆連結": "https://calendar.google.com/...", "確認信": "已寄出" } }
   取消：{ "action": "cancel", "id": "R0001", "email": "me@gmail.com" }
   失敗：
   { "ok": false, "error": "錯誤訊息" }（HTTP 狀態碼一律 200，要看 ok 判斷）

畫面：
- 活動卡片：名稱、日期、地點、說明、報名進度條、剩餘名額；
  額滿時按鈕停用並顯示「已額滿」
- 按「我要報名」開啟表單（姓名、Email），
  送出時按鈕顯示「送出中…」並停用，避免重複送出
- 成功後顯示報名編號、「加入 Google 日曆」按鈕，
  以及 LINE 綁定說明：「加入官方帳號後傳送：綁定 報名編號 Email」
- 失敗時顯示 error 的內容
- 頁面下方有「取消報名」區塊（報名編號、Email）
- 網址有 ?event=E001 時，自動開啟該活動的報名表。
  只在第一次載入時開啟，報名成功後重新讀取活動，不可以清掉成功訊息
- 這個網站只使用公開 API，程式中不可以出現任何 API 金鑰
```

## 管理頁（需要金鑰，經由伺服器端）

```
沿用活動網站的 event-web/src/index.js，
每次讀取名單都要在伺服器端驗證管理密碼。
請新增「報名名單」頁面 event-web/public/roster.html
（需要輸入管理密碼，密碼存於環境變數 ADMIN_PASSWORD）。
報名名單需要 API 金鑰，金鑰存於環境變數 EVENTS_API_KEY，
不修改其他檔案，沿用 POST /api/events，
標頭 X-Admin-Password 使用當次輸入，Worker 自動加入 key，瀏覽器只送：
  { "action": "registrations", "eventId": "E001"（選填） }
  回傳 data 為陣列：
  [{ "報名編號", "報名時間", "活動編號", "活動名稱",
     "姓名", "Email", "已綁定LINE"(布林), "狀態" }]
轉送時 Content-Type 用 text/plain;charset=utf-8，並跟隨轉址。

管理頁內容：
- 上方：用 GET ?action=stats 的資料顯示統計卡片與各活動報名率長條圖
- 下拉選單選擇活動，顯示報名名單表格；已取消的列用灰色
- 「匯出 CSV」按鈕，Excel 開啟時中文要正常，
  = + - @ 開頭的內容前面加單引號，避免變成公式
- 金鑰不可以傳到瀏覽器
```

> 測試時打開 F12 → Network，確認瀏覽器送出的請求中看不到金鑰。
