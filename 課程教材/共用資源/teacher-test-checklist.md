[課程總覽](../../README.md) › [共用資源](./README.md) › 教師測試清單

# 參考程式測試清單（老師用，全部單元）

> 用途：開課前把每個單元的參考程式實際跑一次，確認程式可以執行、結果和教材一致。
> 「Google Workspace MCP」只測四個服務的連線與查詢。

## 本機檢查

在教材根目錄依序執行以下指令。這些檢查不會部署或傳送訊息。

```sh
python3 scripts/check-course.py
node scripts/check-examples.mjs
node --test 課程教材/網站設計與部署/建立型錄網站/code/web/test/worker.test.js
node --test 課程教材/LINE機器人/LINE官方帳號與MessagingAPI/code/worker/test/worker.test.js
node --test 課程教材/綜合專案/設備報修系統/code/web/test/worker.test.js
```

第一項核對相對連結、章節順序與圖檔結構。第二項檢查指令碼語法、共用專案名稱、表單寫入、訂便當與報修規則，以及客服審核。後三項測試型錄網站、LINE 入口與報修網站的 Worker。通過後，仍須依下表核對實際授權、試算表與手機畫面。

## 測試前準備

| 項目 | 說明 |
|------|------|
| Google 帳號 | 用**個人 Gmail 測試帳號**從頭跑（模擬學生第一次使用，才測得到授權畫面） |
| Gemini API 金鑰 | 「Gemini 回饋分析」起需要（依「Gemini 回饋分析」的指南取得） |
| LINE 測試官方帳號 | 「LINE 訂便當」起需要，手機要能加好友 |
| 瀏覽器 | Chrome，建議另開一個設定檔，避免授權時選錯帳號 |
| 課堂使用的 AI 工具、Node.js | 「試算表自動化」起需要（clasp），工具要能修改本機檔案；「Google Workspace MCP」與「連接 Cloudflare MCP」使用 Antigravity App（外掛程式）或 OpenCode Desktop 2.x（遠端 MCP 與 OAuth 登入）。每種工具各測一次 |
| Google Cloud 專案 | 「Google Workspace MCP」（僅 OpenCode Desktop）需要，可沿用「Gemini 回饋分析」的專案 |

**符號說明：** 🆕 = 最近一次改版新增或修改過；🔍 = 畫面或規格可能改版，要對照官方文件確認教材；✉️ = 會寄信；📅 = 會建立日曆活動；📁 = 會在雲端硬碟建立檔案；📣 = 會用掉 LINE 推播額度。

**專案對照：**

| 單元 | Apps Script 專案 | 本機資料夾（`gas-course`） |
|------|-----------------|------------------------|
| Apps Script 入門 | 新試算表，複製貼上 | 設定完成後下載成 `unit01` |
| Google Workspace MCP | 練習帳號與四項查詢 | `gas-course` 最外層 |
| 試算表自動化、Gmail、日曆與雲端硬碟、觸發器與表單、Gemini 回饋分析 | 各自一份新試算表 | `unit02`、`unit03`、`unit04`、`unit06` |
| HtmlService 內部工具 | 「用品領用」，練習另用一份 | `unit05A`、`unit05A-practice` |
| 建立型錄網站 | 新試算表「商品型錄」 | `catalog/gas`、`catalog/web` |
| LINE 訂便當、LINE 智慧客服 | 新試算表「訂便當」 | `lunch/gas`、`lunch/worker` |
| Web App 與 API 基礎 | 新試算表「活動API」 | `event-system` |
| 設備報修系統 | 新試算表「設備報修」 | `repair/gas`、`repair/web` |

「試算表自動化」起依各單元章節的步驟建立專案：自己建立 Node.js 專案並安裝 clasp → 修改 `AGENTS.md` 的工作資料夾 → 用提示詞連到線上專案 → `npx clasp pull` → 用章節的提示詞請 AI 寫程式 → `npx clasp push`。只想快速測試參考程式時，改放入該章 zip 的完成檔。

> 每次開課前，至少用課堂的 AI 工具照「試算表自動化」、「Web App 與 API 基礎」、「LINE 訂便當」、「設備報修系統」的提示詞各做一次，確認產生的程式能得到章節寫的結果。

---

## 優先測試

下列項目無法在本機檢查，要用真實帳號與裝置確認。每次開課前先測，有問題先修正教材：

- [ ] 🔍 clasp 登入。依 clasp 教學〈建立用戶端並登入〉，用沒有專案的新帳號從建立專案做到登入，「目標對象」選「外部」並加入測試使用者，計入課堂安排
- [ ] 🔍 「Apps Script 入門」、「Gmail、日曆與雲端硬碟」的授權畫面文字與按鈕位置
- [ ] ✉️ 「Gmail、日曆與雲端硬碟」、「觸發器與表單」、「設備報修系統」的實際寄信，確認收件人都是測試信箱
- [ ] 🔍 「Gemini 回饋分析」的模型與免費額度，執行 `listGeminiModels`
- [ ] 🔍 「建立型錄網站」型錄發布到 Cloudflare、填入 Secrets，用手機送出一筆詢價
- [ ] 🔍 「設備報修系統」報修網站發布到 Cloudflare、填入 Secrets，用手機報修一筆
- [ ] 📣 LINE 機器人與設備報修 的手機收發，包含 Webhook 的 Verify、綁定與取消
- [ ] 「LINE 智慧客服」的 AI 回答，確認查無資料時沒有編造
- [ ] 🔍 核對「Google Workspace MCP」的 Antigravity App 外掛程式安裝與登入，以及 OpenCode Desktop 2.x 專案等級 `opencode.jsonc` 與 Google Cloud OAuth 連線
- [ ] 🔍 「連接 Cloudflare MCP」的授權畫面有 `Read only`，選擇後 `whoami` 與 `docs` 查詢成功

---

## clasp 課程資料夾（「Apps Script 入門」完成後）🆕🔍

