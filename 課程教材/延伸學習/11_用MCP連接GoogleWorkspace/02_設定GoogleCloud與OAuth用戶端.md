[課程總覽](../../../README.md) › [單元 11（延伸） 用模型情境協定（MCP）連接 Google Workspace](./README.md) › 02 設定 Google Cloud 與 OAuth 用戶端

單元 11 ｜ [01](./01_三種用AI的方式.md) · **02 設定 Google Cloud 與 OAuth 用戶端** · [03](./03_準備練習資料.md) · [04](./04_在Antigravity連接MCP伺服器.md) · [05](./05_用對話處理報名資料.md) · [06](./06_MCP還是AppsScript.md) · [07](./07_課堂練習.md) · [08](./08_常見問題與自我檢核.md)

# 02 設定 Google Cloud 與開放授權（OAuth）用戶端

<a id="chapter-nav"></a>

**本章導覽** ｜ [步驟](#area-1) ｜ [用戶端金鑰的安全](#area-2) ｜ [沒有快速設定時](#area-3)

**自學提示詞**　先用模擬資料預演，再依正文操作。將以下提示詞（Prompt）貼到 Antigravity App。

```text
我準備讓 Antigravity 連接 Google Workspace。請整理建立 OAuth 用戶端前的檢查清單，包含代理用途核取項目、最小權限和用戶端金鑰的保存位置。不要求我貼上任何憑證。
這一步只在對話模擬，不使用工具、不連接帳號、不改檔。
```

**自己核對**　對照官方指南，確認勾選 Use this client for an AI-powered agent。金鑰只由本人填入設定，不能貼到對話。

人工智慧（AI）代理人要用**你的身分**操作 Gmail 和試算表，所以需要一個 OAuth 用戶端，讓你登入並授權。官方提供「個人模式」的快速設定，一個頁面就能完成。

<a id="area-1"></a>

## 步驟

1. 開啟[官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers)，找到「**Quick setup for personal use**」，點進 **Personal mode onboarding** 頁面
2. 選擇 Google Cloud 專案（或建立新專案）
3. 輸入用戶端名稱，例如 `課程 MCP 練習`
4. 應用程式類型保持 **Web application**，在「已授權的重新導向 URI」加入 Antigravity 的網址：`https://antigravity.google/oauth-callback`（以官方指南為準）

5. 確認 **「Use this client for an AI-powered agent」已勾選**
6. 同意資料使用政策後建立，複製 **用戶端 ID（Client ID）** 與 **用戶端金鑰（Client Secret）**

快速設定會自動啟用需要的應用程式介面（API）與模型情境協定（MCP）服務。

<a id="area-2"></a>

## ⚠️ 用戶端金鑰的安全

用戶端金鑰和單元 06 的 Gemini 金鑰一樣，是**祕密**：

| 規則 | 說明 |
|------|------|
| 只放在 Antigravity 的 MCP 設定中 | 不要貼進對話內容、程式碼、GitHub、截圖 |
| 外洩就**立刻刪除** | 到 Google Cloud Console →「Google Auth Platform → 用戶端」刪除後重新建立 |
| 不分享給同學 | 每個人建立自己的用戶端 |

<a id="area-3"></a>

## 沒有快速設定時（手動設定）

學校帳號或快速設定無法使用時，官方指南也有手動步驟，大致是：

1. 啟用各產品的 MCP 服務與 API（例如 `gmailmcp.googleapis.com` 與 `gmail.googleapis.com`）
2. 在「Google Auth Platform → 品牌」設定應用程式名稱；對象選「外部」時，把自己加入**測試使用者**
3. 在「資料存取」加入需要的權限範圍（scope），見第 04 章
4. 在「用戶端」建立 Web application 用戶端，加入重新導向 URI，並勾選 AI 代理人選項

步驟卡住時，把畫面上的文字或錯誤訊息貼給 AI，用[提示詞 01](./prompts/01-setup-helper.md) 請它帶你一步一步完成。

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./01_三種用AI的方式.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./03_準備練習資料.md)
