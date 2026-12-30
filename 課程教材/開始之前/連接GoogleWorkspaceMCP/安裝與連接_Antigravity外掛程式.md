[課程總覽](../../../README.md) › [Google Workspace MCP](./README.md) › 安裝與連接：Antigravity 外掛程式

# 安裝與連接：Antigravity 外掛程式

**本章導覽** ｜ [授權後如何讀取資料](#oauth-flow) ｜ [安裝並登入四個外掛程式](#plugins)

本單元會讓人工智慧（AI）工具連上 Google Sheets、Google Drive、Gmail 與 Google Calendar。請全程使用沒有公司或客戶資料的練習帳號。

<a id="oauth-flow"></a>

## 授權後如何讀取資料

你在瀏覽器完成一次開放授權（OAuth）後，下次請 Antigravity App 讀取試算表的 A1，為什麼通常不用再輸入 Google 密碼？

![Antigravity App 管理登入憑證，透過模型情境協定（MCP）附上存取權杖查詢 Google Sheets，Google 核對權限後回傳 A1 的內容](./images/06-antigravity-oauth.svg)

**到哪裡管理？**　在 Antigravity App 打開「Plugins → Installed」，選 Google Sheets，查看外掛程式（Plugin）連結的帳號。這條路徑由工具管理登入憑證，不必把權杖填進練習資料夾。

在這台 Mac 上可以看到 `~/.gemini/antigravity/mcp_oauth_tokens.json`。這是本機的檔案位置線索，[官方外掛程式說明](https://antigravity.google/docs/marketplace/)未保證每個外掛或版本都用這個檔案。請從外掛程式管理帳號，不用打開檔案確認。

**查詢時送出什麼？**　工具用一次性授權碼（Authorization Code）換取存取權杖（Access Token）。當你透過模型情境協定（MCP）查詢 A1，工具會隨請求附上存取權杖。Google 檢查授權範圍與帳號對這份檔案的權限，通過後才傳回儲存格內容。圖中的「連線測試成功」是 A1 的文字。

如果 Google 同時核發更新權杖（Refresh Token），工具就能在存取權杖到期後換取新的權杖。這也是為什麼關閉對話後，連線仍可能有效。

> **憑證外洩時**　別人取得有效權杖，可能在已授權的範圍內存取資料。請勿貼到對話、截圖或上傳 GitHub。若懷疑外洩，先到 [Google 帳戶的第三方連線](https://myaccount.google.com/connections) 選擇對應的應用程式並撤銷存取權，再回工具重新登入。

<a id="plugins"></a>

## 安裝並登入四個外掛程式

使用 Google Antigravity App 時，直接安裝官方 **外掛程式（Plugins）** 就能連上，不需要建立 Google Cloud 專案（Project），也不用手動編輯設定檔。

1. 打開左側的 **外掛程式（Plugins）** 或 **市集（Marketplace）**，找到 **Google Workspace** 分類。
2. 依序安裝需要的官方外掛程式：`Google Sheets`、`Google Drive`、`Gmail`、`Google Calendar`。
3. 打開 **外掛程式管理員（Plugins Manager）**，逐一點選登入，在瀏覽器選擇練習用 Google 帳號完成授權。

> **安全提醒**　官方外掛程式同時具備讀取、寫入與寄信權限。請使用練習帳號，並在工具請求確認時只同意查詢動作。

4. 在 Antigravity App 開啟新對話，貼上下方提示詞確認工具已載入。

🎯 **目的**　確認四個外掛程式都已經連上。這一步只看工具清單，不會動到你的資料。

**練習提示詞**　在已安裝外掛程式的 Antigravity App 工具中使用。

```text
請列出目前可用的 Google Workspace 工具名稱。
只查看清單，不要讀取、修改或寄送任何資料。
```

**自己核對**　回覆中看得到 Sheets、Drive、Gmail 與 Calendar 相關工具，且沒有跳出讀取或寄信動作。

> **為什麼這樣寫 Prompt**　官方外掛同時具備讀寫與寄信權限，所以第一次測試要先寫明「只查看清單，不要讀取、修改或寄送」，確認四個服務都就緒再實際操作資料。

> 若帳號接錯或授權過期，回到外掛程式管理員重新連結該外掛程式的練習帳號即可。

**換你試試**　建一份空白練習試算表，請 Antigravity App 在 `A1` 寫入「連線測試成功」並讀回來，再到瀏覽器確認文字有沒有出現。

[下一章 ➔](./安裝與連接_OpenCodeDesktop.md)