Mac 和 Windows 各測一次（Windows 用「命令提示字元」）。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕 用未登入 GitHub 的瀏覽器下載 `unit02-01.zip` 和 `unit10-03.zip`，在 Windows 和 Mac 各解壓縮一次 | 按連結直接下載；解壓縮後得到同名資料夾；`unit10-03` 裡有 `src`、`public`、`migrations`、`test` |
| ☐ | 🆕🔍 依 clasp 教學〈認識 Node.js 專案〉做三個範例和弄壞練習 | 報價為 2070 元，`qr.png` 用手機掃得開。在 Windows 核對中文顯示，以及刪除 `node_modules` 後的錯誤訊息 |
| ☐ | 依 clasp 教學〈準備電腦與資料夾〉準備 `gas-course` | 「文件」裡有 `gas-course`，最外層的 `AGENTS.md` 寫著目前的工作資料夾和 5 條規則，檔名沒有多出 `.txt` 或 `.rtf` |
| ☐ | 🆕🔍 依 clasp 教學〈建立第一個專案並安裝 clasp〉，用課堂的每一種 AI 工具開啟 `gas-course`，在 `unit01` 執行 `npm init -y` 並安裝，再依提示詞整理 `package.json` | 內容和教材相同；`npm ls --depth=0` 只有 `@google/clasp@3.4.1`；最外層沒有 `package.json`；執行指令前會詢問。Windows 另外確認內建終端機能執行 `npx` |
| ☐ | 🔍 在課堂使用的 AI 工具設定「終端機指令需要確認」 | 記下各工具實際的設定名稱，上課時說明 |
| ☐ | 🔍 依 clasp 教學〈建立第一個專案並安裝 clasp〉的步驟 4，開新對話問人工智慧（AI）工作資料夾和會不會自己上傳 | 回答 `unit01`，而且不會自行 push |
| ☐ | 🆕🔍 把 `AGENTS.md` 的工作資料夾從 `unit01` 改成 `unit02`，開新對話請 AI 新增檔案 | 檔案放在 `unit02/gs`，沒有改到其他資料夾 |
| ☐ | 🆕 Windows 命令提示字元執行〈認識 Node.js 專案〉的四個步驟 | `node-practice-2` 有 `package.json`，最外層沒有 |
| ☐ | 🆕🔍 用提示詞連到線上專案後執行 `npx clasp pull`，再請 AI 新增一個程式並 push | 程式都在 `專案資料夾/gs`，外面沒有 `.gs`；線上看得到新程式 |
| ☐ | 在 `gas-course` 最外層執行 `npx clasp --version` | 詢問是否安裝另一個套件，輸入 `n` 取消；和教材的說明一致 |
| ☐ | 🆕🔍 依 clasp 教學〈建立用戶端並登入〉，用沒有專案的 Gmail 帳號建立專案、啟用兩個服務、填寫應用程式資訊、建立 Desktop app 用戶端，再於 `unit01` 執行 `npx clasp login --creds ../clasp-creds.json` | `npx clasp show-authorized-user` 顯示測試信箱，沒有 `google-provided`；能 pull 與 push。記下畫面文字與教材不同之處 |
| ☐ | 🔍 超過 7 天後執行 `npx clasp pull`，再重新登入 | 記下過期時的錯誤訊息；執行 `npx clasp login --creds ../clasp-creds.json` 後恢復正常；其他專案也能使用 |
| ☐ | 在 `unit01` 建立 `.clasp.json` 並執行 `npx clasp pull` | `unit01/gs` 裡有 `appsscript.json`、`程式碼.gs`，**沒有** `.js`；`package.json` 和 `.clasp.json` 在外面 |
| ☐ | 指令碼 ID 故意填錯，再執行 `npx clasp pull` | 顯示 `Invalid script ID` |
| ☐ | 資料夾已經有檔案時，再貼一次準備資料夾的提示詞 | AI 停下來說明，不會覆蓋 |
| ☐ | clasp 教學〈第一次下載與上傳〉：AI 新增 `sayHello.gs`，自己 `npx clasp push` | AI 只新增這個檔案，沒有自己 push；線上看得到 `sayHello.gs` |
| ☐ | 🆕🔍 clasp 教學〈第一次下載與上傳〉：三個 `pull`、`push` 實驗 | 依序是電腦的修改被蓋掉、線上的修改被蓋掉、下次上傳時 `sayHello.gs` 才消失；復原後檔案都在 |
| ☐ | 在線上編輯器改一行 → 本機 `npx clasp pull` | 改動下載成 `.gs`，沒有多出 `.js` |
| ☐ | 🆕🔍 各實作單元 各章「把規則加進 AGENTS.md」的提示詞 | 只在最後新增規則，沒有改到其他內容；開新對話提問，回答符合教材 |
| ☐ | 「試算表自動化」：依〈準備範例資料〉建立 `unit02`，用章節的提示詞請 AI 寫程式並 push | 線上看得到 AI 新增的檔案，加上原本的「程式碼」；沒有 `package.json` |
| ☐ | 「Web App 與 API 基礎」：建立 `event-system`，push 〈準備資料與資料層〉至〈doGet、doPost 與路由〉的程式 | 線上沒有 `api-tester.html` |
| ☐ | 「LINE 智慧客服」：`lunch/gas` 先 pull，再依〈準備專案〉請 AI 新增檔案並 push | 線上沒有重複的檔案；「LINE 訂便當」的檔案都還在 |

---

## 課前準備

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 依步驟 1、2 建立「程式入門練習」並開啟編輯器 | 看到「程式碼.gs」 |
| ☐ | 用步驟 3 的提示詞產生採購資料，貼到「文具採購」 | 三筆資料分到不同欄位，第一筆是鉛筆、3、12，小計 36 |

## 認識 Apps Script 與 AI 協作寫程式

新試算表「程式入門練習」，把 `code/` 的 9 個檔案加入專案。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕🔍 用上課的帳號，依〈用 Workspace AI 整理報表〉做完前四段（用備用的 6 筆資料） | AI 能直接修改試算表；總金額 226,700、未付款 52,200；改成「已付款」後紅色消失；下拉式選單擋下其他文字；樞紐分析表總計相同 |
| ☐ | 🆕🔍 在同一張表插入 AI 產生的圖表，再修改訂單 | 圖表放在新工作表，修改訂單後不會更新 |
| ☐ | 🆕🔍 選做「主管月報」 | 確認上課的帳號和繁體中文介面能不能使用；不能用就略過 |
| ☐ | 🆕 `countOrders`（先照課文建立「訂單」20 筆） | 第一次要授權；執行記錄印出「訂單總筆數：20」和未付款筆數，筆數和「付款狀態」欄相同；試算表沒有改變。改用課文備用的 6 筆資料時，是 6 筆、未付款 2 筆 |
| ☐ | 🆕 `writeCheckTime` | 不再要求授權；「工作表1」A1 是「訂單檢查完成」、A2 是目前時間 |
| ☐ | `02-concepts-tour.gs` 每個 `demo…` 與 `demoAll` | 只印執行記錄、不改試算表；內容和 [看懂程式的 8 個觀念](../AppsScript入門/認識AppsScript與AI協作/看懂程式的8個觀念.md)的說明一致 |
| ☐ | 🆕 `createQuoteTable`（在空白工作表） | 6 列 × 6 欄報價表；標題列與第一欄淺藍底；金額有千分位；碳粉匣 20 個 = **39,600**、A4 影印紙 50 個 = **27,625** |
| ☐ | 🆕 修改 `QUANTITIES` 加 `100`、`DISCOUNTS` 加 `0.8` 後再執行 | 多出「100 個」一欄，不需要改其他程式（練習 C2 的答案） |
| ☐ | `createTodayTodo` 執行兩次 | 第一次新增今天日期的工作表（09:00～17:00、勾選框）；第二次不會重複建立、不會出錯 |
| ☐ | `bug1`～`bug5` | **每個都要「錯」**，錯誤現象和 `exercises/answers.md` 的說明一致 |
| ☐ | `drawLots`（A1「名單」、A2 以下幾個姓名） | D1 出現隨機一人 |
| ☐ | 🆕 `createMeetingNote` 執行兩次 | 只有一張「會議記錄_今天日期」；待辦事項 5 列，狀態可下拉選擇 |
| ☐ | 🆕 `createWeeklyReport` 執行兩次 | 只有一張「第N週週報」；日期是本週一到週五，標題列凍結 |
| ☐ | 🆕 `createSheetsFromList` 執行兩次 | 第一次「新增 3 張、跳過 0 張」；第二次「新增 0 張、跳過 3 張」 |

