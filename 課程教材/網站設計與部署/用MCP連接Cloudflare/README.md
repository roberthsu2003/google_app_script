# 用模型情境協定（MCP）連接 Cloudflare，認識 Wrangler

[課程總覽](../../../README.md) › 網站設計與部署 › Cloudflare MCP 與 Wrangler

- **適用情境**　你要公布活動資訊、查詢報名率，再從資料庫（Database）核對報名人數。
- **先備知識**　會開啟終端機（Terminal）即可，不需要先做「建立型錄網站」或安裝 Wrangler。
- **環境需求**　Cloudflare 練習帳號、Node.js，以及能修改本機檔案、支援遠端 MCP 與開放授權（OAuth）的人工智慧（AI）工具。先建立或開啟 `gas-course` 資料夾。
- **完成標準**　核對 MCP 帳號、預覽 Pages 公告、部署 Worker、修正 E003 至 20%，再用 Wrangler 查出 D1 裡有 2 筆有效報名。

> 本單元是**選修延伸**，使用新的資料夾 `unit12` 和虛構資料，不會改動其他單元的網站。不需要先完成「Google Workspace MCP」。

> **操作方式**　先看 AI 打算做什麼，確認範圍後才同意。操作方式與除錯提示詞見 [AI 提示詞撰寫指南](../../共用資源/ai-prompt-guide.md#練習操作)。

## 和「Google Workspace MCP」有什麼不同

| | 「Google Workspace MCP」 | 「Cloudflare MCP 與 Wrangler」 |
| --- | --- | --- |
| 連接的服務 | Google Sheets、Google Drive、Gmail、Google Calendar | Cloudflare 的 Worker、記錄、D1 |
| 伺服器（Server） | 依工具選用官方外掛或各產品的伺服器 | 只要一個 |
| 登入前的準備 | 依工具選擇直接登入或建立 OAuth 用戶端 | 直接登入並選擇權限 |
| 練習的工作 | 查詢測試資料、核對連線 | 查看網站狀態、找出錯誤 |

> ⚠️ MCP 的網址和授權畫面更新很快。畫面不同時，以各章附上的 Cloudflare 官方文件為準。

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [用模型情境協定（MCP）連接 Cloudflare](./連接CloudflareMCP.md) | 只給讀取權限，核對帳號與官方文件 |
| [準備練習用的 Worker](./準備練習用的Worker.md) | 網址顯示報名率，並留下一種錯誤 |
| [用 Wrangler 預覽 Pages 活動公告](./Pages活動公告.md) | 在本機改公告，分辨三種服務的指令 |
| [核對模型情境協定（MCP）權限與操作規則](./核對MCP權限與操作規則.md) | AI 找得到你的 Worker，但不能修改 |
| [用對話查看線上狀態](./用對話查看線上狀態.md) | AI 查到的次數和後台相同 |
| [請人工智慧（AI）從記錄找出錯誤](./請AI從記錄找出錯誤.md) | 找出 E003 的錯誤，修正後顯示 20% |
| [用人工智慧（AI）建立 D1 並核對報名資料](./用D1核對報名資料.md) | 用說的建立資料庫，並核對 3 筆資料 |
| [課堂練習](./課堂練習.md) | 三選一，展示測試結果與修改內容 |
| [常見問題與自我檢核](./常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |
