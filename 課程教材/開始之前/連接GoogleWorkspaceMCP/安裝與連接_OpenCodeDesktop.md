[課程總覽](../../../README.md) › [Google Workspace MCP](./README.md) › 安裝與連接：OpenCode Desktop

# 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [為什麼要先註冊用戶端](#client-registration) ｜ [授權後如何讀取資料](#oauth-flow) ｜ [建立 Google Cloud 與 OAuth 用戶端](#area-1) ｜ [用提示詞建立 opencode.json 並登入](#area-2) ｜ [延伸建立另外 3 組 MCP](#area-3)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 只要完成上一章即可，不需要閱讀本章。

<a id="client-registration"></a>

## 為什麼要先註冊用戶端

用戶端（Client）就是替你連線的工具，這裡指 OpenCode Desktop。Google 要先認得這個工具，才會讓它請你授權，這個手續叫 **用戶端註冊（Client Registration）**。

![Antigravity App 的外掛程式已由 Google 註冊用戶端，OpenCode Desktop 要自己到 Google Cloud 註冊，之後兩者都由使用者授權並取得存取權杖](./images/08-client-registration.svg)

- **Antigravity App**　這是 Google 自己的工具，官方外掛程式（Plugin）已經註冊好用戶端。安裝後登入並按「同意」，就會取得授權憑證。
- **OpenCode Desktop**　連接 Google 時無法自動註冊用戶端，所以要先到 Google Cloud 自己註冊。完成後，同樣登入並按「同意」，就會取得授權憑證。

所以本章只比上一章多一件事：**先到 Google Cloud 註冊用戶端，取得用戶端識別碼（Client ID）與用戶端金鑰（Client Secret）**。

<a id="oauth-flow"></a>

## 授權後如何讀取資料

你在瀏覽器完成一次開放授權（OAuth）後，下次請 OpenCode Desktop 讀取試算表的 A1，為什麼通常不用再輸入 Google 密碼？

![OpenCode Desktop 管理登入憑證，透過模型情境協定（MCP）附上存取權杖查詢 Google Sheets，Google 核對權限後回傳 A1 的內容](./images/07-opencode-oauth.svg)

**哪些資料存在電腦裡？**　依本章設定，專案（Project）裡的檔案和登入後的憑證分開存放。

| 位置 | 存放內容 | 你要怎麼做 |
| --- | --- | --- |
| `workspace-mcp/opencode.json` | 服務網址、權限範圍與檔案路徑 | 確認它引用下列檔案，避免直接填入金鑰 |
| `workspace-mcp/.secret/` | 你在 Google Cloud 建立的用戶端識別碼（Client ID）與用戶端金鑰（Client Secret） | 自己填寫，整個資料夾排除在 Git 之外 |
| OpenCode 的本機憑證庫 | 瀏覽器授權後取得的權杖 | 用 `/mcps` 管理連線，無須自行複製權杖 |

