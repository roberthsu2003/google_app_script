[課程總覽](../../../README.md) › [單元 11 連接 Google Workspace](./README.md) › 03 設定 Antigravity App 的專案連線

# 03 設定 Antigravity App 的專案連線

**本章導覽** ｜ [動手做｜在專案設定四個服務](#area-1) ｜ [動手做｜逐一登入](#area-2)

<a id="area-1"></a>

## 動手做｜在專案設定四個服務

用 Antigravity App 開啟 `sheets-mcp`，先記下模型情境協定（MCP）清單中原有的服務。只在確認設定內容後信任這個工作區（Workspace）。受限模式會阻擋專案設定。

1. 在專案（Project）根目錄開啟 `.agents/mcp_config.json`。若檔案不存在，依路徑建立資料夾和檔案，貼入下方範本。已有其他設定時保留原有服務。
2. 自己在編輯器將四處「填入用戶端識別碼」換成第 02 章的 `Client ID`。
3. 將四處「填入用戶端金鑰」換成同一組 `Client Secret`，保留雙引號後存檔。不要將金鑰交給對話工具。

<details>
<summary>展開完整設定檔，核對四個服務的名稱與網址</summary>

```json
{
  "mcpServers": {
    "sheets": {
      "serverUrl": "https://sheetsmcp.googleapis.com/mcp/v1",
      "oauth": {
        "clientId": "填入用戶端識別碼",
        "clientSecret": "填入用戶端金鑰"
      }
    },
    "drive": {
      "serverUrl": "https://drivemcp.googleapis.com/mcp/v1",
      "oauth": {
        "clientId": "填入用戶端識別碼",
        "clientSecret": "填入用戶端金鑰"
      }
    },
    "gmail": {
      "serverUrl": "https://gmailmcp.googleapis.com/mcp/v1self",
      "oauth": {
        "clientId": "填入用戶端識別碼",
        "clientSecret": "填入用戶端金鑰"
      }
    },
    "calendar": {
      "serverUrl": "https://calendarmcp.googleapis.com/mcp/v1",
      "oauth": {
        "clientId": "填入用戶端識別碼",
        "clientSecret": "填入用戶端金鑰"
      }
    }
  }
}
```

</details>

Gmail 使用 `v1self`。請在工具設定停用 `trash_message`、`create_filter` 及其他寫入工具。若無法逐項停用，拒絕任何寫入要求。

<a id="area-2"></a>

## 動手做｜逐一登入

1. 重新開啟練習資料夾。打開「Customizations → Installed → MCP Servers」，按「Authenticate」。若瀏覽器顯示授權碼，貼回應用程式的「Enter authorization code」，按「Submit」。
2. 每次選擇練習帳號，核對開放授權（OAuth）畫面上的應用程式與要求的權限。若超出你願意開放的範圍就取消。
3. 核對 `sheets`、`drive`、`gmail`、`calendar` 都已登入。清單出現名稱只表示設定已載入，第 05～08 章才會實際讀取資料。

> 看不到服務時，先確認開啟的是 `sheets-mcp` 本身，再依 [Antigravity App 官方設定說明](https://antigravity.google/docs/mcp/) 檢查檔案位置與欄位。

**練習提示詞**　在工具的新對話模擬排錯，若有【工具名稱】請換成你用的工具。

```text
我在 Antigravity App 的工作區看不到四個服務。
請列出我可以自己檢查的地方。
只說明，不讀取設定檔、不改檔也不上傳。
```

**自己核對**　應先查開啟的資料夾、.agents 內的檔名與工作區信任狀態。

**換你試試**　開啟另一個空白資料夾，確認沒有載入這份設定。若也有同名服務，檢查是否另有全域設定。再切回練習資料夾。

[⬅️ 上一章](./02_建立GoogleCloud專案與OAuth用戶端.md) ｜ [下一章 ➔](./04_設定OpenCodeDesktop的專案連線.md)
