# 辦公自動化

[課程總覽](../../README.md) › 辦公自動化

把試算表、信件、日曆與表單的重複工作交給程式。全程不需要背語法，只要在同一個工作區下提示詞（Prompt），就能完成從讀表、寫程式到驗收的流程。

**需要的工具**　clasp，以及 [Google Workspace MCP](../AppsScript入門/讓OpenCode連接GoogleWorkspace/README.md) 的模型情境協定（MCP）連線。

**本部的統一操作流程**

1. **準備資料**：照章節建立試算表，並放入範例資料。
2. **用 MCP 看表**：請人工智慧（AI）工具直接讀取試算表欄位，不用自己複製貼上描述欄位。
3. **下 Prompt 寫程式**：AI 依實際欄位寫好 `.gs` 程式檔，放進專案的 `gs` 資料夾。
4. **自己上傳執行**：你檢查後執行 `npx clasp push`，再到 Apps Script 執行或按選單測試。
5. **用 MCP 驗收**：請 AI 直接查試算表、Gmail 草稿、日曆或雲端硬碟，確認結果沒有漏掉。

> Antigravity App 的外掛程式全域可用；OpenCode Desktop 只要把 `.opencode/` 與 `.secret/` 放在 `gas-course`，就能在同一個工作區直接讀表又改程式，不用來回切換資料夾。

- [自動整理業績報表（Google 試算表自動化）](./Google試算表自動化/README.md)
- [自動寄信、排行程與產生 PDF（Gmail、日曆與雲端硬碟）](./Gmail日曆與雲端硬碟/README.md)
- [表單送出就自動回信與每日彙整（觸發器與 Google 表單）](./觸發器與Google表單/README.md)
