[課程總覽](../../../README.md) › [單元 11（延伸） 用模型情境協定（MCP）連接 Google Workspace](./README.md) › 02 設定 Google Cloud 與 OAuth 用戶端

# 02 設定 Google Cloud 與開放授權（OAuth）用戶端

**本章導覽** ｜ [先懂原理](#area-0) ｜ [步驟](#area-1) ｜ [完成後的樣子](#area-4) ｜ [用戶端金鑰的安全](#area-2) ｜ [沒有快速設定時](#area-3)

人工智慧（AI）代理人要用**你的身分**操作 Gmail 和試算表，所以需要一個 OAuth 用戶端，讓你登入並授權。官方提供「個人模式」的快速設定，一個頁面就能完成。

<a id="area-0"></a>

## 先懂原理：為什麼不是給 AI 密碼

把 Google 密碼交給 AI 工具，等於把整個家的鑰匙給它，而且收不回來。開放授權（OAuth）的做法像公司的**訪客證**：AI 工具先登記身分，你本人同意後，它才拿到一張有期限、只能進指定區域的證件。你的密碼從頭到尾只輸入在 Google 的頁面。

這一章要準備的東西，各有一個用途：

| 設定 | 像什麼 | 回答的問題 | 少了或填錯 |
| --- | --- | --- | --- |
| 用戶端識別碼（Client ID） | 訪客登記的名字 | 是哪個程式要來？ | Google 不知道是誰 |
| 用戶端金鑰（Client Secret） | 證明是本人的暗號 | 真的是它嗎？ | 無法完成登入 |
| 回呼網址（Callback URL） | 證件要送到的櫃台 | 同意後送回哪裡？ | `redirect_uri_mismatch` |
| 權限範圍（Scope） | 可以進入的樓層 | 能做哪些事？ | 執行時被拒絕 |

這時只是**登記**，還沒有任何程式能讀你的資料。到第 04 章你本人登入並按下同意，才會發出證件。

**先猜**　同學撿到你的用戶端金鑰，能馬上讀你的信箱嗎？

答案：不能馬上讀，還缺你本人登入並同意。但他可以冒用你登記的名字，騙你或別人按下同意，所以外洩時仍要立刻刪除。

<a id="area-1"></a>

## 步驟

**先列出檢查清單**

**練習提示詞**　這段提示詞（Prompt）請 AI 工具整理要準備的項目。把【】換成你使用的工具名稱。只看回答，不要貼上任何憑證。

```text
我想讓【你使用的 AI 工具】幫我讀試算表和信箱，
聽說要先建立一個 OAuth 用戶端。
我是第一次做，怕漏掉重要的設定。

請幫我列一張開始前的檢查清單，
要包含這三件事：
- 用戶端是給 AI 代理人用的，要勾選哪個項目
- 權限怎麼給，才不會給太多
- 用戶端金鑰要放在哪裡才安全

我不會把金鑰或任何憑證貼給你，請不要跟我要。
用說的就好，不要使用工具，
不要連接我的帳號，也不要改檔案。
```

**自己核對**　清單應包含勾選 `Use this client for an AI-powered agent`、只給需要的權限，以及用戶端金鑰由你自己填進 AI 工具的設定。

1. 複製上方的提示詞，換掉【】後貼到 AI 工具並送出。
2. 對照上方的核對重點，缺少的項目自己補上。
3. AI 的說明若和官方設定指南不同，以官方指南為準。

**先找到回呼網址**　登入完成後，Google 會把你送回這個網址，讓 AI 工具接手。每種工具的網址不同，在下列位置查找，並逐字複製：

- AI 工具的 MCP 官方文件，搜尋 `callback`、`redirect URI` 或「重新導向」
- AI 工具新增 MCP 伺服器的畫面，有些工具會直接顯示
- [官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers)的「Configure your AI application」段落，已列出部分工具的網址

**建立用戶端**

1. 用練習帳號登入瀏覽器，開啟上方的官方設定指南。
2. 找到「**Quick setup for personal use**」，按下「**Set up personal mode**」，會開啟 Google Cloud 的設定頁。
3. 在「Select Project」選擇專案，或按「Create a new project」建立新專案。
4. 在「Name」輸入用戶端名稱，例如 `課程 MCP 練習`。
5. 「Application type」保持 **Web application**。只有工具文件明確要求桌面程式類型時，才改選 Desktop app。
6. 在「Authorized redirect URIs」按「+ Add URI」，貼上剛才找到的回呼網址。
7. 確認「**Use this client for an AI-powered agent**」已勾選。
8. 閱讀並同意資料使用政策，按「Continue」。
9. 畫面出現 **用戶端識別碼（Client ID）** 與 **用戶端金鑰（Client Secret）**。先不要關閉頁面，直接貼到 AI 工具的 MCP 設定（第 04 章步驟 1），或存進密碼管理工具。金鑰可能只完整顯示這一次。

快速設定會自動啟用需要的應用程式介面（API）與模型情境協定（MCP）服務。它建立的用戶端只給你自己的帳號使用，不必另外送審。

<a id="area-4"></a>

## 完成後的樣子

到 Google Cloud Console 的「Google Auth Platform → 用戶端」，逐項核對：

| 項目 | 應看到的內容 |
|------|------|
| 用戶端名稱 | `課程 MCP 練習`，類型是 Web application |
| 用戶端識別碼 | 結尾是 `.apps.googleusercontent.com` |
| 重新導向 URI | 和 AI 工具提供的網址完全相同，包含結尾有沒有斜線 |
| AI 代理人選項 | 已勾選 |

| 卡住的畫面 | 處理方式 |
|------|------|
| `You do not have the required "resourcemanager.projects.create" permission` | 這個帳號不能建立專案。改選既有專案，或改用個人 Gmail 帳號 |
| 之後登入時出現 `redirect_uri_mismatch` | 回呼網址不一致，多一個斜線也不行，Google 只會送回登記過的地址。回到用戶端頁面，貼上工具提供的完整網址並儲存，稍等再試 |
| 忘記複製金鑰 | 到用戶端頁面新增一組金鑰，或刪除用戶端後重新建立 |

<a id="area-2"></a>

## ⚠️ 用戶端金鑰的安全

用戶端金鑰和單元 06 的 Gemini 金鑰一樣，是**祕密**：

| 規則 | 說明 |
|------|------|
| 只放在 AI 工具的 MCP 設定中 | 不要貼進對話內容、程式碼、GitHub、截圖 |
| 外洩就**立刻刪除** | 到 Google Cloud Console →「Google Auth Platform → 用戶端」刪除後重新建立 |
| 不分享給同學 | 每個人建立自己的用戶端 |

<a id="area-3"></a>

## 沒有快速設定時（手動設定）

學校帳號或快速設定無法使用時，官方指南也有手動步驟，大致是：

1. 啟用各產品的 MCP 服務與 API（例如 `gmailmcp.googleapis.com` 與 `gmail.googleapis.com`）
2. 在「Google Auth Platform → 品牌」設定應用程式名稱；對象選「外部」時，把自己加入**測試使用者**
3. 在「資料存取」加入需要的權限範圍（scope），見第 04 章的權限表
4. 在「用戶端」建立 Web application 用戶端，加入重新導向 URI，並勾選 AI 代理人選項

步驟卡住時，把畫面上的文字或錯誤訊息貼給 AI，用[提示詞 01](./prompts/01-setup-helper.md) 請它帶你一步一步完成。

---

[⬅️ 上一章](./01_三種用AI的方式.md) ｜ [下一章 ➔](./03_準備練習資料.md)
