[課程總覽](../../../README.md) › [Cloudflare MCP](./README.md) › 安裝與連接：Antigravity 外掛程式

# 安裝與連接：Antigravity 外掛程式

本單元會讓人工智慧（AI）工具透過模型情境協定（MCP）連上你的 Cloudflare 帳號。請使用練習帳號操作，查詢官方文件與帳號狀態。

![AI 工具用 Wrangler 把電腦裡的檔案部署上線，用 MCP 查詢 Cloudflare 線上的 Worker、記錄與 D1](../../共用資源/diagrams/cloudflare-mcp.svg)

## 安裝並登入 Cloudflare 外掛程式

使用 Google Antigravity App 時，直接從市集安裝官方合作夥伴的 **外掛程式（Plugins）** 就能連上，不需要自己編輯設定檔，也不需要填寫金鑰（Key）。

1. 打開左側的 **外掛程式（Plugins）** 或 **市集（Marketplace）**。
2. 搜尋並安裝 **`Cloudflare`** 外掛程式。
3. 打開 **外掛程式管理員（Plugins Manager）**，點選 `Cloudflare` 的登入或連結帳號按鈕。
4. 在瀏覽器登入 Cloudflare 練習帳號。授權畫面中，於「Additional access」按 `Edit Permissions` 選擇 **`Read only`**（只給讀取權限），再按 `Authorize` 完成授權。

> **安全提醒**　即使只開讀取權限，也看得到帳號中的 Worker 程式與 D1 資料。請使用練習帳號；設定機密、部署與刪除仍由自己執行。

5. 在 Antigravity App 開啟新對話，貼上下方提示詞確認連線成功。

🎯 **目的**　確認 AI 連到的是你的 Cloudflare 帳號，而且查得到官方文件。這一步只查詢，不會修改。

**練習提示詞**　在已安裝外掛程式的 Antigravity App 工具中使用。

```text
我剛接好 Cloudflare 的 MCP，想確認有沒有連對。
請用 whoami 查出目前登入的 Cloudflare 帳號，
再用 docs 找出如何在本機預覽 Pages。
只查詢就好，不要新增、修改或刪除任何東西。
```

**自己核對**　對照 Cloudflare 後台的帳號名稱與識別碼，且回覆包含 `wrangler pages dev`。

> **為什麼這樣寫 Prompt**　第一次連線先用完全唯讀的 `whoami` 與 `docs`，並寫明「不要新增、修改或刪除」，能安全確認連對練習帳號且工具正常運作。

> 若帳號接錯或授權失效，回到外掛程式管理員重新連結練習帳號即可。

**換你試試**　請 Antigravity App 用 `docs` 查詢如何部署 Worker，核對回覆包含 `wrangler deploy`，且沒有改動任何線上設定。

[下一章 ➔](./安裝與連接_OpenCodeDesktop.md)
