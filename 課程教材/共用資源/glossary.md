[課程總覽](../../README.md) › [共用資源](./README.md) › 名詞解釋

# 名詞解釋

**本頁導覽** ｜ [寫程式與 Apps Script](#area-1) ｜ [在電腦上管理程式](#area-2) ｜ [網頁與資料交換](#area-3) ｜ [人工智慧（AI）](#area-4) ｜ [LINE](#area-5) ｜ [用 AI 操作外部服務（「Google Workspace MCP」、「連接 Cloudflare MCP」）](#area-6)

忘記名詞時，按 `Ctrl + F`（Mac 為 `Command + F`）搜尋中文或英文。

<a id="area-1"></a>

## 寫程式與 Apps Script

| 名詞 | 說明 |
|------|------|
| Google Apps Script（GAS） | Google 提供的雲端 JavaScript 執行環境，可操作 Google 各項服務 |
| Google 試算表綁定專案（Container-bound） | 從試算表的「擴充功能 → Apps Script」開啟的專案，可直接操作這份試算表 |
| 指令碼識別碼（Script ID） | 每個 Apps Script 專案的編號，在「專案設定」複製，建立本機資料夾時會用到 |
| 試算表 ID | 試算表網址中 `/d/` 和 `/edit` 之間的文字，程式用它開啟指定的試算表 |
| 函式（Function） | 一段有名字、可以重複執行的程式 |
| 陣列（Array） | 一排從 0 開始編號的資料，例如試算表的一列 |
| 物件（Object） | 有欄位名稱的資料，例如 `{ 姓名: '林志明' }` |
| 執行記錄（Execution Log） | 編輯器下方顯示 `console.log()` 文字與錯誤訊息的區域 |
| 授權（Authorization） | 第一次執行時，同意程式以你的身分使用試算表、Gmail 等服務 |
| 配額（Quota） | Google 限制每日可寄信數、執行時間等用量的上限 |
| 批次讀寫 | 用 `getValues()`、`setValues()` 一次處理整個範圍，比逐格讀寫快 |
| 指令碼屬性（Script Properties） | Apps Script 中保存金鑰等設定的地方，不會出現在程式碼中 |
| 觸發器（Trigger） | 和 Google 約定「這件事發生時，就執行這支函式」，例如表單送出或每天早上 8 點。你關掉電腦也會執行 |
| 事件物件（e） | 觸發器執行時傳入的資料，例如表單填答內容 |

<a id="area-2"></a>

## 在電腦上管理程式

| 名詞 | 說明 |
|------|------|
| 終端機（Terminal） | 用文字輸入指令的視窗，Windows 稱為命令提示字元 |
| Node.js 與 npm | 在電腦上執行 clasp 與 Wrangler 的環境，npm 負責安裝 |
| clasp | Google 官方的命令列工具，可在電腦與 Apps Script 專案之間下載、上傳程式 |
| Wrangler | 在電腦上測試、部署 Worker 與管理 D1 的命令列工具 |

<a id="area-3"></a>

## 網頁與資料交換

| 名詞 | 說明 |
|------|------|
| 應用程式介面（API） | 讓程式之間互相溝通的介面 |
| JavaScript 物件表示法（JSON） | 程式之間交換資料的文字格式 |
| 網頁應用程式（Web App） | 部署成網址的 Apps Script，可以接收網路請求 |
| AGENTS.md | 放在資料夾裡的規則檔，AI 工具開始工作前會先讀 |
| package.json | 一個專案的工具清單，記錄要安裝的工具與指令簡稱。每個專案資料夾各有一份 |
| HtmlService | Apps Script 回傳網頁的服務，讓人直接操作，適合個人或內部小工具 |
| ContentService | Apps Script 回傳資料的服務，給網站、LINE 等程式讀取 |
| 部署（Deployment） | 把目前的程式固定成一個版本並取得網址，改程式後要更新版本才會生效 |
| 讀取請求（GET）與提交請求（POST） | 取得資料 / 送出資料的請求方式 |
| 路由（Route） | 依網址中的 `action`，把請求交給對應的函式 |
| 金鑰（Key）與權杖（Token） | 呼叫服務時證明身分的文字，和密碼一樣不能公開 |
| 前端（Frontend）與後端（Backend） | 使用者看到的畫面 / 處理資料的伺服器程式 |
| 跨來源資源共用（CORS） | 瀏覽器對「網頁讀取另一個網域的資料」的安全限制 |
| Worker | 處理網站 API、核對管理權限與驗證 LINE 簽章的程式 |
| Workers Static Assets | 由 Cloudflare 提供網站的 HTML、CSS 與 JavaScript 檔案 |
| D1 | Cloudflare 提供的 SQL 資料庫，本課程用來保存每日報名統計 |
| 主鍵（Primary Key） | 資料表中不能重複的欄位，例如 `daily_stats` 的日期 |
| 機密設定（Secrets） | Cloudflare 保存金鑰的地方，存入後看不到原本的內容 |

<a id="area-4"></a>

## 人工智慧（AI）

| 名詞 | 說明 |
|------|------|
| 人工智慧（AI） | 本課程用來協助寫程式，並在程式中呼叫 Gemini 整理文字、分類回饋與產生草稿 |
| AI 工具 | 你用來對話、產生程式的軟體。「用 AI 操作試算表」使用 Antigravity，「Apps Script 入門」起使用 OpenCode |
| 免費模型 | OpenCode 提供、不用付費的模型。可選的名稱會改變，部分模型會保留輸入內容，只能使用假資料 |
| 提示詞（Prompt） | 給 AI 的指令或問題 |
| 系統指示（System Instruction） | 設定 AI 角色與規則的提示詞 |
| 模型（Model） | 實際產生回答的 AI，例如 `gemini-flash-latest` |
| Gemini API | 讓程式呼叫 Google Gemini 模型的介面 |
| 結構化輸出（Structured Output） | 要求 AI 依指定格式（如 JSON）回傳結果 |
| 檢索增強生成（RAG） | 先找出相關資料放進提示詞，再請 AI 依資料回答，「LINE 智慧客服」的客服採用這種做法 |
| 常見問題（FAQ） | 整理後的常見提問與核對過的答案 |
| 人在迴圈中（Human in the Loop） | AI 產生的內容先由人確認，才寄出或送給別人 |
| 技能（Skill） | 教 AI 處理某類工作的資料夾，核心檔案是 `SKILL.md` |
| 設計規範（DESIGN.md） | 記錄網站顏色、字型、間距與使用規則的檔案 |

<a id="area-5"></a>

## LINE

| 名詞 | 說明 |
|------|------|
| LINE 官方帳號 | 企業或個人在 LINE 上的帳號，可串接 Messaging API |
| Messaging API | 讓程式透過 LINE 官方帳號收發訊息的介面 |
| 事件通知（Webhook） | 事件發生時，由對方伺服器主動呼叫你的網址 |
| 簽章（Signature） | LINE 附在訊息上的檢查碼，用來確認訊息來源與內容沒有被改過 |
| 頻道存取權杖（Channel access token） | 呼叫 LINE Messaging API 時使用的憑證 |
| 回覆（Reply）與推播（Push） | 回覆使用者訊息 / 主動傳送訊息 |
| 使用者識別碼（userId） | LINE 使用者在你的官方帳號中的唯一識別碼 |
| 卡片訊息（Flex Message） | LINE 的卡片式訊息格式 |

<a id="area-6"></a>

## 用 AI 操作外部服務（「Google Workspace MCP」、「連接 Cloudflare MCP」）

| 名詞 | 說明 |
|------|------|
| 模型情境協定（MCP） | 讓 AI 工具連接外部服務的標準協定。有人開口才會動，不會自己定時執行。「Google Workspace MCP」用它操作 Workspace，「連接 Cloudflare MCP」用它查看 Cloudflare |
| 外掛程式（Plugin） | 替 AI 工具加上新功能的套件。Antigravity 安裝官方外掛程式後，就能連接 Google 服務 |
| 人工智慧代理（AI Agent） | 能依你的指示自己決定步驟、使用工具完成工作的 AI |
| 開放授權用戶端（OAuth Client） | 讓程式或 AI 代理人以你的身分、經你同意存取 Google 服務的設定 |
| 權限範圍（Scope） | OAuth 授權時，允許存取的資料與動作範圍 |
| 提示詞注入（Prompt Injection） | 把指令藏在 AI 會讀到的資料中，誘導 AI 做出非預期的動作 |
