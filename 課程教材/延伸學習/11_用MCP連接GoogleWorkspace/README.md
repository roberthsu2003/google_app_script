# 單元 11（延伸）：用模型情境協定（MCP）連接 Google Workspace

[課程首頁](../../../README.md) ｜ [教材總覽](../../README.md) ｜ [延伸學習](../README.md) ｜ **單元 11**

- **適用情境**　你能在 Antigravity 的人工智慧（AI）對話中直接查詢試算表、草擬 Gmail、建立日曆活動，並判斷一件工作該交給 AI 代理（Agent）還是寫成 Apps Script。
- **先備知識**　完成 [單元 10](../../綜合專案/10_活動報名與通知系統/README.md) 的自我檢核。
- **環境需求**　Antigravity App、Google Cloud 與練習用 Google 帳號。

[快速開始，三種「用 AI」的方式](./01_三種用AI的方式.md)

> 本單元是**選修延伸**，不會改動單元 05～10 的 Apps Script 專案。請先完成單元 10。

> **自己練習**　先用 Antigravity App 在對話中預演，只在練習副本驗證。[練習步驟與除錯提示詞](../../共用資源/ai-prompt-guide.md#練習操作)

**老師示範**　如何限定代理人權限。

**學生跟做**　在副本整理報名並產生草稿。

**全班驗收**　確認未寄出、原始資料沒變動。

> **跟做方式**　只用測試副本。先看 AI 的操作計畫，再確認指定範圍與權限。

## 開始前的條件
| 項目 | 需求 | 檢查 |
|------|------|------|
| Google 帳號 | 建議用**個人 Gmail 帳號**。學校或公司帳號要由管理員開放 AI 代理人與開放授權（OAuth）存取 | 用學校帳號設定失敗時，先問 IT 管理員 |
| Google Cloud 專案 | 可以沿用單元 06 取得 Gemini 金鑰時建立的專案，或新建一個 | 能開啟 [Google Cloud Console](https://console.cloud.google.com) |
| MCP 用戶端 | Google Antigravity（課程使用的 AI 編輯器） | 已安裝並能用 Google 帳號登入 |
| 練習資料 | 單元 10 試算表的**副本** | 見第 03 章 |

> ⚠️ MCP 伺服器、設定畫面與配額都還在快速變動。本單元的步驟以[官方設定指南](https://developers.google.com/workspace/guides/configure-mcp-servers)為準，畫面不同時請以官方文件為主，或用[提示詞 01](./prompts/01-setup-helper.md) 請 AI 協助。

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [01 三種「用 AI」的方式](./01_三種用AI的方式.md) | 判斷可交給代理的工作 |
| [02 設定 Google Cloud 與 OAuth 用戶端](./02_設定GoogleCloud與OAuth用戶端.md) | 確認用戶端用途與授權範圍 |
| [03 準備練習資料](./03_準備練習資料.md) | 核對副本與原始資料分離 |
| [04 在 Antigravity 連接 MCP 伺服器](./04_在Antigravity連接MCP伺服器.md) | 確認只開放練習所需權限 |
| [05 實作：用對話處理報名資料](./05_用對話處理報名資料.md) | 核對報名資料與未寄出的草稿 |
| [06 MCP 還是 Apps Script？](./06_MCP還是AppsScript.md) | 選擇適合重複執行的做法 |
| [07 課堂練習](./07_課堂練習.md) | 三選一，展示測試結果與修改內容 |
| [08 常見問題與自我檢核](./08_常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |

[🏠 回課程總覽](../../../README.md)