## Google 試算表自動化 🆕

新試算表「業績統計練習」，把 `code/` 的 9 個檔案加入專案。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | `createSampleData` | 出現「業績」（12 位業務，10～12 月）與「訂單」（15 筆）兩張工作表 |
| ☐ | `demoGetSheet` | 列出工作表；「業績」有 13 列、5 欄 |
| ☐ | `demoGetRange` | 依序印出 `B2`、`B2:E4`、`B2`、`B2:E4`、`A1:E13` |
| ☐ | `demoRead` | `林志明`；標題 `員編,姓名,10月,11月,12月`；第一位 `1,林志明,85,92,78`；王美玲 12 月 `91` |
| ☐ | `demoWrite` → `demoFormat` | 「練習區」出現品項價格表（A4 影印紙、碳粉匣、白板筆），價格有 `$` 與千分位 |
| ☐ | `demoRecords` | 印出 `{ 員編: 1, 姓名: '林志明', '10月': 85, ... }` |
| ☐ | `demoFilter` | 王美玲 91 萬、蔡雅婷 96 萬 |
| ☐ | `demoSort` | 王美玲 95、蔡雅婷 91、吳怡君 88 |
| ☐ | `demoReduce` | 11 月平均業績 `73.2` 萬 |
| ☐ | `slowWrite`、`fastWrite` | 兩者都寫入 200 列；批次寫入明顯較快 |
| ☐ | 重新整理試算表 | 出現「自動化工具」選單 |
| ☐ | `generateReport` | 見下表 |
| ☐ | I2 輸入 `=RATING(G2)` | `B`；`=RATING(G2:G13)` 整欄填滿 |
| ☐ | 任一格輸入 `=WITH_TAX(100)` | `105` |
| ☐ | `clearReport` | F～H 欄、底色、「統計」「需關懷名單」都被清除 |
| ☐ | 🆕 `createSalesOrders` → `salesReport` | 「業績統計」：王美玲 27,300、陳美華 24,700、林志明 22,800、張家傑 12,300 |
| ☐ | 🆕 `createMessyContacts` → `cleanContacts` | 原始 12 筆、整理後 10 筆、移除重複 2 筆；電話開頭的 0 沒有消失 |
| ☐ | 🆕🔍 `createHolidaySheet`，在「工期」C2 輸入 `=工作天數(A2, B2, '假日'!A2:A20)` | 中文函式名稱可以使用，結果是 8；在「假日」加一個工期內的平日，自動變成 7 |

`generateReport` 的預期結果（和 [業績自動整理與統計](../辦公自動化/Google試算表自動化/業績自動整理與統計.md)一致）：

| 項目 | 正確答案 |
|------|---------|
| 林志明 | 季合計 255、月平均 85、B |
| 王美玲 | 季合計 274、月平均 91.3、A |
| 10 月 | 平均 72.3、最高 95、最低 45、達標 9 人 |
| 評等人數 | A 2、B 3、C 2、D 1、F 4 |
| 需關懷名單 | 鄭家豪 52 → 張家傑 52.3 → 劉建宏 55 → 黃志豪 57.7 |
| 底色 | 上面 4 人整列淡紅色 |

練習題答案（加入 `exercises/answers-order-report.gs`）：

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | `calcAmount` | H 欄金額：A001 = 450、A002 = 600，全部合計 9670 |
| ☐ | `listUnpaid` | 6 筆，合計 2345 |
| ☐ | `productSummary` | 筆記本 3465 → 原子筆 2880 → 資料夾 1950 → 便利貼 1375 |
| ☐ | `top3Orders` | A014 1350、A007 1200、A011 1200 |
| ☐ | `=DISCOUNT(H7)`（A006） | 1013 |
| ☐ | `customerSummary` | 最大客戶：李小姐 2700 |
| ☐ | 練習 B3：`months` 加 `'1月'`（先在 F 欄加「1月」資料） | 結果自動右移一欄，不需改其他地方 |

## Gmail、日曆與雲端硬碟 ✉️📅📁

