# Google Apps Script × AI 自動化實戰：從試算表到 LINE 智慧機器人

> 不用先學會 JavaScript，也能用 AI 做出真正能用的自動化系統。
> 本 repo 為自學設計：照著單元順序走，每個單元都有觀念說明、AI 提示詞範例與動手實作。

---

## 這門課適合誰

- 想把重複的辦公室工作（整理表單、寄信、通知）交給程式的人
- 沒寫過程式、或只懂一點點，但願意動手做的人
- 想用 AI 幫忙寫程式，卻不知道怎麼問、怎麼檢查、怎麼除錯的人

**先備條件：** 會用 Google 帳號、Google 試算表的基本操作。不需要會 JavaScript。

## 這門課怎麼學

本課程採用「**AI 寫程式碼，你懂觀念、會判斷**」的學習方式：

1. **理解觀念**：每個單元先用白話解釋這次要用到的程式觀念（變數、函式、陣列、物件、事件……）
2. **向 AI 下指令**：使用單元提供的提示詞（prompt），請 AI（Gemini、ChatGPT、Claude 等）產生程式碼
3. **讀懂並修改**：用學到的觀念讀懂 AI 給的程式，找到要改的地方
4. **執行與除錯**：在 Apps Script 編輯器中執行，看懂錯誤訊息，再請 AI 協助修正
5. **完成實作**：每個單元都有一個可以實際使用的成品

> 學生不需要背語法，但要能回答：「這段程式在做什麼？資料從哪裡來、送到哪裡去？哪裡出錯了？」

## 最終成品

課程結束時，你將完成一套整合系統：

```
 ┌──────────────────────┐        ┌───────────────────────┐        ┌──────────────┐
 │ Google AI Studio 介面 │ ─────▶ │  Google Apps Script   │ ─────▶ │ Google 試算表 │
 │  （AI 生成的網頁前端）  │ ◀───── │  （Web App / API）     │ ◀───── │  （資料庫）    │
 └──────────────────────┘        └───────────┬───────────┘        └──────────────┘
                                             │  ▲
                                 Gemini API  │  │  LINE Messaging API
                                             ▼  │
                                   ┌─────────────────────┐
                                   │  LINE 官方帳號機器人  │
                                   │（推播通知、AI 智慧回覆）│
                                   └─────────────────────┘
```

---

## 課程大綱（由淺至深）

| 單元 | 主題 | 實作成品 |
|:---:|------|---------|
| 00 | [課前準備](./units/00-setup/) | 帳號、工具與 AI 助手就緒 |
| 01 | [認識 Apps Script 與 AI 協作寫程式](./units/01-gas-and-ai-coding/) | 用 AI 寫出第一支自動化程式 |
| 02 | [Google 試算表自動化](./units/02-google-sheets/) | 成績／訂單資料自動整理與統計 |
| 03 | [Gmail、日曆與雲端硬碟](./units/03-gmail-calendar-drive/) | 自動寄送個人化通知信 |
| 04 | [觸發器與 Google 表單整合](./units/04-triggers-and-forms/) | 報名表單自動回覆與每日彙整 |
| 05 | [Web App 與 API 基礎](./units/05-web-app-and-api/) | 把試算表變成一個網路 API |
| 06 | [在 Apps Script 中使用 Gemini AI](./units/06-gemini-api/) | AI 自動摘要與分類意見回饋 |
| 07 | [用 Google AI Studio 打造前端介面](./units/07-ai-studio-frontend/) | AI 生成網頁介面串接試算表 |
| 08 | [LINE 官方帳號與 Messaging API](./units/08-line-messaging-api/) | LINE 查詢與推播機器人 |
| 09 | [LINE × Gemini 智慧客服機器人](./units/09-line-ai-chatbot/) | 會讀試算表資料的 AI 客服 |
| 10 | [綜合專案：活動報名與通知系統](./units/10-final-project/) | AI Studio 介面 + GAS + LINE 完整系統 |

### 學習路徑

- **基礎篇（00–02）**：認識環境、學會跟 AI 合作寫程式、操作試算表
- **自動化篇（03–04）**：寄信、日曆、雲端硬碟、觸發器、表單
- **連網篇（05–06）**：Web App、API、JSON，並讓程式擁有 AI 能力
- **介面與通訊篇（07–09）**：AI Studio 前端介面、LINE 機器人
- **整合篇（10）**：把所有元件組合成一套完整系統

---

## 共用資源

- [AI 提示詞撰寫指南](./resources/ai-prompt-guide.md)：如何向 AI 描述需求、要求修改、請它除錯
- [JavaScript 基本觀念速查](./resources/js-concepts.md)：看得懂 AI 程式碼所需的最少觀念
- [常見錯誤與除錯](./resources/troubleshooting.md)：權限、部署、LINE Webhook 等常見問題
- [名詞解釋](./resources/glossary.md)

## 每個單元的結構

```
units/XX-單元名稱/
├── README.md        # 學習目標、觀念說明、實作步驟、自我檢核
├── prompts/         # 本單元使用的 AI 提示詞
├── code/            # 參考程式碼（AI 產生後經整理、可直接執行）
└── exercises/       # 練習與挑戰題
```

## 授權

見 [LICENSE](./LICENSE)。
