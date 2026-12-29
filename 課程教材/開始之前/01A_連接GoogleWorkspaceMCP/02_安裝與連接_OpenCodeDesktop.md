[課程總覽](../../../README.md) › [單元 01A 連接 Google Workspace MCP](./README.md) › 02 安裝與連接：OpenCode Desktop

# 02 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [建立 Google Cloud 與 OAuth 用戶端](#area-1) ｜ [設定專案等級 opencode.json 並登入](#area-2)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 請略過本章，直接前往下一章。

![從啟用服務、網址、登入到指定試算表的四個檢查點](../../共用資源/diagrams/workspace-mcp-gates.svg)

<a id="area-1"></a>

## 建立 Google Cloud 與 OAuth 用戶端

1. 在 Google Cloud 專案（Project）啟用要使用的服務。以 Google Sheets 為例，需啟用 `Sheets MCP API` 與 `Google Drive API`（畫面顯示「API 已啟用」即可），或透過 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers) 的個人模式一併啟用。
2. 建立類型為 `Web application` 的開放授權（OAuth）用戶端。
3. 在「已授權的重新導向 URI」填入：`http://127.0.0.1:19876/callback`。
4. 勾選 **「讓 AI 代理使用這個用戶端」**（`Use this client for an AI-powered agent`），按下「儲存」。
5. 在練習資料夾（例如 `workspace-mcp`）建立 `.secret` 資料夾與兩個純文字檔，分別填入用戶端識別碼與金鑰（Key），不要多留空白或換行：
   - `.secret/google-mcp-client-id`
   - `.secret/google-mcp-client-secret`
6. 在 `.gitignore` 加入 `.secret/`，避免憑證被納入版本控制（`opencode.json` 本身不會存放明文金鑰）。

> 不要將 `Client ID` 或 `Client Secret` 貼到對話或截圖中。

<a id="area-2"></a>

## 設定專案等級 opencode.json 並登入

先確認專案資料夾根目錄有以下檔案：

- `.secret/google-mcp-client-id`
- `.secret/google-mcp-client-secret`
- `.gitignore`
- `opencode.json`

1. 在專案根目錄建立 `opencode.json`，貼入下方已實測通過的 `sheets` 設定（`{file:...}` 會自動讀取 `.secret` 裡的內容，`offline_access` 可維持登入狀態）：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "sheets": {
        "type": "remote",
        "url": "https://sheetsmcp.googleapis.com/mcp/v1",
        "oauth": {
          "client_id": "{file:.secret/google-mcp-client-id}",
          "client_secret": "{file:.secret/google-mcp-client-secret}",
          "scope": "https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/spreadsheets offline_access",
          "callback_port": 19876
        }
      }
    }
  }
}
```

<details>
<summary>展開補充：一次加入 Drive、Gmail 與 Calendar 的同格式設定</summary>

如需在第 03 章一併測試四項服務，可在 `"servers"` 內照相同格式加入以下三項（Gmail 使用 `v1self`，不含寄信、回覆與轉寄，但仍有 `trash_message` 與 `create_filter`，請在工具設定停用）：

```json
{
  "drive": {
    "type": "remote",
    "url": "https://drivemcp.googleapis.com/mcp/v1",
    "oauth": {
      "client_id": "{file:.secret/google-mcp-client-id}",
      "client_secret": "{file:.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/drive.readonly offline_access",
      "callback_port": 19876
    }
  },
  "gmail": {
    "type": "remote",
    "url": "https://gmailmcp.googleapis.com/mcp/v1self",
    "oauth": {
      "client_id": "{file:.secret/google-mcp-client-id}",
      "client_secret": "{file:.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/gmail.readonly offline_access",
      "callback_port": 19876
    }
  },
  "calendar": {
    "type": "remote",
    "url": "https://calendarmcp.googleapis.com/mcp/v1",
    "oauth": {
      "client_id": "{file:.secret/google-mcp-client-id}",
      "client_secret": "{file:.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/calendar.events.readonly offline_access",
      "callback_port": 19876
    }
  }
}
```

</details>

2. 用 OpenCode Desktop 開啟這個專案資料夾。
3. 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**。
4. 開啟 `sheets`（及其他新增服務）的開關，在瀏覽器用練習帳號完成授權。
5. 回到清單確認服務左側亮起 **綠燈**。點右側 `...` 若看到 `Sign out`，就代表已登入成功。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。

**練習提示詞**　在工具的新對話模擬排錯。

```text
我用 OpenCode Desktop 2.x 登入時遇到 redirect_uri_mismatch
或瀏覽器沒有回到工具。
請列出我可以自己檢查的地方。
只說明，不讀取設定檔、不改檔也不上傳。
```

**自己核對**　確認 Google Cloud 的重新導向 URI 為 `http://127.0.0.1:19876/callback`，且「管理 MCP 伺服器」中的服務亮起綠燈。

**換你試試**　開啟另一個空白資料夾，確認沒有載入這個專案等級的 MCP，再切回原資料夾。

[⬅️ 上一章](./01_安裝與連接_Antigravity外掛程式.md) ｜ [下一章 ➔](./03_測試四項服務連線.md)