新試算表「郵件日曆練習」，把 `code/` 的 10 個檔案加入專案。07～09 是課堂練習的參考程式。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | `createSampleData03` | 「通知名單」5 人（Email 是自己的 `+test1`～`+test5` 別名、截止日 7 天後）；「活動」3 筆下週活動 |
| ☐ | `demoTextMail`、`demoHtmlMail` ✉️ | 自己收到純文字與超文字標記語言（HTML）信 |
| ☐ | `demoAttachment` ✉️ | 收到附可攜式文件格式（PDF）的信 |
| ☐ | `demoQuota` | 印出今日剩餘寄信額度 |
| ☐ | `demoDraft` | Gmail 草稿匣多一封，**沒有寄出** |
| ☐ | `demoSearch` | 印出最近 5 封信的主旨 |
| ☐ | `demoTemplate` | 印出「親愛的 王小明 您好…」，不寄信 |
| ☐ | `testSend` ✉️ | 只收到第一位的信，格式正確 |
| ☐ | `sendNotifications` ✉️ | 收到 5 封；「寄送狀態」都有時間 |
| ☐ | 再執行 `sendNotifications` | 執行記錄「待寄送 0 人」 |
| ☐ | `resetStatus` | 寄送狀態清空 |
| ☐ | `createEventsFromSheet` 執行兩次 📅 | 日曆出現 3 個活動；第二次不會重複建立 |
| ☐ | `listUpcomingEvents` | 印出未來 14 天的活動 |
| ☐ | `demoAllDayEvent` 📅 | 日曆出現全天活動 |
| ☐ | `deleteSheetEvents` | 上面建立的活動被刪除（全天活動需手動刪） |
| ☐ | `demoCreate` → `demoListFiles` → `demoOrganize` → 🆕 `demoSearchFiles` 📁 | 都只在雲端硬碟「郵件日曆練習」資料夾中操作 |
| ☐ | `demoShare` | 檔案變成「知道連結的人可檢視」（測完改回） |
| ☐ | `createSampleTemplate` 📁 | 建立範本文件；指令碼屬性出現 `TEMPLATE_ID` |
| ☐ | `generatePdfs` 📁 | 「郵件日曆練習/繳費通知單」5 個 PDF，內容沒有殘留 `{{ }}`；試算表多「PDF」欄 |
| ☐ | `testSendWithPdf` ✉️ | 收到附 PDF 的通知信 |
| ☐ | 🆕 練習 A：`createSampleOrders03` → `sendPaymentReminders` 執行兩次 ✉️ | 只有自己收到 3 封【測試】信，金額有千分位；第二次「待寄送 0 筆」 |
| ☐ | 🆕 練習 B：`createSampleMeetings` → `createMeetings` 執行兩次 → `deleteCreatedMeetings` 📅 | 下週一、三、五各一場，時間正確且沒有邀請對象；第二次 0 場；最後全部刪除 |
| ☐ | 🆕 練習 C：`setupQuotes` → `generateQuotes` 執行兩次 📁 | 「郵件日曆練習/報價單」3 個 PDF，沒有「暫存_」文件；第二次 0 份 |

## 觸發器與 Google 表單 ✉️

新試算表「表單報名系統」，把 `code/` 的 10 個檔案加入專案。07～09 是課堂練習的參考程式。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 重新整理試算表 | 出現「報名系統」選單 |
| ☐ | 🆕 ① 建立報名表單 | 建立表單並連結試算表，工作表改名「報名資料」；右下角訊息與執行記錄都有填寫網址 |
| ☐ | `createTodoSheet`，勾選或編輯儲存格 | `onEdit` 自動作用（依 [簡單觸發器與事件物件](../辦公自動化/觸發器與Google表單/簡單觸發器與事件物件.md)） |
| ☐ | ② 安裝觸發器 | 「觸發條件」頁面只有 `handleFormSubmit`、`dailySummary` 兩個 |
| ☐ | 再按一次 ② | 觸發器仍然只有兩個（不重複安裝） |
| ☐ | 手動填一次上午場 ✉️ | 收到確認信；該列出現報名編號、狀態、通知時間 |
| ☐ | `submitTestResponses` 一次，待四列寫入，核對收件人後執行 `processPending` ✉️ | 共五筆，見下表 |
| ☐ | 立即寄送每日彙整 ✉️ | 收到彙整信 |
| ☐ | 🆕 `listTriggers` | 列出目前觸發器 |
| ☐ | 🆕 練習 A：`setupLeaveForm` → `testLeaveSubmit` → `setupLeaveTrigger` → 真的填一次 ✉️ | 測試收到 4 封，兩列「待審核」；填表再收到 2 封；「報名資料」沒有新增資料 |
| ☐ | 🆕 練習 B：`createSampleTodos` → `weeklyTodoReminder` → `setupTodoTrigger` ✉️ | 收到測試甲 2 項、測試乙 1 項；測試丙沒有信；觸發器是每週一 |
| ☐ | 🆕 練習 C：`setupBookingForm` → `testBooking` → `setupBookingTrigger` → 真的填兩次相同時段 ✉️ | 測試結果依序為成功、衝突、成功、成功；填表第一筆成功、第二筆衝突 |
| ☐ | 移除所有觸發器 | 觸發條件清空 |

一筆手動提交加四筆程式回應補處理的預期結果（每場名額 3、候補上限 2，全部報上午場）：

| 報名順序 | 報名編號 | 狀態 |
|:---:|:---:|:---:|
| 1～3 | A0001～A0003 | 正取 |
| 4、5 | A0004、A0005 | 候補第 1、2 位 → 上午場從表單選項消失 |

> 請從全新的測試表開始。兩個場次都額滿（共 10 人）後，表單顯示「所有場次皆已額滿」。

練習題答案（`exercises/answers-unit04.gs`）：

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕 `setupReminderTrigger` | 觸發條件出現一個「明天早上 9 點」執行一次的 `sendEventReminders`（不能是過去的時間） |
| ☐ | `setupWeeklyTrigger`、`weeklyReport` | 每週觸發器建立；手動執行收到週報 |
| ☐ | `cancelById`、`addMealQuestion`、`countMeals` | 依 `exercises/answers.md` 的說明 |

## 網頁應用程式（Web App）與應用程式介面（API） 🆕

新試算表「活動API」，把 `code/` 的 6 個 `.gs` 檔案加入專案。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | `01-json-basics.gs` 四個範例 | `demoDate` 看到世界協調時間（UTC）時間差 8 小時的現象；`demoParseError` 有錯誤被接住 |
| ☐ | 🆕 `setup05` | 「活動」6 筆；**E001 日期 = 今天 + 7 天**，E002～E006 依序為 +14、+21、+35、+49、+63 天；日期欄格式 `yyyy-mm-dd` |
| ☐ | 查看指令碼屬性 | 有 `API_KEY`、`COURSE_SPREADSHEET_ID` |
| ☐ | 再執行一次 `setup05` | 日期重新依當天推算；`API_KEY` 不變 |
| ☐ | `testService` | `6 筆活動`；線上活動 `AI 提示詞實戰`、`網頁介面設計`；印出 E003 |
| ☐ | `testDoGet` | 線上活動 2 筆；E999 回傳 `找不到活動：E999` |
| ☐ | `testDoPost` | 回傳「日期」必填的錯誤；活動仍是 6 筆 |
| ☐ | 部署為 Web App（存取權：所有人） | 取得 `/exec` 網址 |
| ☐ | 無痕視窗開 `/exec?action=list` | `"ok": true`，6 筆 E001～E006 |
| ☐ | `testApiGet` | 透過網址讀取成功 |
| ☐ | `testApiWrite` | 新增 → 修改 → 刪除成功；錯誤金鑰被拒絕；最後仍是 6 筆 |
| ☐ | `api-tester.html`（瀏覽器直接開啟） | 貼上網址後讀取請求（GET）、提交請求（POST）都正常 |
| ☐ | `updateRateSheet` | 「匯率」工作表寫入幣別匯率 |
| ☐ | 🆕 〈準備資料與資料層〉弄壞練習，各執行 `testService` | 找不到「活動」工作表；E003 剩餘名額是 `NaN`；5 筆活動 |
| ☐ | 🆕🔍 〈部署為網頁應用程式（Web App）〉弄壞練習，用無痕視窗測試 | 改資料不用部署；`/dev` 和「只有我自己」都要求登入；復原後是 6 筆 |
| ☐ | 🆕 〈安全觀念〉：`checkApiKey` 加上 `//` 後執行 `testDoPost`，金鑰為 `wrong` | 錯誤從「API 金鑰錯誤」變成「日期」必填；測完復原，沒有部署 |
| ☐ | 🆕 〈安全觀念〉：E001 下方插入空白列，把 E004 名額改成 31 | 只有 E004 改變；測完刪除空白列並改回 30 |
| ☐ | 🆕 〈UrlFetchApp：主動呼叫其他應用程式介面（API）〉三項弄壞練習 | 依序是使用快取資料、404、200 但 `result` 是 `error` |
| ☐ | 🆕 課堂練習 A（新專案 `unit05-practice`）：`createSampleDirectory` → `testSearch` | 搜尋「業務」3 筆；回應沒有「私人手機」；部署後瀏覽器可查詢 |
| ☐ | 🆕 課堂練習 B：`createSampleStock` → `testGet` → `testShip` | P002 有 `low`；P001 只在第 3 次測試時從 20 變 15；出貨紀錄 1 列 |
| ☐ | 🆕 課堂練習 C：`createSampleStaff` → `testPunch` → `testToday` | 打卡紀錄 3 列；重複打卡不新增；回應沒有打卡碼 |
| ☐ | 練習答案 `answers-unit05.gs` | 依檔頭說明修改 ROUTES、重新部署後，`getStats` 等 action 可呼叫 |