[OpenCode 官方說明](https://opencode.ai/docs/mcp-servers/)指出登入憑證存放在專案設定之外。以本機 macOS 環境為例，`~/.local/share/opencode/opencode.db` 有憑證資料表（`credential`），實際位置可能因版本與安裝方式而異。請勿分享整份資料庫（Database），也不要靠刪除專案來撤銷授權。

**查詢時送出什麼？**　工具用一次性授權碼（Authorization Code）換取存取權杖（Access Token）。當你透過模型情境協定（MCP）查詢 A1，工具會隨請求附上存取權杖。Google 檢查授權範圍與帳號對這份檔案的權限，通過後才傳回儲存格內容。圖中的「連線測試成功」是 A1 的文字。

如果 Google 同時核發更新權杖（Refresh Token），工具就能在存取權杖到期後換取新的權杖。這也是為什麼關閉對話後，連線仍可能有效。

> **憑證外洩時**　別人取得有效權杖，可能在已授權的範圍內存取資料。請勿貼到對話、截圖或上傳 GitHub。若懷疑外洩，先到 [Google 帳戶的第三方連線](https://myaccount.google.com/connections) 選擇對應的應用程式並撤銷存取權，再回工具重新登入。 如果外洩的是用戶端金鑰，也要到 Google Cloud 更換金鑰並更新本機設定。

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

1. 用 OpenCode Desktop 開啟你的練習資料夾（例如 `workspace-mcp`）。若你之後會繼續做「辦公自動化」並使用 clasp，建議直接把 `.secret/` 與 `opencode.json` 建立在課程共用資料夾 `gas-course`（或日後整組複製過去），就能在同一個工作區同時用 MCP 讀表與改程式。
2. 在新對話貼上下方提示詞：

🎯 **目的**　請 AI 寫好 Google 試算表的連線設定。登入後，AI 就能直接讀取你指定的試算表。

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

> **為什麼這樣寫 Prompt**　明確告知「支援官方 User OAuth 自動授權」，AI 才不會自己繞路寫登入腳本；把金鑰獨立放 `.secret/` 並加入 `.gitignore`，設定檔就不會外洩明文密碼。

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

### 填入憑證並登入

1. 自己打開 `.secret/google-mcp-client-id`，貼上 `Client ID` 並存檔（不要有多餘空白或換行）。
2. 自己打開 `.secret/google-mcp-client-secret`，貼上 `Client Secret` 並存檔。
3. 在 OpenCode Desktop 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**。
4. 開啟 `sheets` 開關，在瀏覽器用練習用 Google 帳號完成授權。
5. 回到清單確認 `sheets` 左側亮起 **綠燈**。點右側 `...` 若看到 `Sign out`，就代表已登入成功。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。若登入遇到 `redirect_uri_mismatch`，請檢查 Google Cloud 的重新導向 URI 是否為 `http://127.0.0.1:19876/callback`。

**換你試試**　建一份空白練習試算表，請 OpenCode Desktop 幫你在 `A1` 寫入「連線測試成功」，再到瀏覽器確認文字有沒有出現。

<a id="area-3"></a>

## 延伸建立另外 3 組 MCP（Drive、Gmail、Calendar）

第一組 `sheets` 成功亮綠燈後，就可以繼續把 Google Drive、Gmail 與 Google Calendar 加進同一個專案。設定前先記住 **User OAuth 與 MCP 的四個重點**：

1. **OAuth 用戶端不用重建**：4 個服務共用原本那 1 組 `.secret/google-mcp-client-id`、`.secret/google-mcp-client-secret` 與 `http://127.0.0.1:19876/callback`。
2. **先在 Google Cloud 補開對應的 API 與 MCP API**：只開傳統 API 不夠，每一個服務都要把對應的 MCP API 一起啟用。

| 服務 | 要啟用的 API | 遠端 MCP 網址 |
| --- | --- | --- |
| Google Drive | `Drive MCP API` + `Google Drive API` | `https://drivemcp.googleapis.com/mcp/v1` |
| Gmail | `Gmail MCP API` + `Gmail API` | `https://gmailmcp.googleapis.com/mcp/v1self` |
| Google Calendar | `Calendar MCP API` + `Google Calendar API` | `https://calendarmcp.googleapis.com/mcp/v1` |

3. **每一組都要獨立設一個 MCP 伺服器**：因為 Google 官方把四項產品做成四個不同的遠端網址，所以 `opencode.json` 裡會有 `sheets`、`drive`、`gmail`、`calendar` 共 4 個伺服器，各自設定需要的權限並加上 `offline_access`。
4. **逐一開啟授權（一次開一個）**：在 **「擴充功能」→「MCP」→「管理 MCP 伺服器」** 中，等一個服務完成登入、亮起 **綠燈** 後，再開下一個，避免共用連接埠 `19876` 互相衝突。Gmail 使用 `v1self`（不含寄信、回覆與轉寄），但仍有 `trash_message` 與 `create_filter`，請在工具設定停用。

準備好後，直接貼上下方提示詞，請 OpenCode Desktop 幫你補齊另外 3 組設定：

🎯 **目的**　沿用已經成功的設定，再連上雲端硬碟、Gmail 和日曆，之後能用對話核對更多結果。

```text
我已經成功設定好 sheets 的專案等級 MCP 了。
請保留原本的 sheets 設定不要動，
用相同的官方 User OAuth 寫法，在同一個 opencode.json
再幫我新增下面三個遠端 MCP 伺服器：
1. drive：連到 https://drivemcp.googleapis.com/mcp/v1，
   先給唯讀權限並記住登入狀態。
2. gmail：連到 https://gmailmcp.googleapis.com/mcp/v1self，
   先給唯讀權限並記住登入狀態。
3. calendar：連到 https://calendarmcp.googleapis.com/mcp/v1，
   先給讀取日曆清單與行程的唯讀權限，並記住登入狀態。

三個都共用原本 .secret 裡的兩個檔案，
本機等待登入回傳的連接埠一樣用 19876。
不要跟我要金鑰，改完後告訴我要去哪裡逐一登入。
```

> **為什麼這樣寫 Prompt**　先聲明「保留原本的 `sheets` 設定不要動」，避免 AI 把整個 `opencode.json` 覆蓋掉；三個新服務先給唯讀權限與 `offline_access`（記住登入狀態），既安全又不用每小時重登。

<details>
<summary>展開核對：新增 Drive、Gmail 與 Calendar 後應包含的設定內容</summary>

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

[⬅️ 上一章](./安裝與連接_Antigravity外掛程式.md)
