-- 每天一列。day 是主鍵，同一天儲存第二次時會更新原本的那一列。
CREATE TABLE daily_stats (
  day TEXT PRIMARY KEY,
  total INTEGER NOT NULL,
  open INTEGER NOT NULL
);