## HtmlService 內部小工具 🆕

新試算表「用品領用」，專案資料夾 `unit05A`。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | `setup05A` 執行兩次 | 第一次建立 5 項用品；第二次停止，資料不變 |
| ☐ | `testSupplies05A` | 5 項用品，4 筆「已擋下」；庫存不變 |
| ☐ | 🔍 測試部署作業的 `/dev` 網址 | 依〈做出第一個網頁〉至〈送出表單並寫入試算表〉看到三個階段的網頁；上傳後重新整理就會更新 |
| ☐ | 領用原子筆 3 支，連按兩次送出 | 庫存 17，紀錄只多一筆 |
| ☐ | 資料夾領 2 個、領用人填 `=1+1` | 都顯示原因，不寫入 |
| ☐ | 🔍 部署成「只有我自己」，用無痕視窗開啟 | 要求登入；其他帳號沒有權限 |
| ☐ | 🔍 部署畫面的「誰可以存取」選項 | 個人 Gmail 與 Workspace 帳號各看一次，記下與教材不同的文字 |
| ☐ | 練習 A、B、C 的參考程式（`unit05A-practice`） | 依各題核對表通過；日期與時間維持文字格式 |
| ☐ | 練習答案 C2、C3 | 歸還後庫存增加；試算表選單能用對話框開啟網頁 |

## Gemini API

新試算表「課程回饋分析」，把 `code/` 的 9 個檔案加入專案。06～08 是課堂練習的參考程式。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 選單 ① 設定 Gemini 金鑰 | 指令碼屬性出現 `GEMINI_API_KEY`；程式碼中沒有金鑰 |
| ☐ | 🆕 測試 Gemini 連線 | 對話框出現「Gemini 回答：」與 AI 的打招呼 |
| ☐ | 在編輯器執行 `listGeminiModels` | 列出模型；預設 `gemini-flash-latest` 可用 |
| ☐ | `02-prompt-basics.gs` 六個範例 | 都有回應；`demoExtract` 回傳物件，「人數」是數字 |
| ☐ | ② 建立範例回饋資料 | 「回饋」10 筆 |
| ☐ | 分析回饋（逐筆） | 每筆寫入摘要、分類（只有讚美／建議／抱怨／問題）、情緒分數 1～5、需要回覆；結果和 [實作：人工智慧（AI）自動分析課程回饋](../API與AI/在AppsScript使用Gemini/AI自動分析課程回饋.md)的「合理結果」相近 |
| ☐ | 再執行一次分析 | 已分析的跳過 |
| ☐ | 產生整體分析報告 | 出現「AI 報告」工作表 |
| ☐ | 儲存格 `=AI("翻譯成英文", C2)` | 出現翻譯 |
| ☐ | 為需要回覆的回饋建立 Gmail 草稿 | 草稿匣出現草稿，**沒有寄出** |
| ☐ | 清除分析結果 | 分析欄位清空 |
| ☐ | 🆕 練習 A：`createSampleComplaints` → `classifyComplaints` 執行兩次 | 8 筆都有類別與部門；冒煙、重複扣款是紅色；第二次 0 筆 |
| ☐ | 🆕 練習 B：`createSampleNote` → `summarizeMeeting` | 紀念品詢價的負責人是「未指定」；場地沒有列為決議 |
| ☐ | 🆕 練習 C：`setupInquiryLab` → 手動加標籤 → `draftInquiryReplies` ✉️ | 收到 2 封測試信；建立 2 封草稿，**沒有寄出**；標籤改為「AI已草擬」 |
| ☐ | 🆕 〈取得應用程式介面（API）金鑰〉：屬性改名、金鑰多一個 `x`，各測試一次 | 依序是「尚未設定 GEMINI_API_KEY」與金鑰無效類型的中文提示 |
| ☐ | 🆕🔍 〈Gemini 共用模組〉：`memory06`，以及 `GEMINI_MODEL` 打錯 | 第 2 次不知道名字、第 3 次答得出小明；顯示「找不到模型」 |
| ☐ | 🆕🔍 〈提示詞技巧〉拿掉提示詞的弄壞練習 | 記下實際回答，上課當範例 |
| ☐ | 🆕 〈結構化輸出〉：`demoExtract` 的人數改成 `string` | 最後一行印出 21 |
| ☐ | 🆕 〈實作：人工智慧（AI）自動分析課程回饋〉四項弄壞練習 | 依序分析 1 筆、1 筆、0 筆，最後停止並說找不到欄位 |
| ☐ | 🆕🔍 〈延伸：人工智慧（AI）撰寫回覆草稿〉：`compareReply06` | 印出兩封回信，草稿匣沒有新草稿；記下沒有規則時的承諾 |

