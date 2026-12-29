[課程總覽](../../../README.md) › [單元 01A 連接 Google Workspace MCP](./README.md) › 02 安裝與連接：OpenCode Desktop

# 02 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [建立 Google Cloud 與 OAuth 用戶端](#area-1) ｜ [用提示詞建立 opencode.json 並登入](#area-2)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 請略過本章，直接前往下一章。

<a id="area-1"></a>

## 建立 Google Cloud 與 OAuth 用戶端

1. 在 Google Cloud 專案（Project）啟用要使用的服務。以 Google Sheets 為例，需啟用 `Sheets MCP API` 與 `Google Drive API`（畫面顯示「API 已啟用」即可），或透過 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers) 的個人模式一併啟用。

   ![在 Google Cloud 確認 Sheets MCP API 與 Google Drive API 皆顯示 API 已啟用](./images/01-enable-apis.svg)

2. 建立類型為 `Web application` 的開放授權（OAuth）用戶端。

   ![建立開放授權用戶端時選擇網路應用程式類型並填入名稱](./images/02-create-oauth-client.svg)

3. 在「已授權的重新導向 URI」填入：`http://127.0.0.1:19876/callback`。
   - OpenCode Desktop 2.x 官方支援遠端 MCP 的使用者開放授權（User OAuth）自動授權，搭配這個回呼網址（Redirect URI）與下方 `opencode.json` 的 `oauth` 區塊就是 OpenCode 官方標準寫法，不需要另外寫登入程式或使用第三方代理。

   ![在已授權的重新導向 URI 欄位填入 http://127.0.0.1:19876/callback](./images/03-redirect-uri.svg)

4. 勾選 **「讓 AI 代理使用這個用戶端」**（`Use this client for an AI-powered agent`），按下「儲存」。

   ![勾選讓 AI 代理使用這個用戶端並按下儲存按鈕](./images/04-ai-agent-checkbox.svg)

5. 先把畫面上的用戶端識別碼（`Client ID`）與用戶端金鑰（`Client Secret`）暫存在身旁（不要貼進 AI 對話或截圖）。

   ![複製用戶端 ID 與用戶端密鑰並妥善暫存，不要貼進 AI 對話](./images/05-save-client-secrets.svg)

<a id="area-2"></a>

## 用提示詞建立 opencode.json 並登入

不用自己手打設定檔。先貼上提示詞，請 OpenCode Desktop 幫你把資料夾、空白憑證檔與專案等級的 `opencode.json` 建好，金鑰（Key）再由你自己貼進檔案裡，這樣既簡單又不會把密碼交給對話工具。

1. 用 OpenCode Desktop 開啟你的練習資料夾（例如 `workspace-mcp`）。
2. 在新對話貼上下方提示詞：

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
我想在這個專案資料夾設定專案等級的 Google Sheets MCP，
讓我之後可以直接用對話讀取與修改試算表內容。
OpenCode 支援遠端 MCP 的 User OAuth 自動授權，
請直接依 OpenCode 官方寫法設定 opencode.json，
不要另外寫登入腳本。

請幫我建立以下檔案，不要修改其他既有檔案：
1. 建立 .secret 資料夾，裡面新增兩個空白純文字檔：
   - google-mcp-client-id
   - google-mcp-client-secret
2. 在 .gitignore 加入 .secret/（沒有 .gitignore 就新建，
   有的話保留原本內容）。
3. 在專案根目錄建立 opencode.json，設定名稱叫 sheets 的遠端 MCP：
   - 連到 https://sheetsmcp.googleapis.com/mcp/v1
   - 從 .secret 裡的兩個檔案讀取用戶端 ID 和用戶端金鑰
   - 權限要能讀寫 Google 試算表，並記住登入狀態（不要每小時重登）
   - 本機等待登入回傳的連接埠用 19876

不要跟我要金鑰或密碼，建完後告訴我接下來要把哪兩個值貼到哪裡。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」，確認檔案位置、欄位與網址完全一致，且 AI 沒有向你索取金鑰。

### 完成後的設定應該長什麼樣子

專案根目錄應出現以下檔案與資料夾：

- `.secret/google-mcp-client-id`
- `.secret/google-mcp-client-secret`
- `.gitignore`（裡面有 `.secret/`）
- `opencode.json`

`opencode.json` 的完整內容如下：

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
          "scope": "https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets offline_access",
          "callback_port": 19876
        }
      }
    }
  }
}
```

> 這組 `scope` 包含 `spreadsheets`（可讀寫試算表）與 `offline_access`（維持登入狀態，不用每小時重登），完成後就能透過 MCP 操作 Google Sheets 內容。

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

### 填入憑證並登入

1. 自己打開 `.secret/google-mcp-client-id`，貼上 `Client ID` 並存檔（不要有多餘空白或換行）。
2. 自己打開 `.secret/google-mcp-client-secret`，貼上 `Client Secret` 並存檔。
3. 在 OpenCode Desktop 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**。
4. 開啟 `sheets` 開關，在瀏覽器用練習用 Google 帳號完成授權。
5. 回到清單確認 `sheets` 左側亮起 **綠燈**。點右側 `...` 若看到 `Sign out`，就代表已登入成功。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。若登入遇到 `redirect_uri_mismatch`，請檢查 Google Cloud 的重新導向 URI 是否為 `http://127.0.0.1:19876/callback`。

**換你試試**　建一份空白練習試算表，請 OpenCode Desktop 幫你在 `A1` 寫入「連線測試成功」，再到瀏覽器確認文字有沒有出現。

[⬅️ 上一章](./01_安裝與連接_Antigravity外掛程式.md) ｜ [下一章 ➔](./03_測試四項服務連線.md)
