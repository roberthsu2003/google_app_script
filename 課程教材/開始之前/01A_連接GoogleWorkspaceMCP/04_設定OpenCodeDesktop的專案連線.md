[課程總覽](../../../README.md) › [單元 01A 連接 Google Workspace MCP](./README.md) › 04 設定 OpenCode Desktop 的專案連線

# 04 設定 OpenCode Desktop 的專案連線

**本章導覽** ｜ [動手做｜在專案設定四個服務](#area-1) ｜ [動手做｜逐一登入](#area-2)

> 若你只使用 Antigravity App，請略過本章，直接前往第 05 章「測試 Google Sheets 連線」。

<a id="area-1"></a>

## 動手做｜在專案設定四個服務

用 OpenCode Desktop 2.x 開啟 `workspace-mcp`，先記下模型情境協定（MCP）清單中原有的服務。第 2 版使用 `mcp.servers`，每一項的 `scope` 都要求唯讀權限。回呼網址（Redirect URI）必須與第 03 章完全一致。

> 本章依 OpenCode Desktop 2.x 文件整理。不同版本的介面或設定欄位若有變動，請以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。

1. 在專案（Project）根目錄開啟 `opencode.jsonc`。若檔案不存在，依路徑建立檔案，貼入下方範本。已有其他設定時保留原有服務。
2. 自己在編輯器將四處「填入用戶端識別碼」換成第 03 章的 `Client ID`。
3. 將四處「填入用戶端金鑰」換成同一組 `Client Secret`，保留雙引號後存檔。不要將金鑰（Key）交給對話工具。

<details>
<summary>展開完整設定檔，核對四個服務的名稱與網址</summary>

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

Gmail 使用 `v1self`，這個端點沒有寄信、回覆與轉寄工具，但仍有 `trash_message` 與 `create_filter`。請在工具設定停用 `trash_message`、`create_filter` 及其他寫入工具。若無法逐項停用，拒絕任何寫入要求。

<a id="area-2"></a>

## 動手做｜逐一登入

1. 重新開啟練習資料夾。在對話輸入 `/mcps`，選擇服務並依畫面登入。等瀏覽器回到本機、這一項完成後，再選下一項。
2. 每次選擇練習帳號，核對開放授權（OAuth）畫面上的應用程式與要求的權限。若超出你願意開放的範圍就取消。
3. 核對 `sheets`、`drive`、`gmail`、`calendar` 都已登入。清單出現名稱只表示設定已載入，第 05～08 章才會實際讀取資料。

> 看不到服務時，先確認開啟的是 `workspace-mcp` 本身，再對照上方 OpenCode 官方設定說明檢查檔案位置與欄位。

**練習提示詞**　在工具的新對話模擬排錯。

```text
我用 OpenCode Desktop 2.x 登入後，瀏覽器沒有回到工具。
請列出我可以自己檢查的地方。
只說明，不讀取設定檔、不改檔也不上傳。
```

**自己核對**　確認回呼網址與設定都使用 `19876`，並逐一登入。

**換你試試**　開啟另一個空白資料夾，確認沒有載入這份設定。若也有同名服務，檢查是否另有全域設定。再切回練習資料夾。

[⬅️ 上一章](./03_為OpenCode建立GoogleCloud與OAuth用戶端.md) ｜ [下一章 ➔](./05_測試GoogleSheets連線.md)
