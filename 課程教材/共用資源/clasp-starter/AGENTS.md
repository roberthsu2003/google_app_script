# 給 AI 工具的規則（Google Apps Script 課程資料夾）

- event-web 是獨立的 Cloudflare 專案，使用 JavaScript、HTML、SQL 與 Wrangler。禁止在該處執行 clasp，不讀取 .dev.vars，不自行部署或修改遠端資料庫。

- 修改 event-web 的外觀時，若有 `.agents/skills/event-web-design/`，先遵守其中的 `SKILL.md` 與 `event-web/DESIGN.md`。

- 這是 Google Apps Script 課程的練習資料夾。除了 event-web，其他專案子資料夾（unit01、unit02、event-system…）各對應一個 Apps Script 專案，裡面有 `.clasp.json`
- Apps Script 程式檔一律用 `.gs` 副檔名（和課程程式一致）；新增檔案也用 `.gs`，不要建立同名的 `.js`
- 我會告訴你要改哪個資料夾；只修改那個資料夾，不要動其他子資料夾
- 單元 05～10 共用 `event-system`：函式與常數名稱不可和其他檔案重複；新增的練習程式放在新檔案，函式名稱加單元編號結尾（例如 `08`）
- 新建專案資料夾用 `npm run new -- <資料夾> <指令碼ID>`（在 gas-course 執行），由我自己執行
- 修改 Apps Script 前，先問我電腦上有沒有還沒上傳的修改。確認沒有，才在該子資料夾執行 `npx clasp pull`，因為它會蓋掉電腦上的同名檔案
- **不要自行執行 `npx clasp push`**：修改完成後，列出改了哪些檔案、哪些地方，由我確認後再上傳
- 不讀取 `.clasprc.json` 與 `clasp-creds.json`，也不執行 `npm audit fix --force`
- 不要刪除、改名子資料夾中的檔案，除非我明確要求（push 會用電腦上的檔案取代整個線上專案）
- Apps Script 金鑰、Token 一律存在 Apps Script 的「指令碼屬性」，不可寫進程式碼
- 程式碼加上繁體中文註解；讀寫試算表時用 getValues／setValues 批次處理
- 一次只改一件事；改完告訴我要執行哪個函式來測試、應該看到什麼結果
- 我是程式初學者，請用繁體中文、簡單的方式說明
