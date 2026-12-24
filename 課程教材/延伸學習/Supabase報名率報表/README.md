# 選修實驗：用 Supabase PostgreSQL 比較每日報名統計

[課程首頁](../../../README.md) ｜ [教材總覽](../../README.md) ｜ [延伸學習](../README.md) ｜ **選修實驗**

完成單元 07 後，可把同一個查詢帶到 PostgreSQL。成品是最近兩天的報名率報表。本練習只用結構化查詢語言（SQL）編輯器和假資料，主線仍用 D1，不需要更換 Worker 或複製任何金鑰。

1. 在 [Supabase](https://supabase.com/dashboard) 建立獨立練習專案，先核對[方案限制](https://supabase.com/pricing)。開啟 SQL Editor，建立新查詢。
2. 老師先指出 `VALUES` 裡每列的欄位，再請學生預測哪天報名率較高。貼上以下 SQL，整段執行。`WITH` 定義的資料只供這次查詢使用。

```sql
WITH daily_stats(day, seats, signups) AS (
  VALUES (CURRENT_DATE - 1, 270, 108), (CURRENT_DATE, 270, 122)
)
SELECT day, seats, signups,
       ROUND(100.0 * signups / NULLIF(seats, 0)) AS rate
FROM daily_stats
ORDER BY day DESC;
```

3. 今天應顯示 45，昨天是 40。`NULLIF` 讓名額為零時的比例留空。試改今天的名額為零再測一次。

**人工智慧（AI）提示詞**

```text
請解釋這段 PostgreSQL 查詢，保留 WITH 假資料，加入剩餘名額，結果不能小於零。
只回傳查詢和驗收案例，不存取帳號、不建立永久資料表。
```

**獨立練習**　主管只想看報名率達 45% 的日期。恢復原資料後修改條件，驗收時應只剩今天，剩餘名額為 148。能說明查詢結果與主線 D1 資料互不影響，就完成本練習。

參考 [Supabase 資料庫指南](https://supabase.com/docs/guides/database/overview)。
