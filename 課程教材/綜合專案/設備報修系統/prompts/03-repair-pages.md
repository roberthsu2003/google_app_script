# 提示詞 03：報修網頁與管理頁

> 〈做出報修網頁〉做報修網頁，〈管理頁與每日統計〉做管理頁。先用人工智慧（AI）工具開啟 `gas-course` 再貼上。
> 做不出來時，對照完成檔：[`index.html`](../code/web/public/index.html)、[`admin.html`](../code/web/public/admin.html)

## 報修網頁（公開）

🎯 **目的**　做出同事用手機報修和查進度的網頁，掃描設備上的 QR code 就能直接填寫。

```text
我想讓同事用手機就能報修，也能自己查進度。
請幫我做 repair/web/public/index.html，
全部寫在這一個檔案，文字用繁體中文，
先以手機好操作為主。

同事會這樣使用：
- 從下拉選單選設備，填問題、姓名和 Email
- 掃描機器上的 QR code 進來時，
  網址會有 ?item=EQ01，請先幫他選好那台設備
- 送出後按鈕先停用，並顯示「處理中…」，
  免得連按好幾次
- 成功後看得到編號，
  還有綁定 LINE 用的文字「綁定 編號 Email」
- 失敗時顯示原因，已經填的內容要留著
- 用編號和 Email 查進度，
  「待處理」的才會出現取消按鈕

網頁要用的應用程式介面（API）已經做好了：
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
失敗時都回傳 { "ok": false, "error": "原因" }

為了安全，請注意：
- 顯示同事填的內容用 textContent，不要用 innerHTML
- 網頁裡不能有任何金鑰，
  也不能有 script.google.com 的網址

只改這個檔案就好，Worker 和 repair/gas 都不要動。
```

## 管理頁（需要密碼）

🎯 **目的**　做出總務的管理頁。輸入密碼後，才能查看所有報修並更新進度。

```text
總務需要一個頁面，看所有報修並更新進度。
請幫我做 repair/web/public/admin.html。

總務會這樣使用：
- 先輸入密碼，按「讀取報修」
- 看到一張表格，平常只列出還沒結案的，
  也可以切換成全部
- 還沒結案的每一列，可以寫處理說明，
  再按「處理中」或「已完成」
- 更新後，看得到是用 LINE 還是 Email 通知，
  表格也重新讀取
- 最下面有每日統計，和「儲存今日統計」按鈕

頁面要用的 API 已經做好了：
1. GET /api/admin/tickets：所有報修，新的在前面
   欄位有編號、報修時間、設備名稱、地點、問題、姓名、狀態、
   處理說明、已綁定LINE（true／false）、AI類別、AI急迫性、AI建議
2. POST /api/admin/tickets
   送出 { "id": "F001", "status": "處理中", "note": "明天到" }
   回傳 data：編號、狀態、通知（LINE 或 Email）
3. GET /api/admin/stats：最近 30 天的 day、total、open
4. POST /api/admin/stats：儲存今天的統計，回傳同上

為了安全，請注意：
- 每次請求都把當下輸入的密碼，
  放在標頭 X-Admin-Password
- 不要把密碼存在瀏覽器裡
- 顯示資料用 textContent，不要用 innerHTML

只改這個檔案就好，不要改 Worker。
```

> 測試時打開 F12 → Network，確認瀏覽器送出的請求中看不到 `GAS_API_KEY`。
