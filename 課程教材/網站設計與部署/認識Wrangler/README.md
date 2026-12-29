# 認識 Wrangler

[課程總覽](../../../README.md) › 網站設計與部署 › 認識 Wrangler

**本章導覽** ｜ [Wrangler 是什麼](#area-1) ｜ [後面會管的三樣東西](#area-2) ｜ [專案裡常見的四個檔案](#area-3) ｜ [本機與線上的差別](#area-4) ｜ [後面會用到的指令速查](#area-5)

- **適用情境**　在開始做型錄網站、LINE 訂便當與設備報修系統前，先看懂 Wrangler 的基本觀念。
- **先備知識**　不需要先會寫程式，也不需要先安裝任何工具。
- **環境需求**　無（本篇為觀念導讀，實際安裝與操作會在「建立型錄網站」進行）。

<a id="area-1"></a>

## Wrangler 是什麼

**Wrangler** 是 Cloudflare 官方提供的指令列工具（CLI）。你會用它在自己的電腦測試網站、把程式部署到 Cloudflare，以及管理資料庫（Database）與機密設定。

前面與後面課程會遇到三個工具，分工如下：

| 工具 | 負責什麼 | 在哪裡使用 |
| --- | --- | --- |
| clasp | 下載與上傳 Google Apps Script 程式 | `catalog/gas`、`lunch/gas`、`repair/gas` 等 |
| Wrangler | 測試、部署 Cloudflare 網站／Worker、管理 D1 與機密 | `catalog/web`、`lunch/worker`、`repair/web` |
| Cloudflare MCP | 讓人工智慧（AI）工具查詢官方文件與帳號狀態 | 對話視窗 |

> 每個 Cloudflare 專案資料夾都會各自安裝 Wrangler，和 Google Apps Script 的資料夾分開，避免指令下錯地方。

<a id="area-2"></a>

## 後面會管的三樣東西

後面實作只會用到 Cloudflare 的這三項功能：

| 名稱 | 是什麼 | 在哪裡執行 | 後面的例子 |
| --- | --- | --- | --- |
| 靜態網頁（Static Assets） | 放在 `public/` 的 HTML、CSS、JavaScript 畫面 | 使用者的手機或電腦 | 型錄網站商品頁、報修表單頁 |
| Worker | 放在 `src/index.js` 的 **無伺服器（Serverless）** 程式，有人呼叫網址才執行 | Cloudflare | 轉送請求給 Apps Script、驗證密碼與 LINE 簽章 |
| D1 | Cloudflare 提供的 SQLite 資料庫 | Cloudflare | 型錄詢價單、報修每日統計 |

<a id="area-3"></a>

## 專案裡常見的四個檔案

後面用 AI 工具建立 Cloudflare 專案時，資料夾裡通常會有這四種項目：

| 檔案或資料夾 | 用途 | 要注意的事 |
| --- | --- | --- |
| `package.json` | 專案的工具清單與常用指令別名（`scripts`） | 記錄要安裝哪個版本的 `wrangler` |
| `wrangler.jsonc` | Cloudflare 部署設定檔 | 記錄專案名稱、程式入口、靜態網頁位置與 D1 綁定 |
| `.dev.vars` | **本機測試用** 的密碼與網址設定 | 含機密資料，必須加進 `.gitignore`，不可上傳 GitHub |
| `migrations/` | 建立 D1 資料表的 SQL 檔案 | 本機與線上的資料庫都靠它建立相同欄位 |

<a id="area-4"></a>

## 本機與線上的差別

同一份程式碼，在「自己電腦」和「Cloudflare 線上」會用到不同的設定與資料庫：

![同一份程式在本機和線上執行：本機用 .dev.vars 和 .wrangler 裡的資料庫，線上用機密設定和 Cloudflare 的 D1](../../共用資源/diagrams/local-online.svg)

| 項目 | 本機測試 | Cloudflare 線上 |
| --- | --- | --- |
| 啟動／更新指令 | `npm run dev` | `npm run deploy` |
| 機密與網址（例如 `GAS_URL`、密碼） | 讀 `.dev.vars` | 用 `npx wrangler secret put` 設定 |
| D1 資料庫 | 本機模擬資料庫（`--local`） | Cloudflare 正式資料庫（`--remote`） |

初學者最常搞混兩件事：

1. **改完本機檔案不會自動上線**　在電腦測完沒問題後，要再執行部署指令，線上的網站才會更新。
2. **`.dev.vars` 不會跟著部署上傳**　線上的機密與密碼必須另外用 `npx wrangler secret put` 設定。

<a id="area-5"></a>

## 後面會用到的指令速查

判斷要打 `npm run` 還是 `npx` 很簡單：**`package.json` 的 `scripts` 有取名字的用 `npm run`，沒有就用 `npx`**。

| 用途 | 指令 | 說明 |
| --- | --- | --- |
| 登入與檢查 | `npx wrangler login` | 登入 Cloudflare 帳號 |
| 登入與檢查 | `npx wrangler whoami` | 確認目前登入哪個帳號 |
| 登入與檢查 | `npx wrangler --version` | 檢查 Wrangler 是否裝好 |
| 測試與部署 | `npm run dev` | 在本機啟動預覽（實際執行 `wrangler dev`） |
| 測試與部署 | `npx wrangler deploy --dry-run` | 試跑檢查設定，不真的部署 |
| 測試與部署 | `npm run deploy` | 真正部署上線（實際執行 `wrangler deploy`） |
| 機密設定 | `npx wrangler secret put 名稱` | 在線上設定密碼或機密網址 |
| D1 資料庫 | `npx wrangler d1 create 資料庫名` | 建立一個線上 D1 資料庫 |
| D1 資料庫 | `npx wrangler d1 migrations apply DB --local` | 套用資料表結構到本機 D1 |
| D1 資料庫 | `npx wrangler d1 migrations apply DB --remote` | 套用資料表結構到線上 D1 |
| D1 資料庫 | `npx wrangler d1 execute DB --local --command "SQL"` | 查詢或操作本機 D1 |
