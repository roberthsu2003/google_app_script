# API與AI

[課程總覽](../../README.md) › API與AI

讓試算表可供網頁查詢，並在程式中使用 Gemini。

**需要的工具**　clasp。「Gemini 回饋分析」另需 Gemini API 金鑰。 直接查資料時使用[Google Workspace MCP](../開始之前/連接GoogleWorkspaceMCP/README.md) 的模型情境協定（MCP）連線。

用已連線的人工智慧（AI）工具查一次練習資料，再用 Apps Script 完成需要重複執行的工作。clasp 負責同步程式碼。兩邊可以開不同的對話，請確認使用同一個練習帳號。

| 單元 | 你可以怎麼驗證 |
| --- | --- |
| Web App 與 API 基礎 | 先從活動表算出剩餘名額，再比對瀏覽器查詢同一個編號的結果。 |
| HtmlService 內部工具 | 對照網頁、用品庫存與領用紀錄，檢查一次送出是否只扣一次庫存。 |
| Gemini 回饋分析 | 先看十筆範例回饋還有幾筆待處理，再查 Gemini 寫回的分類與分數，最後人工抽查語意。 |

- [網頁應用程式（Web App）與應用程式介面（API）基礎](./WebApp與API基礎/README.md)
- [用 HtmlService 做內部小工具](./用HtmlService做內部小工具/README.md)
- [在 Apps Script 中使用 Gemini AI](./在AppsScript使用Gemini/README.md)
