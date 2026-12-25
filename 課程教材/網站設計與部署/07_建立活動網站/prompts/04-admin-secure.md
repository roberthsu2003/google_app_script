# 提示詞 04：管理活動與 D1 日報

先按[Wrangler 指南](../../../共用資源/event-web/README.md)填好本機設定。不要把設定檔交給人工智慧（AI）。

```text
請先閱讀 event-web/src/index.js 的路由，只修改 event-web/public/index.html。
保留列表、搜尋和統計。
檢查並補齊管理功能，已有的按鈕不可重複建立。
1. 讓管理者新增活動、修改名稱和確認後刪除。
   操作後重新讀取列表。
2. 每次管理請求 POST /api/events，標頭 X-Admin-Password 取自當次密碼欄位。
   Content-Type 使用 text/plain;charset=utf-8，
   內容依提示詞 01 第 4 段送 JSON 字串。
   不儲存密碼、不在前端設定 key、不讀取 .dev.vars。
3. 儲存今日統計送 {"action":"snapshot"}，查詢送 {"action":"history"}。
   回傳 data 是陣列，每筆包含 day、events、seats、signups。
   空陣列要提示先儲存。
4. 處理 403、502 和 ok:false。
   用 textContent 顯示外部文字。
5. 不部署。
   說明如何用錯誤密碼和測試活動驗收。
```

驗收時，先用錯誤密碼確認操作遭拒，再新增一場日期為下週的測試活動，改名後刪除。核對試算表與頁面一致，Network 中看不到 Google Apps Script（GAS）金鑰。
