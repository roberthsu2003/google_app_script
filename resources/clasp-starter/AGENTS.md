# 給 AI 助手的規則（Google Apps Script 課程資料夾）

- 這是 Google Apps Script 課程的練習資料夾。每個子資料夾（unit01、unit02、event-system…）各對應一個 Apps Script 專案，裡面有 `.clasp.json`
- 電腦上的 `.js` 檔，在 Apps Script 線上是 `.gs` 檔
- 開始修改前，先在該子資料夾執行 `npx clasp pull`，取得線上最新版本
- **不要自行執行 `npx clasp push`**：修改完成後，列出改了哪些檔案、哪些地方，由我確認後再上傳
- 不要刪除、改名子資料夾中的檔案，除非我明確要求（push 會用電腦上的檔案取代整個線上專案）
- 金鑰、Token 一律存在 Apps Script 的「指令碼屬性」，不可寫進程式碼
- 程式碼加上繁體中文註解；讀寫試算表時用 getValues／setValues 批次處理
- 一次只改一件事；改完告訴我要執行哪個函式來測試、應該看到什麼結果
- 我是程式初學者，請用繁體中文、簡單的方式說明
