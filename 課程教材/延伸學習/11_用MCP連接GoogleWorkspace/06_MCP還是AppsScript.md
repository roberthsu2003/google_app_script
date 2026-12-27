[課程總覽](../../../README.md) › [單元 11（延伸） 用模型情境協定（MCP）連接 Google Workspace](./README.md) › 06 MCP 還是 Apps Script？

# 06 模型情境協定（MCP）還是 Apps Script？

**本章導覽** ｜ [從對話到程式](#area-1) ｜ [把一次對話改為可重複測試的程式](#area-2) ｜ [把提醒信流程寫成程式](#area-3)

**本章檔案** ｜ [下載 unit11-06.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit11-06.zip)　這是提醒信流程的參考程式，做不出來再打開。

做完第 05 章，你會發現：用對話很快，但每次都要你在場，結果也要每次檢查。判斷原則：

![需要定時、給別人使用或每次規則相同時選 Apps Script，其他一次性工作可用 MCP 對話處理](../../共用資源/diagrams/mcp-or-gas.svg)

| 工作 | 適合 | 原因 |
|------|------|------|
| 每天早上寄出隔天活動的提醒 | Apps Script | 定時、重複，做法和單元 04 相同 |
| 「幫我找出上個月所有退款相關的信，整理成表格」 | MCP | 一次性、需要判斷 |
| 學員在 LINE 查詢自己的報名 | Apps Script | 給別人用 |
| 「比較這三場活動的報名狀況，寫一段給主管的摘要」 | MCP | 臨時、需要整理與撰寫 |

<a id="area-1"></a>

## 從對話到程式

這裡會用到兩份試算表，用途不同：

| 試算表 | 用途 |
|------|------|
| 單元11 程式練習 | 新建的空白試算表，只用來放 `unit11` 的程式 |
| 單元11 MCP 練習 | 第 03 章建立，提供活動與報名資料 |

這一章完成後，`unit11` 會長成下圖的樣子。現在不用自己建立這些檔案，下面的步驟會依序加入。

![unit11 完成後的資料夾：兩個請 AI 寫的程式與準備專案時產生的設定檔，活動與報名資料放在另一份試算表](../../共用資源/diagrams/unit11-folders.svg)

1. 建立空白試算表「單元11 程式練習」，從「擴充功能」開啟 Apps Script。在「專案設定」複製指令碼識別碼（Script ID）。
2. 用 AI 工具開啟 `gas-course`，貼上下列提示詞，把【貼上指令碼ID】換成剛才複製的值再送出。它會安裝上傳程式用的 clasp，並記住這個資料夾對應哪一個線上專案。

   ```text
   我要開始單元 11，請幫我準備專案資料夾 unit11，
   讓我能用 clasp 下載和上傳 Apps Script 程式。

   如果 unit11 已經有檔案，請先停下來告訴我，
   不要蓋掉。

   請在 gas-course 裡建立 unit11，放入兩個檔案：
   1. package.json：
      - 名稱 unit11，private 設為 true
      - devDependencies 只放 "@google/clasp": "3.4.1"
      - 加一個 "//" 欄位，用繁體中文說明 clasp 的用途
   2. .clasp.json，內容照這樣寫：
      {
        "scriptId": "【貼上指令碼ID】",
        "rootDir": "",
        "scriptExtensions": [".gs", ".js"]
      }

   接著在 unit11 裡執行 npm install，
   再用 npx clasp --version 確認裝好了。

   gas-course 最外層不要建立 package.json，
   也不要全域安裝。
   不要執行 clasp pull 或 clasp push，我會自己來。
   如果 Windows 的 PowerShell 擋下指令，
   請改用 cmd /c 執行。
   ```

3. 開啟終端機（Terminal）並切到 `gas-course`，下載線上的專案：

   ```sh
   cd unit11
   npx clasp pull
   ```

   ✅ `unit11` 裡有 `package.json`、`.clasp.json`、`appsscript.json` 和 `程式碼.gs`（英文介面是 `Code.gs`）。出現 `No credentials found.` 或 `invalid_grant` 時，執行 `npx clasp login --creds ../clasp-creds.json` 重新登入。

4. 依下方「動手做」請 AI 在 `unit11` 寫程式。檢查函式名稱都以 `11` 結尾，再自行於 `unit11` 執行 `npx clasp push`，在編輯器執行 `previewReminders11` 並核對記錄。

常見的工作方式：**先用 MCP 做一次 → 確認流程正確 → 請人工智慧（AI）把流程寫成 Apps Script**。先完成下方的「動手做」，再練習把任務 2 的提醒信流程改寫成程式。

<a id="area-2"></a>

## 動手做｜把一次對話改為可重複測試的程式

**先在對話中看懂程式**

**練習提示詞**　這段提示詞（Prompt）請 AI 工具寫出範例並說明篩選條件。只看回答，不用上傳。

```text
我想把「找出要提醒的人」寫成程式，
先從最簡單的開始，看懂它怎麼判斷。

請用 Google Apps Script 寫 previewReminders11()：
- 在函式裡放兩筆假的報名資料，
  一筆「已報名」、一筆「已取消」
- 算出真的會來的有幾個人，再印出來

請加上繁體中文註解，
並用簡單的話告訴我，程式是怎麼挑出那些人的。

在對話裡給我看就好，不要使用工具，
不要連接我的帳號，也不要改檔案。
```

**自己核對**　一筆已報名、一筆已取消，結果是 1。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 在程式裡找出判斷「已報名」的那一行。
3. 追問：「兩筆都改成已取消，會印出多少？」答案是 0。

**在 unit11 中實測**

1. 先預測結果。兩筆假資料中，一筆已報名、一筆已取消，有效報名數應該是 1。
2. 把下方提示詞貼到 AI 工具。改好後檢查差異，自行執行 `npx clasp push`，再到編輯器測試。

   ```text
   剛才的做法我看懂了，請幫我寫成真的程式。
   請在 unit11 新增檔案 01-preview-reminders.gs，
   裡面寫 previewReminders11()。

   - 在函式裡放兩筆假的報名資料，
     一筆「已報名」、一筆「已取消」
   - 只算「已報名」的，印成「有效報名數：數字」

   這只是練習，不要寄信，也不要建立觸發器。
   函式名稱都用 11 結尾，其他資料夾都不要動。
   寫好就好，我會自己上傳。
   請加上繁體中文註解。
   ```

3. 看懂重點：把篩選條件寫進函式，讓相同輸入得到可核對的結果。
4. 執行一次，再把兩筆都改成「已取消」，重新 `npx clasp push` 後執行第二次。
5. 核對結果：執行記錄從「有效報名數：1」變成「有效報名數：0」，練習試算表與信箱都沒有變動。

<details>
<summary>參考程式：previewReminders11</summary>

先刪除 AI 產生的同名函式，再貼到 `01-preview-reminders.gs`。

```javascript
function previewReminders11() {
  // 輸入：兩筆假資料
  const rows = [
    { 姓名: '測試甲', 狀態: '已報名' },
    { 姓名: '測試乙', 狀態: '已取消' },
  ];
  // 處理：只留下狀態是「已報名」的人
  const valid = rows.filter(r => r['狀態'] === '已報名');
  // 輸出：印在執行記錄
  console.log(`有效報名數：${valid.length}`);
  return valid.length;
}
```

</details>

**換你試試**　若規則改為只提醒明天的活動，要多檢查哪一欄？

答案：「活動」工作表的「日期」欄。先算出台北時間的明天，再把日期都轉成 `yyyy-MM-dd` 比對。「報名」沒有活動日期，要用「活動編號」找到對應的活動。

<a id="area-3"></a>

## 動手做｜把提醒信流程寫成程式

這次讀取「單元11 MCP 練習」，替明天的活動建立草稿。

1. 在練習試算表把 E001 的日期 `C2` 改成 `=TODAY()+1`，讓它變成明天的活動。
2. 開啟[提示詞 03](./prompts/03-mcp-to-gas.md)，用其中的第 2 段請 AI 寫出 `02-draft-reminders.gs`。做不出來時，對照本章檔案的 [`02-draft-reminders.gs`](./code/02-draft-reminders.gs)。
3. 開啟程式，找到 `savePracticeSpreadsheetId11`，把「在這裡貼上練習試算表網址」換成練習試算表的網址。
4. 在 `unit11` 執行 `npx clasp push`，重新整理編輯器。
5. 依下表由上往下執行。第一次會要求授權存取試算表與 Gmail，確認是自己的專案再同意。

   | 執行的函式 | 應看到的結果 |
   |------|------|
   | `savePracticeSpreadsheetId11` | 「已儲存，之後會讀取：單元11 MCP 練習」 |
   | `previewDrafts11` | 「預計建立 2 封草稿」，接著列出測試甲、測試乙 |
   | `draftReminders11` | 「已建立 2 封草稿，沒有寄出」 |
   | `setupTriggers11`，執行兩次 | 左側「觸發條件」只有一個 `draftReminders11` |
   | `removeTriggers11` | 「已移除 1 個觸發器」 |

6. 到 Gmail 核對：草稿匣多 2 封，收件人是測試甲與測試乙的信箱，寄件備份沒有新信。
7. 把測試乙改成「已取消」，再執行 `previewDrafts11`，應變成 1 封。
8. 測完刪除草稿，把測試乙改回「已報名」，`C2` 改回 `=TODAY()+7`。

> `draftReminders11` 每執行一次就會多建立一組草稿。想避免重複，可以在「報名」加上「已提醒」欄，處理過就略過。這是提示詞 03 第 3 段的練習。

| 看到的狀況 | 先檢查 |
|------|------|
| 「請先把 urlOrId 換成…」 | 網址是否貼在引號內，並已重新上傳 |
| 「預計建立 0 封草稿」 | `C2` 是否為明天，練習試算表「檔案 → 設定」的時區是否為台北 |
| `找不到「活動」工作表` | 貼的是不是「單元11 程式練習」的網址 |

---

[⬅️ 上一章](./05_用對話處理報名資料.md) ｜ [下一章 ➔](./07_課堂練習.md)
