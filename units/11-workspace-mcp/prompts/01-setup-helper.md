# 提示詞 01：請 AI 帶你完成 MCP 設定

> Google Cloud 的設定畫面常常改版，教材的截圖和步驟可能和你看到的不一樣。
> 卡住時，用下面的提示詞請 AI 一步一步帶你做。**不要把用戶端密鑰貼進對話。**

## 1. 一步一步帶我設定

```
我要把 Google Workspace 官方的 MCP 伺服器（試算表、Gmail、日曆）
連接到 {Claude / Google Antigravity}，使用的是 {個人 Gmail / 學校 Workspace} 帳號。
官方設定指南：https://developers.google.com/workspace/guides/configure-mcp-servers

請一次只給我一個步驟，等我回報畫面後再給下一步。
每一步請告訴我：
1. 要點哪裡、填什麼
2. 做完後畫面應該看到什麼
如果畫面和你說的不一樣，我會把畫面上的文字貼給你。
注意：我不會把用戶端密鑰貼給你，需要填密鑰的步驟請直接提醒我自己貼。
```

## 2. 看懂錯誤訊息

```
我在連接 Google Workspace MCP 伺服器時出現錯誤：
{貼上錯誤訊息，記得先刪掉任何金鑰、密鑰或權杖}

我的設定狀況：
- AI 助手：{Claude / Antigravity}
- 用戶端類型：{Web application}
- 有沒有勾選「Use this client for an AI-powered agent」：{有 / 不確定}
- 正在連接的伺服器：{例如 https://sheetsmcp.googleapis.com/mcp/v1}

請依「最可能 → 較不可能」的順序列出可能原因，
每個原因告訴我去哪裡檢查、怎麼修正。
```

## 3. 檢查權限範圍

```
我只想讓 AI 代理人做這些事：
- 讀取和編輯我指定的試算表
- 讀取 Gmail、建立草稿（不能直接寄信或刪信）
- 讀取日曆、建立活動

請根據 https://developers.google.com/workspace/guides/mcp-server-tools
告訴我在 Google Auth Platform 的「資料存取」中，最少需要加入哪些權限範圍（scope），
並說明每個範圍允許什麼。如果某個功能一定要較大的權限，請特別標示出來。
```

> ⚠️ AI 的訓練資料可能比官方文件舊，可能說出已經改名的選單或不存在的設定。
> 和畫面對不上時，把官方文件的網址和畫面文字一起貼給它，請它以文件為準。
