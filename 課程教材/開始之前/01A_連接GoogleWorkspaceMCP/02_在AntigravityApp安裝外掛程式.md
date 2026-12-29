[課程總覽](../../../README.md) › [單元 01A 連接 Google Workspace MCP](./README.md) › 02 在 Antigravity App 安裝外掛程式

# 02 在 Antigravity App 安裝外掛程式

**本章導覽** ｜ [動手做｜安裝四個官方外掛程式](#area-1) ｜ [動手做｜登入練習帳號並檢查權限](#area-2)

使用 Google Antigravity App 時，直接安裝官方外掛程式（Plugins）就能連上 Google Workspace。你不需要建立 Google Cloud 專案（Project），也不需要手動貼上金鑰（Key）或編輯設定檔。

<a id="area-1"></a>

## 動手做｜安裝四個官方外掛程式

1. 在 Antigravity App 開啟第 01 章建立的 `workspace-mcp` 資料夾。
2. 前往左側的 **外掛程式（Plugins）** 或 **市集（Marketplace）**。
3. 找到 **Google Workspace** 分類，或直接搜尋名稱，依序安裝以下四個官方外掛程式：
   - `Google Sheets`
   - `Google Drive`
   - `Gmail`
   - `Google Calendar`
4. 市集中另外還有 `Google Docs`，本單元暫時不需要安裝。

<a id="area-2"></a>

## 動手做｜登入練習帳號並檢查權限

1. 打開 **外掛程式管理員（Plugins Manager）**。
2. 逐一點選四個外掛程式的登入或連結帳號按鈕。
3. 在瀏覽器選擇沒有公司與客戶資料的「練習用 Google 帳號」，確認並完成授權。

> **重要安全提醒**　Antigravity App 的官方 Google Workspace 外掛程式同時具備讀取與寫入／寄信權限。請務必使用練習帳號，保留第 01 章的 `AGENTS.md` 規則，並在工具每次請求確認時只允許查詢操作。

4. 在 `workspace-mcp` 開啟新對話，貼上下方提示詞確認工具已就緒。

**練習提示詞**　在已安裝外掛程式的 Antigravity App 工具中使用。

```text
請列出目前可用的 Google Workspace 工具名稱。
這一步只查看工具清單，不要讀取、修改或寄送任何資料。
```

**自己核對**　回覆中應看得到 Sheets、Drive、Gmail 與 Calendar 相關工具，且沒有跳出讀取或寄信動作。

> 若帳號接錯、授權過期，或查詢時出現驗證錯誤，請回到外掛程式管理員重新連結該外掛程式的練習帳號。

**換你試試**　在外掛程式管理員確認四個外掛程式都顯示已連線，且信箱都是練習帳號。

只使用 Antigravity App 的話，可以略過第 03、04 章，直接前往 [05 測試 Google Sheets 連線](./05_測試GoogleSheets連線.md)。

[⬅️ 上一章](./01_認識GoogleWorkspace連線與安全界線.md) ｜ [下一章 ➔](./03_為OpenCode建立GoogleCloud與OAuth用戶端.md)
