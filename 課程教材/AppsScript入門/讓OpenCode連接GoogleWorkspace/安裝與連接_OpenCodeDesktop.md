[課程總覽](../../../README.md) › [OpenCode 連接 Google Workspace](./README.md) › 安裝與連接：OpenCode Desktop

# 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [為什麼要先註冊用戶端](#client-registration) ｜ [用提示詞建立連線設定](#area-2) ｜ [到 Google Cloud 註冊用戶端](#area-1) ｜ [登入並測試](#login) ｜ [授權後如何讀取資料](#oauth-flow) ｜ [延伸建立另外 3 組 MCP](#area-3)

> 本章為 **OpenCode Desktop 2.x** 專用。Antigravity App 在「連接 Google Workspace MCP」已經連好，不用重做。

<a id="client-registration"></a>

## 為什麼要先註冊用戶端

用戶端（Client）就是替你連線的工具，這裡指 OpenCode Desktop。Google 要先認得這個工具，才會讓它請你授權，這個手續叫 **用戶端註冊（Client Registration）**。

![Antigravity App 的外掛程式已由 Google 註冊用戶端，OpenCode Desktop 要自己到 Google Cloud 註冊，之後兩者都由使用者授權並取得存取權杖](./images/08-client-registration.svg)

- **Antigravity App**　這是 Google 自己的工具，官方外掛程式（Plugin）已經註冊好用戶端。安裝後登入並按「同意」，就會取得授權憑證。
- **OpenCode Desktop**　連接 Google 時無法自動註冊用戶端，所以要先到 Google Cloud 自己註冊。完成後，同樣登入並按「同意」，就會取得授權憑證。

所以本章只比 Antigravity App 多一件事：**自己到 Google Cloud 註冊用戶端，取得用戶端識別碼（Client ID）與用戶端金鑰（Client Secret）**。

註冊時，Google 會問你一個 **重新導向網址（Redirect URI）**，也就是按下「同意」後要回到哪裡。這個網址由 OpenCode 決定，所以操作順序是：

1. 請 AI 建立設定檔，它會告訴你重新導向網址。
2. 帶著這個網址到 Google Cloud 註冊用戶端，再把取得的兩項資料貼進檔案。
3. 在 OpenCode Desktop 登入並測試。

<a id="area-2"></a>

## 用提示詞建立連線設定

不用自己手打設定檔，也不用背設定的寫法。只要告訴 AI 五件事，它就會建立設定檔 `opencode.jsonc`：

1. **你用什麼工具**　OpenCode Desktop 2.x。每個工具的設定寫法不同，要先說清楚。
2. **要連什麼**　Google 官方的 Google Sheets 模型情境協定（MCP）伺服器（Server）。
3. **用戶端資料放在哪裡**　`.secret/` 裡的兩個檔案。金鑰（Key）由你自己貼進檔案，不要貼進對話。
4. **可以做什麼**　要能讀取，也要能修改試算表。這要寫進權限範圍（Scope），沒寫就無法完成授權。
5. **請它告訴你重新導向網址**　網址要固定，等一下要填到 Google Cloud。

以後在家裡連線，記得這五件事就能自己寫提示詞。

**什麼是專案等級？**　MCP 設定放在哪裡，決定哪些資料夾可以使用。本章把設定放在課程的入口 `gas-course`，所以只有開啟這個資料夾時才會連上 Google 試算表。

| 設定範圍 | 設定檔放在哪裡 | 哪裡可以使用 |
| --- | --- | --- |
| **專案等級（Project）**，本章使用 | `gas-course` 裡的 `.opencode/` | 只有這個資料夾，包含裡面的次專案 |
| 全域等級（Global） | 使用者設定資料夾 `~/.config/opencode/` | 這台電腦的所有專案 |

練習時選專案等級，處理其他工作的資料夾就不會連到你的試算表。

1. 用 OpenCode Desktop 開啟 `gas-course`。每次都開啟 `gas-course`，就能一邊用 MCP 讀試算表，一邊修改各單元的程式。
2. 在新對話貼上下方提示詞：

🎯 **目的**　請 AI 寫好 Google 試算表的連線設定，並告訴你重新導向網址。下一段會用這個網址註冊用戶端。

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
我用的是 OpenCode Desktop 2.x。
幫我連上 Google 官方的 Google Sheets MCP，
名稱叫 google-sheets，
只在這個專案使用，登入一次就好，不要每小時重登。

我要用對話讀取和修改試算表，
請把這四個權限範圍（scope）寫進設定檔：
- spreadsheets（可以修改，不要用 readonly）
- drive.readonly
- drive.file
- offline_access

