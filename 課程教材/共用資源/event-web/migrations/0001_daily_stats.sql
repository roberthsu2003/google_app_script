-- 每個台北日期只保留最後一次儲存的全站統計，不存個資。
CREATE TABLE daily_stats (
  day TEXT PRIMARY KEY,
  events INTEGER NOT NULL,
  seats INTEGER NOT NULL,
  signups INTEGER NOT NULL
);
