# Google Apps Script × 人工智慧（AI）自動化實戰：從試算表到 LINE 智慧機器人

> 不用先學會 JavaScript，也能用 AI 做出真正能用的自動化系統。
> 適合會操作 Google 試算表、想把重複工作自動化的上班族。可以上課使用，也可以自學：從[單元 00](./units/00-setup/README.md) 開始依序學習。

## 自學從哪裡開始

第一次使用請從[單元 00 的採購小計](./units/00-setup/README.md#first-purchase)開始。先用 Gemini 產生三筆假資料，自己算出第一筆金額，再把數量改成 4。能說明小計為什麼從 36 變成 48，就可以往下做。

本課程採用人工智慧優先（AI First）的學習方式。每章先用提示詞產生範例或測試計畫，再由你實際執行、核對，最後獨立修改一個條件。詳見[自學操作與除錯提示詞](./resources/ai-prompt-guide.md#自學操作)。

## 課堂怎麼進行

老師展示成品並講解關鍵觀念，學生用 AI 跟做、核對結果，再從每單元的三個職場情境中選一題獨立完成。可參照[逐單元授課表](./resources/teaching-guide.md)、[學生實作紀錄表](./resources/practice-record.md)和[教師測試清單](./resources/teacher-test-checklist.md)。

## 最終成品

從網頁查活動、送出報名，並用 LINE 管理報名、接收提醒或詢問客服。

![網站和 LINE 經 Cloudflare Worker 串接 Apps Script，D1 記錄每日統計，由試算表保存活動與報名資料，Gemini 產生待審草稿，Gmail 與 LINE 發通知。](./resources/diagrams/course-architecture.svg)

## 課程大綱（由淺至深）

| 單元 | 主題 | 實作成品 |
|:---:|------|---------|
| 00 | [課前準備](./units/00-setup/README.md) | 帳號、工具與 AI 助手就緒 |
| 01 | [認識 Apps Script 與 AI 協作寫程式](./units/01-gas-and-ai-coding/README.md) | 用 AI 寫出第一支自動化程式 |
| 02 | [Google 試算表自動化](./units/02-google-sheets/README.md) | 業績／訂單資料自動整理與統計 |
| 03 | [Gmail、日曆與雲端硬碟](./units/03-gmail-calendar-drive/README.md) | 自動寄送個人化通知信 |
| 04 | [觸發器與 Google 表單整合](./units/04-triggers-and-forms/README.md) | 報名表單自動回覆與每日彙整 |
| 05 | [Web App 與 API 基礎](./units/05-web-app-and-api/README.md) | 把試算表變成一個網路應用程式介面（API） |
| 06 | [在 Apps Script 中使用 Gemini AI](./units/06-gemini-api/README.md) | AI 自動摘要與分類意見回饋 |
| 07 | [用 Antigravity App、Wrangler 與 D1 建立活動網站](./units/07-antigravity-frontend/README.md) | Worker、靜態網站與 D1 日報 |
| 08 | [LINE 官方帳號與 Messaging API](./units/08-line-messaging-api/README.md) | LINE 查詢與推播機器人 |
| 09 | [LINE × Gemini 智慧客服機器人](./units/09-line-ai-chatbot/README.md) | 依知識庫擬稿、由真人審核回覆的客服 |
| 10 | [綜合專案：活動報名與通知系統](./units/10-final-project/README.md) | 網站報名、LINE 綁定與日報核對 |
| 11（延伸） | [用模型情境協定（MCP）連接 Google Workspace](./units/11-workspace-mcp/README.md) | 用對話處理報名資料，並判斷何時改寫成 Apps Script |

[選修實驗：Supabase PostgreSQL 報名率報表](./resources/supabase-extension.md)可在單元 07 後進行，不需改動主線資料庫。

## 共用資源

- [Cloudflare Wrangler 操作指南與網站範本](./resources/event-web/README.md)：本機測試、D1 建表、機密設定、部署驗收

- [AI 提示詞撰寫指南](./resources/ai-prompt-guide.md)：如何向 AI 描述需求、要求修改、請它除錯
- [JavaScript 基本觀念速查](./resources/js-concepts.md)：看得懂 AI 程式碼所需的最少觀念
- [常見錯誤與除錯](./resources/troubleshooting.md)：權限、部署、LINE Webhook 等常見問題
- [名詞解釋](./resources/glossary.md)
- [用 Antigravity + clasp 管理 Apps Script 專案](./resources/clasp-sync.md)：完成單元 01 後設定一次，單元 02 起都用這個方式