我的用戶端資料會放在這兩個檔案，
請先建立空白檔，我自己貼上，也不要上傳到 Git：
- .secret/google-mcp-client-id
- .secret/google-mcp-client-secret

我貼上之後，你不要打開或讀取這兩個檔案。

登入用的重新導向網址請固定，不要每次改變。
.opencode/opencode.jsonc 原本的內容要保留，
特別是執行指令前先問我的設定。
設定好後告訴我網址，我要填到 Google Cloud。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」。

- [ ] 名稱是 `google-sheets`，`url` 是 `https://sheetsmcp.googleapis.com/mcp/v1`。
- [ ] `client_id` 和 `client_secret` 指向 `../.secret/` 裡的檔案，沒有直接寫出金鑰。
- [ ] 有 `scope`，裡面的 `spreadsheets` 後面沒有接 `.readonly`，最後有 `offline_access`。
- [ ] 「準備 OpenCode」加上的 `permissions` 還在。
- [ ] 有 `callback_port` 和 `redirect_uri`，兩個的數字相同。`redirect_uri` 就是要填到 Google Cloud 的網址。

欄位順序不同沒有關係。上面五項有不一樣的，就把下方的參考內容貼給 AI，請它照著修正。

> **為什麼這樣寫提示詞（Prompt）**　只說你要連什麼、檔案放在哪裡，設定檔的寫法交給 AI。網址要請它固定，因為 OpenCode 沒有指定連接埠（Port）時，每次登入可能使用不同的號碼，就會和 Google Cloud 登記的網址對不上。

### 完成後的設定應該長什麼樣子

`gas-course` 裡應該出現這些檔案：

![課程資料夾 gas-course 裡有 .opencode/opencode.jsonc、.secret 的 google-mcp-client-id 與 google-mcp-client-secret，以及 .gitignore，其中兩個用戶端檔案由你自己貼上內容](./images/09-project-files.svg)

`.opencode/opencode.jsonc` 的參考內容如下：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "shell", "resource": "*", "effect": "ask" }
  ],
  "mcp": {
    "servers": {
      "google-sheets": {
        "type": "remote",
        "url": "https://sheetsmcp.googleapis.com/mcp/v1",
        "oauth": {
          "client_id": "{file:../.secret/google-mcp-client-id}",
          "client_secret": "{file:../.secret/google-mcp-client-secret}",
          "scope": "https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets offline_access",
          "callback_port": 19876,
          "redirect_uri": "http://127.0.0.1:19876/callback"
        }
      }
    }
  }
}
```

`scope` 是你決定要給 AI 的權限，多個項目用空格隔開。

| `scope` 項目 | AI 可以做什麼 |
| --- | --- |
| `spreadsheets` | **讀取和修改**試算表 |
| `drive.readonly` | 讀取雲端硬碟的檔案，用來尋找試算表 |
| `drive.file` | 存取由這個工具建立或開啟的檔案 |
| `offline_access` | 維持登入狀態，不用每小時重登 |

> **路徑為什麼是 `../.secret/`？**　`../` 的意思是「回到上一層」。設定檔在 `.opencode/` 裡面，要先回到上一層，才找得到 `.secret/`。如果 AI 把設定檔直接放在專案最外層，路徑就是 `.secret/`，不用加 `../`。

<a id="area-1"></a>

## 到 Google Cloud 註冊用戶端

1. 開啟上一章建立的 Google Cloud 專案（Project）`course-tools`，啟用要使用的服務。以 Google Sheets 為例，需啟用 `Sheets MCP API` 與 `Google Drive API`（畫面顯示「API 已啟用」即可），或透過 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers) 的個人模式一併啟用。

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

> **沒有使用個人模式設定時**　Google Cloud 也要加入權限範圍。到 `Google Auth Platform` → `Data Access`（資料存取權）→ `Add or Remove Scopes`，加入 `https://www.googleapis.com/auth/spreadsheets`、`https://www.googleapis.com/auth/drive.readonly` 與 `https://www.googleapis.com/auth/drive.file`，再按 `Save`。使用個人模式可以略過。

<a id="login"></a>

## 登入並測試

1. 關閉並重新開啟 OpenCode Desktop，開啟 `gas-course`。
2. 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**，打開 `google-sheets` 的開關。
3. 瀏覽器會開啟 Google 登入頁。選擇練習帳號，確認要求的權限包含修改試算表，再按「同意」。

   > 出現「Google 尚未驗證這個應用程式」時，確認名稱是 `course-tools`，也就是你自己建立的，再按「繼續」（Continue）。名稱不同就關閉視窗。

