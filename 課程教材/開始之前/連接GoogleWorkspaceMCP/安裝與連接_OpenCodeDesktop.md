[課程總覽](../../../README.md) › [Google Workspace MCP](./README.md) › 安裝與連接：OpenCode Desktop

# 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [為什麼要先註冊用戶端](#client-registration) ｜ [用提示詞建立 opencode.json](#area-2) ｜ [到 Google Cloud 註冊用戶端](#area-1) ｜ [登入並測試](#login) ｜ [授權後如何讀取資料](#oauth-flow) ｜ [延伸建立另外 3 組 MCP](#area-3)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 只要完成上一章即可，不需要閱讀本章。

<a id="client-registration"></a>

## 為什麼要先註冊用戶端

用戶端（Client）就是替你連線的工具，這裡指 OpenCode Desktop。Google 要先認得這個工具，才會讓它請你授權，這個手續叫 **用戶端註冊（Client Registration）**。

![Antigravity App 的外掛程式已由 Google 註冊用戶端，OpenCode Desktop 要自己到 Google Cloud 註冊，之後兩者都由使用者授權並取得存取權杖](./images/08-client-registration.svg)

- **Antigravity App**　這是 Google 自己的工具，官方外掛程式（Plugin）已經註冊好用戶端。安裝後登入並按「同意」，就會取得授權憑證。
- **OpenCode Desktop**　連接 Google 時無法自動註冊用戶端，所以要先到 Google Cloud 自己註冊。完成後，同樣登入並按「同意」，就會取得授權憑證。

所以本章只比上一章多一件事：**自己到 Google Cloud 註冊用戶端，取得用戶端識別碼（Client ID）與用戶端金鑰（Client Secret）**。

註冊時，Google 會問你一個 **重新導向網址（Redirect URI）**，也就是按下「同意」後要回到哪裡。這個網址由 OpenCode 決定，所以操作順序是：

1. 請 AI 建立設定檔，它會告訴你重新導向網址。
2. 帶著這個網址到 Google Cloud 註冊用戶端，再把取得的兩項資料貼進檔案。
3. 回到 OpenCode Desktop 登入。

<a id="area-2"></a>

## 用提示詞建立 opencode.json

不用自己手打設定檔，也不用背設定的寫法。只要告訴 AI 三件事，它就會建立設定檔 `opencode.json`：

1. **要連什麼**　Google 官方的 Google Sheets 模型情境協定（MCP）伺服器（Server）。
2. **用戶端資料放在哪裡**　`.secret/` 裡的兩個檔案。金鑰（Key）由你自己貼進檔案，不要貼進對話。
3. **請它告訴你重新導向網址**　網址要固定，等一下要填到 Google Cloud。

以後在家裡連線，記得這三件事就能自己寫提示詞。

**什麼是專案等級？**　MCP 設定放在哪裡，決定哪些資料夾可以使用。本章把設定放在練習資料夾，所以只有開啟這個資料夾時才會連上 Google 試算表。

| 設定範圍 | `opencode.json` 放在哪裡 | 哪裡可以使用 |
| --- | --- | --- |
| **專案等級（Project）**，本章使用 | 練習資料夾 `workspace-mcp/` | 只有這個資料夾 |
| 全域等級（Global） | 使用者設定資料夾 `~/.config/opencode/` | 這台電腦的所有專案 |

練習時選專案等級，處理其他工作的資料夾就不會連到你的試算表。

1. 用 OpenCode Desktop 開啟你的練習資料夾（例如 `workspace-mcp`）。若你之後會繼續做「辦公自動化」並使用 clasp，建議直接把 `.secret/` 與 `opencode.json` 建立在課程共用資料夾 `gas-course`（或日後整組複製過去），就能在同一個工作區同時用 MCP 讀表與改程式。
2. 在新對話貼上下方提示詞：

🎯 **目的**　請 AI 寫好 Google 試算表的連線設定，並告訴你重新導向網址。下一段會用這個網址註冊用戶端。

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
幫我連上 Google 官方的 Google Sheets MCP，
只在這個專案使用，我要用對話讀寫試算表，
登入一次就好，不要每小時重登。

我的用戶端資料會放在這兩個檔案，
請先建立空白檔，我自己貼上，也不要上傳到 Git：
- .secret/google-mcp-client-id
- .secret/google-mcp-client-secret

登入用的重新導向網址請固定，不要每次改變。
設定好後告訴我網址，我要填到 Google Cloud。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」。

