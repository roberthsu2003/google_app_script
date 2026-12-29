[課程總覽](../../../README.md) › [單元 01A 連接 Google Workspace MCP](./README.md) › 02 安裝與連接：OpenCode Desktop

# 02 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [建立 Google Cloud 與 OAuth 用戶端](#area-1) ｜ [設定 opencode.jsonc 並登入](#area-2)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 請略過本章，直接前往下一章。

![從啟用服務、網址、登入到指定試算表的四個檢查點](../../共用資源/diagrams/workspace-mcp-gates.svg)

<a id="area-1"></a>

## 建立 Google Cloud 與 OAuth 用戶端

1. 建立空資料夾 `workspace-mcp` 並加入 `.gitignore`，寫入 `/opencode.jsonc` 與 `/client_secret*.json`，避免設定檔與憑證被納入版本控制。
2. 用練習帳號開啟 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers)，在「Quick setup for personal use」按「Set up personal mode」。
3. 建立新專案（Project），名稱填入 `Workspace 練習`，用戶端類型選 `Web application`。
4. 在「Authorized redirect URIs」加入回呼網址（Redirect URI）：`http://127.0.0.1:19876/callback`。
5. 勾選 `Use this client for an AI-powered agent`，同意政策後建立，並將 `Client ID` 與 `Client Secret` 存進密碼管理工具（不要貼到對話或截圖）。

<a id="area-2"></a>

## 設定 opencode.jsonc 並登入

1. 在 `workspace-mcp` 根目錄建立 `opencode.jsonc`，展開下方範本貼入。
2. 在編輯器將四處「填入用戶端識別碼」與「填入用戶端金鑰（Key）」換成剛剛保存的值後存檔。

<details>
<summary>展開完整 opencode.jsonc 範本（四個服務皆為唯讀權限）</summary>

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "sheets": {
        "type": "remote",
        "url": "https://sheetsmcp.googleapis.com/mcp/v1",
        "oauth": {
          "client_id": "填入用戶端識別碼",
          "client_secret": "填入用戶端金鑰",
          "scope": "https://www.googleapis.com/auth/spreadsheets.readonly",
          "callback_port": 19876,
          "redirect_uri": "http://127.0.0.1:19876/callback"
        }
      },
      "drive": {
        "type": "remote",
        "url": "https://drivemcp.googleapis.com/mcp/v1",
        "oauth": {
          "client_id": "填入用戶端識別碼",
          "client_secret": "填入用戶端金鑰",
          "scope": "https://www.googleapis.com/auth/drive.readonly",
          "callback_port": 19876,
          "redirect_uri": "http://127.0.0.1:19876/callback"
        }
      },
      "gmail": {
        "type": "remote",
        "url": "https://gmailmcp.googleapis.com/mcp/v1self",
        "oauth": {
          "client_id": "填入用戶端識別碼",
          "client_secret": "填入用戶端金鑰",
          "scope": "https://www.googleapis.com/auth/gmail.readonly",
          "callback_port": 19876,
          "redirect_uri": "http://127.0.0.1:19876/callback"
        }
      },
      "calendar": {
        "type": "remote",
        "url": "https://calendarmcp.googleapis.com/mcp/v1",
        "oauth": {
          "client_id": "填入用戶端識別碼",
          "client_secret": "填入用戶端金鑰",
          "scope": "https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/calendar.events.readonly",
          "callback_port": 19876,
          "redirect_uri": "http://127.0.0.1:19876/callback"
        }
      }
    }
  }
}
```

</details>

> Gmail 使用 `v1self`，不含寄信、回覆與轉寄，但仍有 `trash_message` 與 `create_filter`，請在工具設定停用。版本介面若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。

3. 重新開啟 `workspace-mcp`，在對話輸入 `/mcps`，逐一選擇服務並用練習帳號登入。

**練習提示詞**　在工具的新對話模擬排錯。

```text
我用 OpenCode Desktop 2.x 登入時遇到 redirect_uri_mismatch
或瀏覽器沒有回到工具。
請列出我可以自己檢查的地方。
只說明，不讀取設定檔、不改檔也不上傳。
```

**自己核對**　確認回呼網址與連接埠（Port）`19876` 一致，且 `/mcps` 中四個服務皆顯示已登入。

**換你試試**　開啟另一個空白資料夾，確認沒有載入這份專案設定，再切回 `workspace-mcp`。

[⬅️ 上一章](./01_安裝與連接_Antigravity外掛程式.md) ｜ [下一章 ➔](./03_測試四項服務連線.md)