4. 回到 OpenCode Desktop，確認 `google-sheets` 左側亮起 **綠燈**。

**讀讀看**　開新對話，把【】換成「程式入門練習」試算表的網址，再送出。

🎯 **目的**　確認 OpenCode 真的讀得到你的資料，之後請它寫程式時，就不用自己抄欄位名稱。

```text
請讀取這份 Google 試算表：
【貼上「程式入門練習」的網址】

告訴我「訂單」工作表的第一列有哪些標題，
以及總共有幾筆訂單。

只要讀取，不要修改試算表，也不要建立檔案。
```

✅ **檢查**　AI 回答 8 個標題，從「訂單編號」到「付款狀態」，總共 6 筆。和試算表不同時，確認網址和登入的帳號。

**換你試試**　建一份空白練習試算表，請 OpenCode Desktop 幫你在 `A1` 寫入「連線測試成功」，再到瀏覽器確認文字有沒有出現。寫入成功，才代表真的有修改權限；只看綠燈還不夠。

### 連不上時

| 狀況 | 怎麼做 |
| --- | --- |
| `redirect_uri_mismatch` | Google Cloud 填的網址和設定檔裡的不同，改成 AI 告訴你的網址 |
| 403，或說應用程式正在測試 | 回到上一章，把登入的信箱加入測試使用者 |
| 無法授權，或能讀取卻不能修改 | 確認設定檔有 `scope`，而且用的是 `spreadsheets`，改好後重新登入 |
| 上週可以用，這週連不上 | 測試模式每 7 天要重新登入，把開關關閉再打開 |

<details>
<summary>開關沒有跳出登入頁時，改用終端機指令</summary>

這個方法要先安裝 Node.js，〈認識 Node.js 專案〉會教。還沒安裝的人，等安裝後再回來做，先用 Antigravity 讀取試算表。

在 `gas-course` 打開終端機（Terminal），執行：

```sh
npm install -g @opencode/cli
opencode mcp logout google-sheets
opencode mcp auth google-sheets
opencode mcp list
```

第一行只要執行一次，安裝後重新開啟終端機。最後一行應顯示 `google-sheets` 已經連線。

</details>

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。

<a id="oauth-flow"></a>

## 授權後如何讀取資料

你已經登入成功，也在 `A1` 寫入了文字。下次請 OpenCode Desktop 讀取試算表的 A1，為什麼通常不用再輸入 Google 密碼？

![OpenCode Desktop 管理登入憑證，透過模型情境協定（MCP）附上存取權杖查詢 Google Sheets，Google 核對權限後回傳 A1 的內容](./images/07-opencode-oauth.svg)

**哪些資料存在電腦裡？**　依本章設定，專案（Project）裡的檔案和登入後的憑證分開存放。

| 位置 | 存放內容 | 你要怎麼做 |
| --- | --- | --- |
| `gas-course/.opencode/opencode.jsonc` | 服務網址、權限範圍與檔案路徑 | 確認它引用下列檔案，避免直接填入金鑰 |
| `gas-course/.secret/` | 你在 Google Cloud 建立的用戶端識別碼（Client ID）與用戶端金鑰（Client Secret） | 自己填寫，整個資料夾排除在 Git 之外 |
| OpenCode 的本機憑證庫 | 瀏覽器授權後取得的權杖 | 用 `/mcps` 管理連線，無須自行複製權杖 |

OpenCode 官方說明指出登入憑證存放在專案設定之外。以本機 macOS 環境為例，`~/.local/share/opencode/opencode.db` 有憑證資料表（`credential`），實際位置可能因版本與安裝方式而異。請勿分享整份資料庫（Database），也不要靠刪除專案來撤銷授權。

**查詢時送出什麼？**　工具用一次性授權碼（Authorization Code）換取存取權杖（Access Token）。當你透過 MCP 查詢 A1，工具會隨請求附上存取權杖。Google 檢查授權範圍與帳號對這份檔案的權限，通過後才傳回儲存格內容。圖中的「連線測試成功」是 A1 的文字。

如果 Google 同時核發更新權杖（Refresh Token），工具就能在存取權杖到期後換取新的權杖。這也是為什麼關閉對話後，連線仍可能有效。

