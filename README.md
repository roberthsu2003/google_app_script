# Google Apps Script × AI 自動化實戰：從試算表到 LINE 智慧機器人

> 不用先學會 JavaScript，也能用 AI 做出真正能用的自動化系統。
> 本 repo 為自學設計：照著單元順序走，每個單元都有觀念說明、AI 提示詞範例與動手實作。

---

## 從這裡開始

這門課適合會操作 Google 試算表、想把重複工作自動化的初學者。你會先執行一個小範例，再用單元提供的提示詞請 AI 協助修改。每次改完，都用教材的預期結果核對資料和輸出。

從單元 00 開始。每章的 `README.md` 是操作指南，會在需要時帶你開啟參考程式、提示詞或練習。單元 05 建立的活動 API 專案會一路用到期末專案。

## 最終成品

從網頁查活動、送出報名，並用 LINE 管理報名、接收提醒或詢問客服。

![AI Studio 網頁與 LINE 機器人共用 Apps Script 後端，由試算表保存活動與報名資料，Gemini 回答問題，Gmail 與 LINE 發通知。](./resources/diagrams/course-architecture.svg)

## 課程大綱（由淺至深）

| 單元 | 主題 | 實作成品 |
|:---:|------|---------|
| 00 | [課前準備](./units/00-setup/) | 帳號、工具與 AI 助手就緒 |
| 01 | [認識 Apps Script 與 AI 協作寫程式](./units/01-gas-and-ai-coding/) | 用 AI 寫出第一支自動化程式 |
| 02 | [Google 試算表自動化](./units/02-google-sheets/) | 業績／訂單資料自動整理與統計 |
| 03 | [Gmail、日曆與雲端硬碟](./units/03-gmail-calendar-drive/) | 自動寄送個人化通知信 |
| 04 | [觸發器與 Google 表單整合](./units/04-triggers-and-forms/) | 報名表單自動回覆與每日彙整 |
| 05 | [Web App 與 API 基礎](./units/05-web-app-and-api/) | 把試算表變成一個網路 API |
| 06 | [在 Apps Script 中使用 Gemini AI](./units/06-gemini-api/) | AI 自動摘要與分類意見回饋 |
| 07 | [用 Google AI Studio 打造前端介面](./units/07-ai-studio-frontend/) | AI 生成網頁介面串接試算表 |
| 08 | [LINE 官方帳號與 Messaging API](./units/08-line-messaging-api/) | LINE 查詢與推播機器人 |
| 09 | [LINE × Gemini 智慧客服機器人](./units/09-line-ai-chatbot/) | 會讀試算表資料的 AI 客服 |
| 10 | [綜合專案：活動報名與通知系統](./units/10-final-project/) | AI Studio 介面 + GAS + LINE 完整系統 |
| 11（延伸） | [用 AI 代理人直接操作 Google Workspace（MCP）](./units/11-workspace-mcp/) | 用對話處理報名資料，並判斷何時改寫成 Apps Script |

## 共用資源

- [AI 提示詞撰寫指南](./resources/ai-prompt-guide.md)：如何向 AI 描述需求、要求修改、請它除錯
- [JavaScript 基本觀念速查](./resources/js-concepts.md)：看得懂 AI 程式碼所需的最少觀念
- [常見錯誤與除錯](./resources/troubleshooting.md)：權限、部署、LINE Webhook 等常見問題
- [名詞解釋](./resources/glossary.md)
- [進階：用 Antigravity + clasp 管理 Apps Script 專案](./resources/clasp-sync.md)：完成單元 01 後，改用課程小專案，讓 AI 直接更新程式（選修）

## 授權

見 [LICENSE](./LICENSE)。
