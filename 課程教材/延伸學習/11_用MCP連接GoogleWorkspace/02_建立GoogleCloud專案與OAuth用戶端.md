[課程總覽](../../../README.md) › [單元 11 連接 Google Workspace](./README.md) › 02 建立 Google Cloud 專案與 OAuth 用戶端

# 02 建立 Google Cloud 專案與 OAuth 用戶端

**本章導覽** ｜ [先選回呼網址](#area-1) ｜ [動手做｜建立開放授權（OAuth）用戶端](#area-2)

<a id="area-1"></a>

## 先選回呼網址

你在瀏覽器同意授權後，Google 要知道把登入結果送回哪裡。這個位址叫回呼網址（Redirect URI）。只用一套就登記一列，兩套都用就分兩列登記。

| 工具 | 完整網址 |
| --- | --- |
| Antigravity App | `https://antigravity.google/oauth-callback` |
| OpenCode Desktop 2.x | `http://127.0.0.1:19876/callback` |

第二列的連接埠（Port）是本練習指定的數字，須與第 04 章一致。

<a id="area-2"></a>

## 動手做｜建立開放授權（OAuth）用戶端

1. 用練習帳號開啟 [Google 官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers)，在「Quick setup for personal use」按「Set up personal mode」。個人模式限自己的帳號，會一併啟用多項服務，本次只在工具設定四項。
2. 在「Select Project」選擇「Create a new project」，建立練習專案（Project）。
3. 在「Name」填入 `Workspace 練習`，類型選 `Web application`。
4. 在「Authorized redirect URIs」按「+ Add URI」，逐一貼上上表要用的網址。
5. 確認勾選 `Use this client for an AI-powered agent`。
6. 閱讀資料使用政策，同意後按「Continue」。
7. 將用戶端識別碼（Client ID）與用戶端金鑰（Client Secret）保存在密碼管理工具，供下一章填寫。不要貼到對話或截圖中。

> 出現 `redirect_uri_mismatch` 時，到 Google Auth Platform 的「Clients」打開同一個用戶端，逐字比對網址、連接埠及結尾。若公司禁止建立專案，請洽管理員。

**練習提示詞**　在工具的新對話模擬排錯，若有【工具名稱】請換成你用的工具。

```text
我用【工具名稱】登入時看到 redirect_uri_mismatch。
請列出我可以自己檢查的地方。
只說明，不讀取設定檔、不改檔也不上傳。
```

**自己核對**　比對本章表格，網址、連接埠與路徑都要相同。

**換你試試**　回到「Clients」確認只建了一個練習用戶端，且列出你選用的回呼網址。

[⬅️ 上一章](./01_認識GoogleWorkspaceMCP.md) ｜ [下一章 ➔](./03_設定AntigravityApp的專案連線.md)