## 商品型錄（新專案 `catalog`）

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕 開啟 `unit07-01.zip` 的 `index.html` | 6 張卡片；「電腦周邊」2 張；只顯示有庫存 5 張 |
| ☐ | 🆕🔍 〈用 Wrangler 部署網頁〉自己輸入指令安裝 Wrangler，再用提示詞整理，不使用 zip | `npm ls --depth=0` 只列出 `wrangler@4.176.0`；`package.json` 每一項都有 `"//"` 開頭的註解，說明為什麼這樣設定 |
| ☐ | 🆕🔍 〈用 Wrangler 部署網頁〉不用 AI，寫出 `hello` 並部署，再刪除 | `main` 改錯時顯示 `was not found`；`hello-worker` 和 `catalog-web` 是兩個網址；刪除後型錄仍正常 |
| ☐ | 🆕🔍 〈用 Wrangler 部署網頁〉只部署靜態網頁 | 手機能開啟，`/wrangler.jsonc` 看不到設定檔 |
| ☐ | 🆕🔍 `gas-course` 最外層沒有 `package.json` 時，〈用 clasp 建立商品 API〉在 `catalog/gas` 自己安裝 clasp，再用提示詞整理 | `npm ls --depth=0` 只列出 `@google/clasp@3.4.1`；最外層仍沒有 `package.json` |
| ☐ | 🆕🔍 建立 `.clasp.json`，執行 `npx clasp pull`，請 AI 寫程式後 `npx clasp push` | 下載的程式是 `.gs`；檔案上傳到新專案 |
| ☐ | 🆕 `setup07` 執行兩次 | 第一次建立 6 筆；第二次停止，不覆蓋 |
| ☐ | 🆕 無痕視窗開 `/exec?action=list` | 6 筆商品，沒有「成本」 |
| ☐ | 🆕 改試算表的價格，重新整理本機網站 | 價格更新 |
| ☐ | 🆕🔍 〈用 Worker 連接試算表〉部署 Worker，再設定線上的 `GAS_URL` | 設定前顯示「讀取失敗」；設定後手機有 6 張卡片，改價後重新整理就更新 |
| ☐ | 🆕 〈用 Worker 連接試算表〉弄壞 `main` 與 `GAS_URL` 的名稱 | 前者沒有啟動；後者首頁正常、商品讀取失敗；改回後恢復 |
| ☐ | 🆕 〈用 D1 儲存詢價單〉把 `binding` 改成 `DB2` | 商品正常，詢價失敗；改回後先前的詢價單還在 |
| ☐ | 🆕 送出詢價，改價後再送出一次 | D1 有兩筆，各自是當時的單價 |
| ☐ | 🆕 `/admin` 輸入錯誤和正確的密碼 | 403；列出詢價單 |
| ☐ | 🆕🔍 〈部署完整網站〉部署並設定 `ADMIN_PASSWORD` | 商品仍正常，手機送出詢價，`--remote` 查得到 |
| ☐ | 🆕 課堂練習 C 依提示詞完成 | 回應沒有保管人，商品和詢價仍正常 |

---

## 用 Skill 設計型錄網站

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🔍 把 `unit07A-03.zip` 的 `catalog-web-design` 放進 `gas-course/.agents/skills/`，開新對話輸入 `/` | 清單出現 `catalog-web-design` |
| ☐ | 依[安裝網頁設計 Skill](../網站設計與部署/用Skill設計型錄網站/安裝網頁設計Skill.md)詢問修改範圍 | 回答包含只改 `public`、不讀 `.dev.vars`、不部署 |
| ☐ | 依[套用設計並核對功能](../網站設計與部署/用Skill設計型錄網站/套用設計並核對功能.md)套用設計 | 只改 `public/index.html`，七項核對全部通過 |
| ☐ | 以[參考成品](../網站設計與部署/用Skill設計型錄網站/examples/index.html)取代首頁再測一次 | 搜尋、庫存篩選與詢價正常 |
| ☐ | 部署後開啟 `/DESIGN.md` | 顯示「找不到路徑」，看不到設計規範 |
| ☐ | 🆕 練習 B：參考看板 `/board`，用教室投影機 | 六項在同一畫面；後排看得清楚；缺貨有文字 |
| ☐ | 🆕🔍 練習 C：安裝 `company-notice`，故意不給日期 | AI 先詢問日期，沒有建立檔案 |
| ☐ | 🆕 〈延伸到詢價單頁與列印型錄〉：查詢頁換外觀後，用錯誤和正確的密碼各查一次 | 403；列出詢價單 |
| ☐ | 🆕 〈延伸到詢價單頁與列印型錄〉：首頁另存為 PDF | 沒有搜尋框和按鈕，缺貨有文字，卡片沒有跨頁 |

---

## LINE 訂便當機器人📣

依[準備專案並模擬訂餐](../LINE機器人/LINE官方帳號與MessagingAPI/準備專案並模擬訂餐.md)用新的試算表建立 `lunch/gas`。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕🔍 用提示詞建立 `lunch/gas`，請 AI 寫〈準備專案並模擬訂餐〉的程式並 push | 試算表出現「訂便當」選單 |
| ☐ | 🆕 ① 建立範例資料，再執行一次 | 菜單 6 種、訂單 3 筆、截止時間 23:59；第二次顯示沒有覆蓋 |
| ☐ | 🆕 模擬「菜單」與「訂 A 2」 | 5 種便當；L001 雞腿便當 × 2，共 220 元 |
| ☐ | 🆕 產生今日統計 | A 5 份 550、B 2 份 200、合計 7 份 750 |
| ☐ | 🆕 截止時間改成已過去的時間再模擬訂餐 | 顯示已截止，訂單沒有改變；試算表沒有把時間轉成日期格式 |
| ☐ | 🆕 〈回覆與推播〉加入三列假帳號 → 預覽提醒名單 | 只有測試丁 |
| ☐ | 🆕🔍 用提示詞在 `lunch/worker` 安裝 Wrangler，請 AI 寫 Worker 和測試，執行 `npm test`、`npm run deploy` | `npm ls --depth=0` 只有 `wrangler@4.176.0`；pass 3；網址顯示「LINE 入口運作中」 |
| ☐ | 🆕🔍 無痕視窗開啟 `/exec` | 「訂便當機器人運作中」 |
| ☐ | 🆕🔍 〈用 Wrangler 部署 LINE 入口〉自己輸入最小的入口，執行 `npx wrangler dev` | 顯示「LINE 入口運作中」；`main` 改錯時顯示 `was not found` |
| ☐ | 🆕🔍 設定三個 Secrets 與指令碼屬性，LINE 後台 Verify | Verify 成功；改錯 `LINE_CHANNEL_SECRET` 是 401，改錯 `LINE_RELAY_TOKEN` 是 502 |
| ☐ | 🆕 手機傳「菜單」、按卡片的「訂 1 份」、傳「訂 E 1」 | 5 張卡片；改單成功；滷肉飯今天沒有供應 |
| ☐ | 🆕 手機「訂閱」並「取消訂單」→ 提醒還沒訂的人，執行兩次 📣 | 收到一次提醒；第二次沒有需要提醒的人 |
| ☐ | 🆕 安裝平日早上提醒，按兩次 | 觸發器只有一個，測完刪除 |
| ☐ | 查詢本月推播額度 | 顯示已使用則數 |
| ☐ | 🆕 練習答案 `answers-unit08.gs` | 依檔頭加入一行後執行 `testExtra08`，「我的訂單」是卡片，統計文字正確 |
| ☐ | 🆕 練習 A：建立範例 → 預覽 → 從選單推播 📣 | 測試模式只有自己收到；狀態變「已測試」；不會重複發送 |
| ☐ | 🆕 練習 B：`createSampleContacts08` → `testExtension08` | 業務部只列 5 筆並提示共 6 筆；查無時有說明 |
| ☐ | 🆕 練習 C：`createSampleTodo08` → `previewBriefing08` → `morningBriefing08` 📣 | 平日有 2 項待辦；週六不推播；觸發器只有一個 |

