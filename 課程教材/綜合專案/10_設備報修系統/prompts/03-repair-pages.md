# 提示詞 03：報修網頁與管理頁

> 先完成第 03 章，確認 `http://localhost:8787/api/equipment` 看得到設備。
> 參考網頁：[`index.html`](../code/web/public/index.html)、[`admin.html`](../code/web/public/admin.html)

## 報修網頁（公開）

```text
只修改 repair/web/public/index.html，不要修改 Worker 和 repair/gas。
請做一個設備報修網頁（繁體中文、手機優先、單一 HTML 檔）。

API：
1. GET /api/equipment
   回傳 { "ok": true, "data": [
     { "編號": "EQ01", "名稱": "投影機", "地點": "3樓會議室" } ] }
2. POST /api/tickets
   送出 { "equipmentId": "EQ01", "problem": "沒有畫面",
          "name": "測試甲", "email": "test@example.com" }
   回傳 data：編號、設備名稱、地點、狀態、確認信
3. POST /api/tickets/query 和 /api/tickets/cancel
   送出 { "id": "F001", "email": "test@example.com" }
   回傳 data：編號、設備名稱、地點、狀態、處理說明、更新時間
失敗時回傳 { "ok": false, "error": "原因" }

畫面：
- 報修表單：設備下拉選單、問題、姓名、Email
- 網址有 ?item=EQ01 時，先選好那台設備
- 送出時停用按鈕並顯示「處理中…」，避免重複送出
- 成功後顯示編號，以及 LINE 綁定的文字「綁定 編號 Email」
- 失敗時顯示 error 的內容，保留已填的資料
- 查詢進度：輸入編號和 Email。狀態是「待處理」才出現取消按鈕
- 使用者輸入的內容用 textContent 顯示，不要用 innerHTML
- 網頁裡不可以出現任何金鑰或 script.google.com 的網址
```

## 管理頁（需要密碼）

```text
只修改 repair/web/public/admin.html，不要修改 Worker。
請做報修管理頁。每次請求都在標頭 X-Admin-Password 放入
當次輸入的密碼，不要把密碼存在瀏覽器。

API：
1. GET /api/admin/tickets：所有報修，新的在前面
   欄位有編號、報修時間、設備名稱、地點、問題、姓名、狀態、
   處理說明、已綁定LINE（true／false）、AI類別、AI急迫性、AI建議
2. POST /api/admin/tickets
   送出 { "id": "F001", "status": "處理中", "note": "明天到" }
   回傳 data：編號、狀態、通知（LINE 或 Email）
3. GET /api/admin/stats：最近 30 天的 day、total、open
4. POST /api/admin/stats：儲存今天的統計，回傳同上

畫面：
- 先輸入密碼，按「讀取報修」
- 表格預設只顯示未結案，可以切換成全部
- 未結案的每一列有處理說明欄位和「處理中」「已完成」按鈕
- 更新後顯示通知方式，並重新讀取
- 下方顯示每日統計，有「儲存今日統計」按鈕
- 資料用 textContent 顯示，不要用 innerHTML
```

> 測試時打開 F12 → Network，確認瀏覽器送出的請求中看不到 `GAS_API_KEY`。
