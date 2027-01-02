# API與網頁工具

[課程總覽](../../README.md) › API與網頁工具

把試算表變成可查詢的網址，再做成內部登記小網頁。

**需要的工具**　clasp，以及 [Google Workspace MCP](../AppsScript入門/讓OpenCode連接GoogleWorkspace/README.md) 的模型情境協定（MCP）連線。

**本部的統一操作流程**

1. **準備資料**：照章節建立試算表，並放入範例資料。
2. **用 MCP 看表**：請人工智慧（AI）工具直接讀取試算表的欄位結構與範例資料。
3. **下 Prompt 寫程式**：AI 依實際欄位產出 `.gs` 與網頁檔，放進專案的 `gs` 資料夾。
4. **自己上傳部署**：檢查後執行 `npx clasp push`（需要網址時手動更新部署）。
5. **用 MCP 驗收**：請 AI 直接查試算表，核對寫入與扣庫存是否正確。

- [把試算表變成查詢網址（Web App 與 API 基礎）](./WebApp與API基礎/README.md)
- [做一個公司內部登記網頁（用品領用小工具）](./用HtmlService做內部小工具/README.md)
