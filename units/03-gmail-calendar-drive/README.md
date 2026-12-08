# 單元 03：Gmail、日曆與雲端硬碟

> 完成後，你會用範例名單寄出一封個人化通知給自己。請用新的試算表練習。

## 第 1 節：準備與安全測試原則

1. 建立新試算表「單元03練習」→「擴充功能 → Apps Script」→「⚙️ 專案設定」複製指令碼 ID
2. 在 Antigravity 終端機（`gas-course`）執行 `npm run new -- unit03 "指令碼ID"`
3. 把教材 `units/03-gmail-calendar-drive/code/` 的 `.gs` 檔複製到 `unit03`，執行 `cd unit03` 與 `npx clasp push`（[步驟說明](../../resources/clasp-sync.md#每個單元開始時)）
4. 在 Apps Script 編輯器重新整理，執行 `createSampleData03`，產生「通知名單」與「活動」兩張工作表

### ⚠️ 寄信、建立活動、移動檔案都是「做了就收不回來」的動作

本單元的範例資料使用 **Gmail 加號別名**：

```
你的信箱：  me@gmail.com
範例資料：  me+test1@gmail.com、me+test2@gmail.com …
            ↑ Gmail 會忽略 + 後面的文字，信全部寄回你自己的信箱
```

**安全測試三原則**（之後每個單元都適用）：

1. **先寄給自己**：寫一個 `testSend()` 只寄給自己檢查內容
2. **用假資料**：測試名單用加號別名，不要用真實的客戶或學生名單
3. **限定範圍**：檔案操作限定在練習資料夾，日曆活動要能一鍵刪除

---

## 第 2 節：寄信的基本功

執行 [`code/01-mail-basics.gs`](./code/01-mail-basics.gs) 中的範例（全部只寄給你自己）：

| 函式 | 示範內容 |
|------|---------|
| `demoTextMail` | 最簡單的寫法：`MailApp.sendEmail(收件人, 主旨, 內容)` |
| `demoHtmlMail` | HTML 格式、寄件者名稱：`MailApp.sendEmail({ to, subject, htmlBody, name })` |
| `demoAttachment` | 附件：把試算表轉成 PDF 附上 |
| `demoQuota` | 查詢今天還能寄給幾位收件人 |
| `demoDraft` | 建立草稿，人工檢查後再寄 |
| `demoSearch` | 搜尋收件匣（和 Gmail 搜尋框的語法相同） |

### MailApp 還是 GmailApp？

| | MailApp | GmailApp |
|---|---|---|
| 寄信 | ✅ | ✅ |
| 讀信、搜尋、草稿、標籤 | ❌ | ✅ |
| 需要的權限 | 小（只能寄信） | 大（可以讀取所有信件） |
| 建議用途 | **寄通知** | 需要處理收件匣時 |

### 寄信配額

| 帳號類型 | 每日收件人上限（約） |
|---------|-----------------|
| 一般 Gmail 帳號 | 100 |
| Google Workspace 帳號 | 1,500 |

收件人、副本、密件副本**都會計入**。用 `MailApp.getRemainingDailyQuota()` 查詢剩餘額度。

---

## 第 3 節：範本與佔位符

「個人化郵件」的關鍵：寫一份範本，用 `{{欄位名稱}}` 標記要替換的地方。

```
範本：親愛的 {{姓名}} 您好，您本期應繳 {{金額}} 元，請於 {{截止日}} 前完成繳費。
              ↓ 用每一列的資料取代
王小明：親愛的 王小明 您好，您本期應繳 1200 元，請於 2026-12-12 前完成繳費。
陳小華：親愛的 陳小華 您好，您本期應繳 800 元，請於 2026-12-12 前完成繳費。
```

[`code/02-template.gs`](./code/02-template.gs) 的 `fillTemplate(範本, 資料)` 會：

- 把 `{{姓名}}` 換成 `資料['姓名']`
- 日期自動轉成 `yyyy-MM-dd`
- 找不到的欄位**保留原樣**，讓你一眼看出範本有錯字

執行 `demoTemplate` 看看效果。佔位符名稱和試算表標題一致，所以加一欄新資料，範本就能直接使用。

---

## 第 4 節：實作：自動寄送個人化繳費通知信

**目標：** 對名單中還沒通知的人，寄出個人化的 HTML 繳費通知，並記錄寄送狀態。

### 完成後的樣子

- 每個人收到一封內容不同的 HTML 信（姓名、金額、截止日）
- 「寄送狀態」欄出現「已寄送 2026-12-05 14:30」
- 再執行一次，**不會重複寄送**
- 某一封寄送失敗時，該列顯示「失敗：原因」，其他人照常寄出

### 步驟

1. 使用 [提示詞 01](./prompts/01-send-notifications.md)，分兩步請 AI 完成
2. 先執行 `testSend`，到 Gmail 檢查信件格式
3. 執行 `sendNotifications`，確認收到 5 封信、狀態欄都有寫入
4. 再執行一次 `sendNotifications`，執行記錄應顯示「待寄送 0 人」
5. 執行 `resetStatus` 可以重新練習

📄 參考答案：[`code/03-send-notifications.gs`](./code/03-send-notifications.gs)

### 讀懂參考答案中的四個防護

| 防護 | 程式位置 | 防止什麼 |
|------|---------|---------|
| 只寄狀態空白的人 | `filter(r => r.data['寄送狀態'] === '')` | 重複寄送 |
| 寄一封、寫一次狀態 | 迴圈內的 `setValue(status)` | 程式中途停止後重複寄送 |
| `try...catch` | 包住 `sendOne()` | 一封失敗導致全部停止 |
| 配額檢查 | `getRemainingDailyQuota()` | 寄到一半配額用完 |

> 💡 單元 02 說「批次寫入比較快」，這裡卻一封一封寫入。因為寄信收不回來，**「正確」比「快」更重要**。

---

## 第 5 節：Google 日曆

想改用自己的日曆或資料夾，可以用[日曆與雲端硬碟提示詞](./prompts/02-calendar-drive.md)調整範例。

執行 [`code/04-calendar.gs`](./code/04-calendar.gs)：

| 函式 | 示範內容 |
|------|---------|
| `createEventsFromSheet` | 把「活動」工作表的活動建立到日曆，並把**事件 ID** 寫回試算表 |
| `listUpcomingEvents` | 列出未來 14 天的活動 |
| `demoAllDayEvent` | 建立全天活動 |
| `deleteSheetEvents` | 依事件 ID 刪除建立過的活動（練習完記得清除） |

### 為什麼要記錄事件 ID？

事件 ID 是每個日曆活動的「身分證字號」。記在試算表中，就能：

- 判斷這一列**已經建立過**，避免重複建立
- 之後**修改或刪除**同一個活動

這和「寄送狀態」是同一個觀念：**把程式做過的事記錄下來**。

> 💡 程式中的 `const [title, start, end, location, description, eventId] = row;` 叫做「解構」，一次把陣列的每一格取出來放進變數。

---

## 第 6 節：Google 雲端硬碟

執行 [`code/05-drive.gs`](./code/05-drive.gs)（都在「單元03練習」資料夾中操作）：

| 函式 | 示範內容 |
|------|---------|
| `demoCreate` | 建立資料夾與文字檔 |
| `demoListFiles` | 列出資料夾中的檔案 |
| `demoOrganize` | 依建立年月建立子資料夾並移動檔案 |
| `demoSearchFiles` | 依檔名搜尋 |
| `demoShare` | 設定「知道連結的人可以檢視」 |

### 迭代器：hasNext() 與 next()

`getFiles()`、`getFoldersByName()` 回傳的不是陣列，而是「迭代器」，要一個一個取出：

```javascript
const files = folder.getFiles();
while (files.hasNext()) {      // 還有下一個嗎？
  const file = files.next();   // 取出下一個
  console.log(file.getName());
}
```

`getOrCreateFolder(名稱)` 是很常用的共用函式：資料夾存在就取得，不存在就建立。

---

## 第 7 節：延伸實作：文件範本產生 PDF

**目標：** 為每個人產生一份個人化的「繳費通知單」PDF，並附加在信中寄出。

![複製文件範本、取代佔位符、轉成 PDF，存到雲端硬碟並附加在信中，最後刪除暫存複本](../../resources/diagrams/pdf-template-flow.svg)

### 步驟

1. 執行 `createSampleTemplate`：自動建立一份範本文件，ID 存入**指令碼屬性** `TEMPLATE_ID`
   - 打開範本調整排版（加 Logo、改字型），但保留 `{{ }}` 佔位符
2. 執行 `generatePdfs`：雲端硬碟「單元03練習/繳費通知單」出現 5 個 PDF，試算表多了「PDF」欄
3. 執行 `testSendWithPdf`：收到附有 PDF 的通知信

📄 參考答案：[`code/06-pdf-from-template.gs`](./code/06-pdf-from-template.gs)，提示詞：[提示詞 03](./prompts/03-pdf-from-template.md)

### 指令碼屬性

`PropertiesService.getScriptProperties()` 用來存放設定值（例如範本 ID），可以在編輯器左側「⚙️ 專案設定 → 指令碼屬性」查看與修改。

> 單元 06 起，Gemini API 金鑰、LINE Token 等**機密資料**都會存在這裡，而不是寫在程式碼中。

---

## 課堂練習（三選一）

> 選一題做。在 Antigravity 的 AI 對話中貼上提示詞，並加一句「寫在 `unit03` 資料夾」；AI 改完，你確認後再 `npx clasp push`。`{ }` 換成你的內容，先用測試資料。

### 練習 A：應收帳款催款信

**情境：** 每個月要一封一封寫信提醒客戶付款，金額、訂單編號常常打錯。

**要做出：** 對「付款狀態＝未付款」的訂單，寄出個人化催款信，並把寄送結果寫回試算表。

```
我使用 Google Apps Script（綁定在試算表）。「訂單」工作表欄位：
訂單編號、日期、客戶名稱、聯絡人Email、商品、金額、付款狀態、催款狀態
請寫函式 sendPaymentReminders()：
1. 找出付款狀態是「未付款」、而且催款狀態還是空白的訂單
2. 寄出 HTML 格式的信：稱呼客戶名稱，列出訂單編號、日期、商品、金額（千分位）
3. 每寄出一封，就立刻在「催款狀態」寫入「已寄出 yyyy-MM-dd HH:mm」；失敗就寫「失敗：錯誤訊息」
4. 加上測試模式常數 TEST_MODE：為 true 時，所有信都寄給我自己（Session.getActiveUser().getEmail()），主旨前加【測試】
5. 寄送前檢查今日剩餘寄信額度，不足時停止並提醒
請加上繁體中文註解。
```

✅ **完成標準：** 測試模式下只有你自己收到信；金額格式正確；重複執行不會重寄已寄過的訂單。

### 練習 B：批次建立會議到日曆

**情境：** 一季的部門例會、專案會議要一個一個開日曆邀請，很花時間。

**要做出：** 依「會議」工作表批次建立日曆活動，並把活動 ID 寫回，避免重複建立。

```
我使用 Google Apps Script（綁定在試算表）。「會議」工作表欄位：
會議名稱、日期、開始時間、結束時間、地點、與會者Email（多個用逗號分隔）、說明、活動ID
請寫函式 createMeetings()：
1. 只處理「活動ID」是空白的列
2. 在我的預設日曆建立活動，加上地點、說明；與會者加為邀請對象
3. 建立成功後，把活動 ID 寫回「活動ID」欄
4. 加上 TEST_MODE：為 true 時不邀請任何人，只建立在我自己的日曆
5. 另外寫 deleteCreatedMeetings()：依活動 ID 刪除剛剛建立的測試活動，並清空 ID 欄
另外寫 createSampleMeetings() 建立 3 筆範例資料。
請加上繁體中文註解，說明為什麼要記錄活動 ID。
```

✅ **完成標準：** 日曆上出現正確日期與時間的活動；重複執行不會重複建立；能用刪除函式清掉測試活動。

### 練習 C：報價單批次產生 PDF

**情境：** 每份報價單都要複製範本、改客戶名稱和金額、再轉 PDF。

**要做出：** 用 Google 文件範本，為每筆報價產生 PDF 存到雲端硬碟資料夾，並把連結寫回試算表。

```
我使用 Google Apps Script（綁定在試算表）。
- 有一份 Google 文件範本，內容中有佔位符：{{客戶名稱}}、{{報價日期}}、{{品項}}、{{金額}}、{{有效期限}}
- 「報價」工作表欄位：客戶名稱、報價日期、品項、金額、PDF連結
請寫函式 generateQuotes()：
1. 範本文件 ID 和輸出資料夾 ID 從指令碼屬性讀取（TEMPLATE_DOC_ID、OUTPUT_FOLDER_ID）
2. 只處理「PDF連結」空白的列
3. 複製範本 → 取代佔位符（金額加千分位，有效期限 = 報價日期 + 30 天）→ 轉成 PDF 存到輸出資料夾 → 刪除暫存的文件副本
4. PDF 檔名：報價單_客戶名稱_yyyyMMdd.pdf
5. 把 PDF 網址寫回「PDF連結」欄
另外寫 setupQuoteProperties() 讓我輸入兩個 ID 並存入指令碼屬性。
請加上繁體中文註解。
```

✅ **完成標準：** 資料夾中出現正確檔名的 PDF，內容沒有殘留 `{{ }}`；雲端硬碟沒有多出暫存文件；重複執行不會重複產生。

---

## 常見問題

**Q：授權時出現很多權限，安全嗎？**
A：寄信、日曆、雲端硬碟都需要對應的權限。只授權你看得懂的程式。可以到 [Google 帳戶 → 安全性 → 第三方連線](https://myaccount.google.com/connections) 查看與移除授權。

**Q：`Exception: Service invoked too many times for one day: email.`**
A：今天的寄信配額用完了，請明天再試。

**Q：收不到信？**
A：檢查垃圾郵件匣，以及 Gmail「寄件備份」。加號別名的信會出現在收件匣，收件人顯示 `me+test1@...`。

**Q：PDF 裡還是 `{{姓名}}`？**
A：確認取代後有執行 `doc.saveAndClose()`，且範本中的佔位符和試算表標題完全一致（包含全形、半形）。

**Q：日曆活動時間差了 8 小時？**
A：檢查「專案設定 → 時區」是否為「(GMT+08:00) 台北」。

---

## 自我檢核

- [ ] 我能寄出 HTML 格式的個人化郵件
- [ ] 我能說明 MailApp 與 GmailApp 的差別，以及寄信配額
- [ ] 我知道如何用加號別名安全地測試
- [ ] 我能說明程式如何避免重複寄送
- [ ] 我能從試算表建立日曆活動，並用事件 ID 管理它
- [ ] 我能用 `hasNext()` / `next()` 取出雲端硬碟的檔案
- [ ] 我能說明「文件範本 → PDF」的流程
- [ ] 我完成了個人化通知信實作

> 課後練習：[練習題](./exercises/README.md)（答案在同一個資料夾）

全部打勾後，前往 [單元 04：觸發器與 Google 表單整合 →](../04-triggers-and-forms/)