- [ ] `url` 是 `https://sheetsmcp.googleapis.com/mcp/v1`。
- [ ] `client_id` 和 `client_secret` 指向 `.secret/` 裡的檔案，沒有直接寫出金鑰。
- [ ] `scope` 裡有 `spreadsheets` 和 `offline_access`。
- [ ] 有 `callback_port`，而且數字和 AI 告訴你的重新導向網址相同。例如 `19876` 對應 `http://127.0.0.1:19876/callback`。

伺服器名稱或欄位順序不同沒有關係。上面四項有不一樣的，就把下方的參考內容貼給 AI，請它照著修正。

> **為什麼這樣寫提示詞（Prompt）**　只說你要連什麼、檔案放在哪裡，設定檔的寫法交給 AI。網址要請它固定，因為 OpenCode 沒有指定連接埠（Port）時，每次登入可能使用不同的號碼，就會和 Google Cloud 登記的網址對不上。

### 完成後的設定應該長什麼樣子

專案根目錄應出現以下檔案與資料夾：

- `.secret/google-mcp-client-id`
- `.secret/google-mcp-client-secret`
- `.gitignore`（裡面有 `.secret/`）
- `opencode.json`

`opencode.json` 的參考內容如下：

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

<a id="area-1"></a>

## 到 Google Cloud 註冊用戶端

1. 在 Google Cloud 專案（Project）啟用要使用的服務。以 Google Sheets 為例，需啟用 `Sheets MCP API` 與 `Google Drive API`（畫面顯示「API 已啟用」即可），或透過 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers) 的個人模式一併啟用。

   ![在 Google Cloud 確認 Sheets MCP API 與 Google Drive API 皆顯示 API 已啟用](./images/01-enable-apis.svg)

2. 建立類型為 `Web application` 的開放授權（OAuth）用戶端。

   ![建立開放授權用戶端時選擇網路應用程式類型並填入名稱](./images/02-create-oauth-client.svg)