> **憑證外洩時**　別人取得有效權杖，可能在已授權的範圍內存取資料。請勿貼到對話、截圖或上傳 GitHub。若懷疑外洩，先到 [Google 帳戶的第三方連線](https://myaccount.google.com/connections) 選擇對應的應用程式並撤銷存取權，再回工具重新登入。 如果外洩的是用戶端金鑰，也要到 Google Cloud 更換金鑰並更新本機設定。

<a id="area-3"></a>

## 延伸建立另外 3 組 MCP（Drive、Gmail、Calendar）

第一組 `google-sheets` 成功亮綠燈後，就可以繼續把 Google Drive、Gmail 與 Google Calendar 加進同一個專案。設定前先記住 **User OAuth 與 MCP 的四個重點**：

1. **OAuth 用戶端不用重建**：4 個服務共用原本那 1 組 `.secret/google-mcp-client-id`、`.secret/google-mcp-client-secret` 與重新導向網址。
2. **先在 Google Cloud 補開對應的 API 與 MCP API**：只開傳統 API 不夠，每一個服務都要把對應的 MCP API 一起啟用。

| 服務 | 要啟用的 API | 遠端 MCP 網址 |
| --- | --- | --- |
| Google Drive | `Drive MCP API` + `Google Drive API` | `https://drivemcp.googleapis.com/mcp/v1` |
| Gmail | `Gmail MCP API` + `Gmail API` | `https://gmailmcp.googleapis.com/mcp/v1self` |
| Google Calendar | `Calendar MCP API` + `Google Calendar API` | `https://calendarmcp.googleapis.com/mcp/v1` |

3. **每一組都要獨立設一個 MCP 伺服器**：因為 Google 官方把四項產品做成四個不同的遠端網址，所以設定檔裡會有 `google-sheets`、`google-drive`、`gmail`、`google-calendar` 共 4 個伺服器，各自用 `scope` 設定需要的權限。三個新服務先只給讀取權限。
4. **逐一登入（一次登入一個）**：四個服務共用同一個連接埠，等一個登入完成，再執行下一個。Gmail 使用 `v1self`（不含寄信、回覆與轉寄），但仍有 `trash_message` 與 `create_filter`，請在工具設定停用。

準備好後，直接貼上下方提示詞，請 OpenCode Desktop 幫你補齊另外 3 組設定：

🎯 **目的**　沿用已經成功的設定，再連上雲端硬碟、Gmail 和日曆，之後能用對話核對更多結果。

```text
我用的是 OpenCode Desktop 2.x。
Google Sheets 的 MCP 已經連上了，原本的設定不要動。
請用同一組用戶端資料和重新導向網址，
再幫我連上 Google 官方的這三個 MCP，都只要能讀取：
- Google Drive，名稱叫 google-drive
- Gmail，名稱叫 gmail（用網址結尾是 v1self 的版本）
- Google Calendar，名稱叫 google-calendar

每一個都要寫 scope，並加上 offline_access，
登入一次就好，不要每小時重登。
```

> **為什麼這樣寫提示詞**　先說「原本的設定不要動」，AI 就不會改掉已經連上的 Google Sheets。三個新服務先只給讀取權限，比較安全。

設定完成後，重新開啟 OpenCode Desktop。在「管理 MCP 伺服器」一次打開一個開關，等瀏覽器登入完成，再打開下一個。三個都亮綠燈就完成了。

<details>
<summary>展開核對：新增 Drive、Gmail 與 Calendar 後應包含的設定內容</summary>

```json
{
  "google-drive": {
    "type": "remote",
    "url": "https://drivemcp.googleapis.com/mcp/v1",
    "oauth": {
      "client_id": "{file:../.secret/google-mcp-client-id}",
      "client_secret": "{file:../.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/drive.readonly offline_access",
      "callback_port": 19876,
      "redirect_uri": "http://127.0.0.1:19876/callback"
    }
  },
  "gmail": {
    "type": "remote",
    "url": "https://gmailmcp.googleapis.com/mcp/v1self",
    "oauth": {
      "client_id": "{file:../.secret/google-mcp-client-id}",
      "client_secret": "{file:../.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/gmail.readonly offline_access",
      "callback_port": 19876,
      "redirect_uri": "http://127.0.0.1:19876/callback"
    }
  },
  "google-calendar": {
    "type": "remote",
    "url": "https://calendarmcp.googleapis.com/mcp/v1",
    "oauth": {
      "client_id": "{file:../.secret/google-mcp-client-id}",
      "client_secret": "{file:../.secret/google-mcp-client-secret}",
      "scope": "https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/calendar.events.readonly offline_access",
      "callback_port": 19876,
      "redirect_uri": "http://127.0.0.1:19876/callback"
    }
  }
}
```

</details>

---

接著學習 [認識 Apps Script →](../認識AppsScript與AI協作/README.md)

[⬅️ 上一章](./建立GoogleCloud專案.md)