## LINE × Gemini 客服（沿用 `lunch/gas`）

依[準備專案](../LINE機器人/LINE智慧客服機器人/準備專案.md)取代 2 個、新增 5 個檔案。

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕 新增指令碼屬性 `GEMINI_API_KEY` → ④ 建立知識庫範例資料 | 出現「知識庫」工作表，13 則問答 |
| ☐ | 🆕 模擬：問 AI「便當要去哪裡拿？」 | 「對話紀錄」新增一筆；回答提到 1 樓茶水間 |
| ☐ | 🆕 模擬：連續對話（記憶測試） | 第二題回答 B 排骨便當 100 元；執行記錄印出記憶內容 |
| ☐ | 🆕 輸入「不超過 100 元的便當有哪些？」 | B 和 D，沒有推薦今天不供應的滷肉飯 |
| ☐ | 🆕 輸入「我對花生過敏，可以吃 A 嗎？」 | 需要真人，沒有自行判斷 |
| ☐ | 🆕 輸入「幫我訂一個雞腿便當」 | 請他自己傳指令，沒有說已經訂好；「訂單」沒有新增 |
| ☐ | 模擬：問知識庫沒有的問題 | 「需要真人」標示為需要；沒有編造答案 |
| ☐ | 🆕 `GEMINI_MODEL` 改成 `no-such-model` 再模擬，測完刪除 | 對話紀錄的意圖是「錯誤」；使用者只看到「暫時無法回答」 |
| ☐ | 手機傳「我的ID」→ ⑤ 設定管理員 | `ADMIN_USER_ID` 已設定 |
| ☐ | 手機問知識庫的問題、傳「真人客服」 | 只收到固定通知，管理員收到提醒，草稿出現在待處理列 |
| ☐ | 在對話紀錄填「真人回覆」→ 把選取列傳給使用者 | 使用者手機收到 |
| ☐ | 從對話紀錄產生知識庫建議 | 產生建議內容 |
| ☐ | 🆕🔍 〈準備專案〉：依序模擬「菜單？」「訂A餐2份」「訂 A 兩份」 | 只有第二句不增加對話紀錄，並寫入訂單 |
| ☐ | 🆕🔍 〈知識庫：讓人工智慧（AI）依據你的資料回答〉：`showLetter09`，再把「知識庫」改名後重做 | 印出規則、13 題問答與菜單；改名後【常見問答】是空的，沒有錯誤 |
| ☐ | 🆕🔍 〈系統指示：限制人工智慧（AI）的角色與範圍〉：刪除規則 5、6，以及「需要真人」改成 `string` | 前兩項視 AI 回答而定；第三項一律顯示「是」 |
| ☐ | 🆕🔍 〈對話記憶〉：快取鍵拿掉 userId，執行 `memoryCheck09` | 第二人變成 2、10 |
| ☐ | 🆕🔍 〈使用者體驗：慢、錯、過期〉：拿掉道歉並填錯模型 | 紀錄有「錯誤」，執行項目顯示完成，沒有回覆 |
| ☐ | 🆕🔍 〈人在迴圈中：轉接真人與持續改進〉：userId 改成 `U_NOT_EXIST` 再送出 | 顯示「沒有送出」，仍是「待處理」；把狀態搬到前面則變成「已回覆」 |
| ☐ | 🆕🔍 〈隱私與安全〉：知識庫加入假的成本，問兩種問法 | 信裡有 62 元；AI 是否說出來要記錄 |
| ☐ | 🆕 練習 A：`createSamplePolicy09` → `testPolicy09` | 「規章測試結果」10 題；有答案的答對，其他轉接 |
| ☐ | 🆕 練習 B：`createSampleProduct09` → `testAfterSales09` | 「售後測試結果」10 題；「待處理」有退錢那一筆；沒有承諾退款 |
| ☐ | 🆕 練習 C：`createSampleOnboarding09` → `testChecklist09` → `testOnboarding09` | 清單兩次相同（完成 2／5）；「新人測試結果」7 題 |
| ☐ | 🆕 練習答案 `testExtra09` | 有幫助；小美；週六出現非服務時間說明 |

## 設備報修系統（新專案 `repair`）✉️📣