3. 在「已授權的重新導向 URI」貼上 AI 告訴你的網址，例如 `http://127.0.0.1:19876/callback`。

   ![在已授權的重新導向 URI 欄位填入 http://127.0.0.1:19876/callback](./images/03-redirect-uri.svg)

4. 勾選 **「讓 AI 代理使用這個用戶端」**（`Use this client for an AI-powered agent`），按下「儲存」。

   ![勾選讓 AI 代理使用這個用戶端並按下儲存按鈕](./images/04-ai-agent-checkbox.svg)

5. 把畫面上的兩項資料，自己貼進 AI 建好的空白檔案並存檔。不要貼進 AI 對話或截圖，檔案裡也不要有多餘的空白或換行。
   - `Client ID` 貼到 `.secret/google-mcp-client-id`
   - `Client Secret` 貼到 `.secret/google-mcp-client-secret`

   ![複製用戶端識別碼與用戶端金鑰，貼進 .secret 的兩個檔案，不要貼進 AI 對話](./images/05-save-client-secrets.svg)

<a id="login"></a>

## 登入並測試

1. 在 OpenCode Desktop 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**。
2. 開啟 `sheets`（或 AI 取的名稱）開關，在瀏覽器用練習用 Google 帳號完成授權。
3. 回到清單確認 `sheets` 左側亮起 **綠燈**。點右側 `...` 若看到 `Sign out`，就代表已登入成功。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。若登入遇到 `redirect_uri_mismatch`，代表 Google Cloud 填的網址和 `opencode.json` 的不同，請改成 AI 告訴你的網址。

**換你試試**　建一份空白練習試算表，請 OpenCode Desktop 幫你在 `A1` 寫入「連線測試成功」，再到瀏覽器確認文字有沒有出現。

<a id="oauth-flow"></a>

## 授權後如何讀取資料

你已經登入成功，也在 `A1` 寫入了文字。下次請 OpenCode Desktop 讀取試算表的 A1，為什麼通常不用再輸入 Google 密碼？

![OpenCode Desktop 管理登入憑證，透過模型情境協定（MCP）附上存取權杖查詢 Google Sheets，Google 核對權限後回傳 A1 的內容](./images/07-opencode-oauth.svg)

**哪些資料存在電腦裡？**　依本章設定，專案（Project）裡的檔案和登入後的憑證分開存放。

| 位置 | 存放內容 | 你要怎麼做 |
| --- | --- | --- |
| `workspace-mcp/opencode.json` | 服務網址、權限範圍與檔案路徑 | 確認它引用下列檔案，避免直接填入金鑰 |
| `workspace-mcp/.secret/` | 你在 Google Cloud 建立的用戶端識別碼（Client ID）與用戶端金鑰（Client Secret） | 自己填寫，整個資料夾排除在 Git 之外 |
| OpenCode 的本機憑證庫 | 瀏覽器授權後取得的權杖 | 用 `/mcps` 管理連線，無須自行複製權杖 |

[OpenCode 官方說明](https://opencode.ai/docs/mcp-servers/)指出登入憑證存放在專案設定之外。以本機 macOS 環境為例，`~/.local/share/opencode/opencode.db` 有憑證資料表（`credential`），實際位置可能因版本與安裝方式而異。請勿分享整份資料庫（Database），也不要靠刪除專案來撤銷授權。

**查詢時送出什麼？**　工具用一次性授權碼（Authorization Code）換取存取權杖（Access Token）。當你透過 MCP 查詢 A1，工具會隨請求附上存取權杖。Google 檢查授權範圍與帳號對這份檔案的權限，通過後才傳回儲存格內容。圖中的「連線測試成功」是 A1 的文字。

如果 Google 同時核發更新權杖（Refresh Token），工具就能在存取權杖到期後換取新的權杖。這也是為什麼關閉對話後，連線仍可能有效。

> **憑證外洩時**　別人取得有效權杖，可能在已授權的範圍內存取資料。請勿貼到對話、截圖或上傳 GitHub。若懷疑外洩，先到 [Google 帳戶的第三方連線](https://myaccount.google.com/connections) 選擇對應的應用程式並撤銷存取權，再回工具重新登入。 如果外洩的是用戶端金鑰，也要到 Google Cloud 更換金鑰並更新本機設定。

<a id="area-3"></a>

## 延伸建立另外 3 組 MCP（Drive、Gmail、Calendar）

第一組 `sheets` 成功亮綠燈後，就可以繼續把 Google Drive、Gmail 與 Google Calendar 加進同一個專案。設定前先記住 **User OAuth 與 MCP 的四個重點**：

1. **OAuth 用戶端不用重建**：4 個服務共用原本那 1 組 `.secret/google-mcp-client-id`、`.secret/google-mcp-client-secret` 與重新導向網址。
2. **先在 Google Cloud 補開對應的 API 與 MCP API**：只開傳統 API 不夠，每一個服務都要把對應的 MCP API 一起啟用。

| 服務 | 要啟用的 API | 遠端 MCP 網址 |
| --- | --- | --- |
| Google Drive | `Drive MCP API` + `Google Drive API` | `https://drivemcp.googleapis.com/mcp/v1` |
| Gmail | `Gmail MCP API` + `Gmail API` | `https://gmailmcp.googleapis.com/mcp/v1self` |
| Google Calendar | `Calendar MCP API` + `Google Calendar API` | `https://calendarmcp.googleapis.com/mcp/v1` |

3. **每一組都要獨立設一個 MCP 伺服器**：因為 Google 官方把四項產品做成四個不同的遠端網址，所以 `opencode.json` 裡會有 `sheets`、`drive`、`gmail`、`calendar` 共 4 個伺服器，各自設定需要的權限並加上 `offline_access`。
4. **逐一開啟授權（一次開一個）**：在 **「擴充功能」→「MCP」→「管理 MCP 伺服器」** 中，等一個服務完成登入、亮起 **綠燈** 後，再開下一個，避免共用同一個連接埠互相衝突。Gmail 使用 `v1self`（不含寄信、回覆與轉寄），但仍有 `trash_message` 與 `create_filter`，請在工具設定停用。

準備好後，直接貼上下方提示詞，請 OpenCode Desktop 幫你補齊另外 3 組設定：

🎯 **目的**　沿用已經成功的設定，再連上雲端硬碟、Gmail 和日曆，之後能用對話核對更多結果。

```text
Google Sheets 的 MCP 已經連上了，原本的設定不要動。
請用同一組用戶端資料和重新導向網址，
再幫我連上 Google 官方的這三個 MCP，都只要能讀取：
- Google Drive
- Gmail（用網址結尾是 v1self 的版本）
- Google Calendar

一樣登入一次就好，不要每小時重登。
```

> **為什麼這樣寫提示詞**　先說「原本的設定不要動」，AI 就不會改掉已經連上的 Google Sheets。三個新服務先只給讀取權限，比較安全。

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
