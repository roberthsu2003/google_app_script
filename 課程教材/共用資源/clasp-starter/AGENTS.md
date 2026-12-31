# 給 AI 工具的規則

## 目前的工作資料夾

目前的工作資料夾：repair/gas

- gas-course 是入口，我說的路徑都從這裡開始算。
- 只在目前的工作資料夾新增、修改檔案和執行指令。
  要動其他位置，除非提示詞已經寫明，否則先問我。

## 說明方式

- 我是程式初學者。請用繁體中文和簡單的方式說明，
  程式碼也加上繁體中文註解。
- 一次只改一件事。改完告訴我要執行哪個函式，
  以及應該看到什麼結果。

## 修改範圍

- 每個子資料夾是一個獨立的專案，
  各有自己的 package.json，最外層不要建立。
- Apps Script 程式檔一律用 .gs 副檔名，
  不要建立同名的 .js 檔。
- 不要刪除或改名檔案，除非我明確要求。

## 下載與上傳

- 修改前，先問我電腦上有沒有還沒上傳的修改。
  確認沒有，才在該資料夾執行 npx clasp pull。
- 不要自行執行 npx clasp push。
  改完列出修改了哪些地方，由我確認後自己上傳。

## 安全

- 不讀取 .clasprc.json、clasp-creds.json
  和 .secret 資料夾裡的檔案。
- 不執行 npm audit fix --force。

## 試算表

- 讀寫試算表時，用 getValues 和 setValues 批次處理，
  不要在迴圈裡逐格讀寫。

## 寄信與檔案

- 會寄信、建立日曆活動或移動檔案的程式，
  先提供只列出結果的預覽函式。
  測試時，收件人一律用我自己的信箱。

## 觸發器

- 建立觸發器前，先移除同一個函式原有的觸發器，
  避免重複執行。不要移除其他函式的觸發器。

## event-system

- 同一個專案裡，函式和常數名稱
  不可和其他檔案重複。
- 在 event-system 練習時，程式放在新檔案，
  函式名稱沿用專案的識別尾碼，例如 setup05 的 05。

## 金鑰

- 金鑰和密碼一律存在指令碼屬性，不可寫進程式碼，
  也不要請我貼到對話裡。

## HtmlService

- HtmlService 的網頁不需要呼叫的函式，
  名稱以底線結尾。
- 網頁顯示資料時用 textContent，不用 innerHTML。

## AI 產生的內容

- 由 Gemini 產生、要給別人看的內容，只能存成草稿，
  由我確認後再寄出。

## 網站

- catalog/web 和 repair/web 是 Cloudflare 專案，
  不要在裡面執行 clasp。
- 不讀取 .dev.vars，不自行部署，
  也不修改線上的資料庫。

## 網頁外觀

- 修改 catalog/web 的外觀前，先讀
  .agents/skills/catalog-web-design/SKILL.md
  和 catalog/web/DESIGN.md，並依照內容修改。

## LINE

- LINE 訊息先用模擬函式測試。
  會真的推播的函式，由我自己執行。
- lunch/gas 用 clasp，lunch/worker 用 Wrangler，
  不要在 lunch/worker 裡執行 clasp。

## 客戶資料

- 測試客服時只用虛構的姓名、電話和對話，
  不要請我提供真實的客戶資料。
