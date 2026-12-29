# 「建立型錄網站」參考答案

## A. 觀念題

**A1.** (a) 網頁　(b) 試算表　(c) D1　(d) Worker　(e) Apps Script 的 `PUBLIC_FIELDS`

**A2.** `public` 的檔案任何人都能下載，密碼就會外流。

**A3.** 使用者可以略過網頁，直接把資料送給 Worker。只有伺服器（Server）端的檢查擋得住。

**A4.** 沒有部署新版本。到「管理部署作業」按鉛筆圖示，版本選「新版本」再部署。

**A5.** 本機和線上各有一份 D1，資料不會互相同步。

## B. 結構化查詢語言（SQL）

**B1.**

```sql
SELECT * FROM inquiries ORDER BY id DESC LIMIT 3
```

**B2.**

```sql
SELECT product_name, SUM(quantity) AS total
FROM inquiries GROUP BY product_id
```

**B3.**

```sql
SELECT product_name, unit_price * quantity AS amount FROM inquiries
```

## C. 實作的檢查重點

**C1.** 由低到高時，第一項是白板筆組 180 元，最後一項是電動升降桌 12,800 元。排序後搜尋仍然正常。

**C2.** 只有 27 吋螢幕的按鈕改變。送出後，`/admin` 看得到這一筆。這題只改 `public/index.html`。

**C3.** 依序完成：在試算表新增「保固」欄並填資料，在 `PUBLIC_FIELDS` 加入「保固」，執行 `npx clasp push`，部署新版本，修改 `public/index.html` 顯示保固，最後執行 `npm run deploy`。Worker 會傳遞所有收到的欄位，不用修改。