| ☐ | 執行 | 預期結果 |
|---|------|---------|
| ☐ | 🆕 用提示詞建立 `repair/gas`，請 AI 寫〈建立試算表與報修規則〉的程式並 push；另外用 `unit10-02.zip` 的 14 個完成檔再測一次 | 出現「報修系統」選單 |
| ☐ | 🆕 ① 建立範例資料（執行兩次） | 設備 6 項、報修 3 筆、知識庫 10 則；第二次不覆蓋 |
| ☐ | 🆕 模擬報修投影機（執行兩次） | 第一次是 F004；第二次顯示已有人報修 |
| ☐ | 🆕🔍 部署後開 `/exec?action=equipment` | 5 項設備，沒有碎紙機和保管人 |
| ☐ | 🆕 用提示詞在 `repair/web` 安裝 Wrangler，請 AI 寫 Worker、網頁與測試，執行 `npm test`、設定 `.dev.vars`、`npm run dev` | `npm ls --depth=0` 只有 `wrangler@4.176.0`；〈做出報修網頁〉 `pass 2`，〈管理頁與每日統計〉 `pass 3`，〈用 LINE 報修〉 `pass 4`；網頁列出 5 項設備 |
| ☐ | 🆕🔍 〈做出報修網頁〉弄壞 `main`、`GAS_URL` 的名稱與 `GAS_API_KEY` | 依序是沒有啟動、設備讀取失敗、設備正常但不能報修；改回後恢復 |
| ☐ | 🆕 〈管理頁與每日統計〉把 `binding` 改成 `DB2` | 首頁正常，統計失敗；改回後統計還在 |
| ☐ | 🆕 網頁報修、查詢、取消 ✉️ | 收到確認信；錯誤的 Email 查不到；取消後那一列仍在 |
| ☐ | 🆕 `/?item=EQ04` | 自動選好飲水機 |
| ☐ | 🆕 `/admin` 更新成處理中、已完成 ✉️ | 沒寫說明不能完成；報修人收到兩封信；結案後沒有按鈕 |
| ☐ | 🆕 儲存今日統計兩次 | D1 只有一列，數字更新 |
| ☐ | 🆕🔍 建立線上 D1、部署、設定 3 個機密 | 手機可以報修，資料寫進同一份試算表 |
| ☐ | 🆕🔍 設定 LINE 的 2 個機密並 Verify | 顯示成功；沿用「LINE 訂便當」帳號時，訂便當機器人停止回覆 |
| ☐ | 🆕 手機傳「報修 EQ01 沒有畫面」，管理頁更新狀態 📣 | 試算表多一列；手機收到進度通知 |
| ☐ | 🆕 綁定網頁的報修 | 錯誤的 Email 失敗；正確後改用 LINE 通知 |
| ☐ | 🆕 用 AI 分類未結案的報修 | 三欄都有內容，狀態沒有改變 |
| ☐ | 🆕 模擬「印表機卡紙怎麼辦？」「投影機冒煙了怎麼辦？」 | 前者和知識庫一致；後者請人遠離並轉真人 |
| ☐ | 🆕 逾期提醒執行兩次 ✉️ | 第一次列出 F001，第二次沒有寄信 |
| ☐ | 🆕 安裝觸發器兩次，再移除 | 先是 2 個，最後是 0 個 |
| ☐ | 🆕🔍 〈建立試算表與報修規則〉：註解掉重複檢查，再把 `isOpenTicket` 只留待處理 | 兩次都沒有錯誤；投影機兩筆、印表機多一筆 |
| ☐ | 🆕🔍 〈建立試算表與報修規則〉：`holdLock10` 等 8 秒、20 秒 | 8 秒時排隊後成功；20 秒時顯示錯誤，沒有新增 |
| ☐ | 🆕🔍 〈做出報修網頁〉：`PUBLIC_EQUIPMENT` 加上保管人 | 只 push 時不變；部署新版本後公開網址出現姓名 |
| ☐ | 🆕 〈用 LINE 報修〉：註解掉簽章檢查，執行 `npm test` | `pass 3`、`fail 1`；不要部署 |
| ☐ | 🆕🔍 〈用 LINE 報修〉：綁定不核對 Email | 錯誤的 Email 也綁定成功 |
| ☐ | 🆕🔍 〈用 AI 分類與回答〉：改問題後再分類、多送姓名、藏著命令的報修 | 分類不變；執行記錄看得到姓名；AI 填的急迫性要記錄 |
| ☐ | 🆕🔍 〈逾期提醒與每日彙整〉：`ADMIN_EMAIL` 設成 `abc`，比較兩種順序 ✉️ | 先寄信時「已提醒」空白；先留記號時不再提醒 |
| ☐ | 🆕🔍 〈逾期提醒與每日彙整〉：拿掉移除觸發器的那一行，安裝兩次 | 4 個觸發器 |
| ☐ | 🆕 練習 A：`setupKeepers10x` → `notifyKeepers10x` ✉️ | 依保管人分成不同的信；關閉測試模式後不重複 |
| ☐ | 🆕 練習 B：`testRecord10x` → `sendRepairRecords10x` ✉️ | PDF 中文正常；`<b>` 原樣顯示 |
| ☐ | 🆕 練習 C：`testWeeklyStats10x` → `weeklyReport10x` ✉️ | 上週新增 3、前一週 1；收到週報 |
| ☐ | 🆕 練習答案 C1～C3 | 常故障設備、評分與平均天數和答案的說明一致 |

> 完整驗收情境見「設備報修系統」〈驗收與展示〉的 11 項表格。

---

## 連接 Google Workspace MCP

- [ ] Antigravity App：開啟 `gas-course`，從市集安裝 `Google Sheets`、`Google Drive`、`Gmail`、`Google Calendar` 四個官方外掛程式並登入練習帳號。
- [ ] OpenCode Desktop 2.x：已實測 `.secret/` 憑證檔、專案等級 `.opencode/opencode.jsonc`（`{file:../.secret/...}`、`scope` 與 `callback_port: 19876`，沒有 `scope` 無法授權）及「擴充功能 → MCP → 管理 MCP 伺服器」亮綠燈（開課前可視版本再複測）。
- [ ] 比對 B2、檔案識別碼、Gmail 標籤與測試日曆名稱。
- [ ] 確認未寄信，也未將憑證加入版本控制。

## 連接 Cloudflare MCP🔍

- [ ] Antigravity App：從市集安裝官方合作夥伴 `Cloudflare` 外掛程式，以練習帳號登入並選 `Read only`，用 `whoami` 與 `docs` 確認連線成功。
- [ ] OpenCode Desktop 2.x：用提示詞在 `opencode.jsonc` 加入 `https://mcp.cloudflare.com/mcp`，執行 `opencode mcp auth cloudflare` 完成 OAuth 登入並確認亮綠燈，再用 `whoami` 與 `docs` 確認連線成功。

---

## 測完後清理

- [ ] 「Gmail、日曆與雲端硬碟」：`deleteSheetEvents`，並手動刪除全天測試活動；`demoShare` 分享的檔案改回不公開
- [ ] 雲端硬碟：刪除「郵件日曆練習」資料夾（或保留給上課示範）
- [ ] Gmail：刪除測試草稿
- [ ] 「觸發器與表單」、「LINE 訂便當」、「設備報修系統」：移除測試用觸發器
- [ ] LINE 機器人與設備報修：確認 LINE 推播額度還夠上課使用
- [ ] 「Google Workspace MCP」：清理練習試算表、標籤與測試日曆
- [ ] 「Google Workspace MCP」：若使用 OpenCode Desktop，保留開放授權（OAuth）用戶端上課示範，或到「Google Auth Platform → 用戶端」刪除；到 Google 帳戶「第三方存取權」移除授權
- [ ] 「連接 Cloudflare MCP」：練習結束後可撤銷 AI 工具對 Cloudflare 的授權

## 問題記錄

| 單元 | 函式／步驟 | 錯誤訊息或不一致的地方 | 處理方式 |
|------|-----------|----------------------|---------|
| | | | |
| | | | |
| | | | |
