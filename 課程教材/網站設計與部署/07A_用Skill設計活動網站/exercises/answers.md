# 單元 07A 參考答案

**A1.** (a) `DESIGN.md`，它記錄外觀。(b) `SKILL.md`，每次改版都要遵守。(c) 提示詞，只適用於這次修改。

**A2.** 搜尋會失效。JavaScript 用 `$('keyword')` 找搜尋框，改名後找不到元件，後面的程式也可能停止執行。

**A3.** `npm run deploy`。網頁由 Cloudflare Worker 提供，`clasp push` 只同步 Apps Script。

**A4.** 不能。測試只檢查 Worker 的轉送、權限、日報與 LINE 簽章。手機版面要在瀏覽器確認。

**B1.** 檢查差異，`index.html` 應只有 `--radius-md` 從 10px 變成 4px。使用這個變數的統計數字與表單，圓角也會一起改變，按鈕則維持 6px。重新整理後，再確認搜尋「線上」有 2 場、清空後有 6 場。

[🏠 回練習題](./README.md)
