# 提示詞 03：把對話流程寫成 Apps Script

> 先用 MCP 把一件事做一次、確認流程正確，再請 AI 寫成 Apps Script，讓它每天自動執行。
> 這份提示詞在一般 AI 對話中使用即可（不需要 MCP）。

## 1. 判斷該用 MCP 還是 Apps Script

```
我有一件工作：{描述工作，例如「每週一整理上週的報名人數寄給主管」}
請從以下面向分析，這件工作比較適合：
(A) 在 AI 助手中透過 Google Workspace MCP 用對話處理
(B) 寫成 Google Apps Script，用觸發器自動執行
面向：多久做一次、需不需要人的判斷、要不要給別人用、結果需不需要每次都一樣。
最後給我建議，並說明原因。
```

## 2. 把對話流程改寫成程式

```
我剛才用 AI 代理人完成了這個流程：
1. 從試算表「活動」工作表找出明天舉辦的活動
2. 從「報名」工作表找出這些活動的報名者（已取消的不算）
3. 為每位報名者建立 Gmail 草稿，內容包含姓名、活動名稱、日期、地點

請改寫成 Google Apps Script，放在一個新的獨立 Apps Script 專案：
- 試算表用 SpreadsheetApp.openById() 開啟，ID 存在指令碼屬性 PRACTICE_SPREADSHEET_ID（我的「單元11 MCP 練習」副本）
- 另外寫一個 savePracticeSpreadsheetId11(id) 函式，讓我設定這個指令碼屬性
- 用 getValues() 一次讀取整張表，不要一格一格讀
- 先只建立 Gmail 草稿（GmailApp.createDraft），不要直接寄出
- 函式名稱用 draftReminders11，避免和其他單元的函式重複
- 加上建立每天早上 8 點執行的觸發器函式 setupTriggers11，執行多次也只會有一個觸發器
- 加上繁體中文註解
```

## 3. 和單元 10 比較

```
這是我請你寫的 draftReminders11：
{貼上程式}

這是課程單元 10 的 remindTomorrow：
{貼上 units/10-final-project/code/11-notify.gs 中的 remindTomorrow}

請比較兩者的差異：
1. 處理了哪些我的版本沒有處理的情況？（例如 LINE 綁定、重複提醒）
2. 哪一個比較適合正式上線？為什麼？
3. 什麼情況下，我還是會想用 MCP 臨時處理，而不是跑這支程式？
```

> ⚠️ 改寫好的程式放在新的獨立 Apps Script 專案：到 [script.google.com](https://script.google.com) →「新專案」→「⚙️ 專案設定」複製指令碼 ID，
> 用 `npm run new -- unit11 "指令碼ID"` 建立資料夾，請 Antigravity 的 AI 寫在 `unit11`，確認後 `npx clasp push`。
> 不要加進單元 10 的 `event-system`，以免和 `remindTomorrow` 重複寄出提醒；也不要指向單元 10 的正式試算表。
