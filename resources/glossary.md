# 名詞解釋

| 名詞 | 說明 |
|------|------|
| Google Apps Script（GAS） | Google 提供的雲端 JavaScript 執行環境，可操作 Google 各項服務 |
| 函式（Function） | 一段有名字、可以重複執行的程式 |
| 觸發器（Trigger） | 在特定事件發生時自動執行函式的設定 |
| 事件物件（e） | 觸發器執行時傳入的資料，例如表單填答內容 |
| Web App | 部署成網址的 Apps Script，可以接收網路請求 |
| API | 讓程式之間互相溝通的介面 |
| JSON | 程式之間交換資料的文字格式 |
| GET / POST | 取得資料 / 送出資料的請求方式 |
| 前端 / 後端 | 使用者看到的畫面 / 處理資料的伺服器程式 |
| 指令碼屬性 | Apps Script 中保存金鑰等設定的地方，不會出現在程式碼中 |
| Wrangler | 在電腦上測試、部署 Worker 與管理 D1 的命令列工具 |
| Workers Static Assets | 由 Cloudflare 提供網站的 HTML、CSS 與 JavaScript 檔案 |
| Worker | 處理網站 API、核對管理權限與驗證 LINE 簽章的程式 |
| D1 | Cloudflare 提供的 SQL 資料庫，本課程用來保存每日報名統計 |
| Antigravity App | 用提示詞建立與修改本機網頁檔案，完成後用瀏覽器測試 |
| Gemini API | 讓程式呼叫 Google Gemini 模型的介面 |
| 提示詞（Prompt） | 給 AI 的指令或問題 |
| 系統指示（System Instruction） | 設定 AI 角色與規則的提示詞 |
| 結構化輸出 | 要求 AI 依指定格式（如 JSON）回傳結果 |
| LINE 官方帳號 | 企業或個人在 LINE 上的帳號，可串接 Messaging API |
| Messaging API | 讓程式透過 LINE 官方帳號收發訊息的介面 |
| Webhook | 事件發生時，由對方伺服器主動呼叫你的網址 |
| Channel access token | 呼叫 LINE Messaging API 時使用的憑證 |
| Reply / Push | 回覆使用者訊息 / 主動傳送訊息 |
| userId | LINE 使用者在你的官方帳號中的唯一識別碼 |
| Flex Message | LINE 的卡片式訊息格式 |
| CORS | 瀏覽器對跨網域請求的安全限制 |
| MCP（Model Context Protocol） | 讓 AI 助手連接外部服務的標準協定，單元 11 用它讓 AI 直接操作 Workspace |
| AI 代理人（AI Agent） | 能依你的指示自己決定步驟、使用工具完成工作的 AI |
| OAuth 用戶端 | 讓程式或 AI 代理人以你的身分、經你同意存取 Google 服務的設定 |
| 權限範圍（Scope） | OAuth 授權時，允許存取的資料與動作範圍 |
| 提示詞注入（Prompt Injection） | 把指令藏在 AI 會讀到的資料中，誘導 AI 做出非預期的動作 |
| clasp | Google 官方的命令列工具，可在電腦與 Apps Script 專案之間下載、上傳程式 |
