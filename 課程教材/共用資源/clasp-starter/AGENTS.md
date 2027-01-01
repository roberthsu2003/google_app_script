# 給 AI 工具的規則

目前的工作資料夾：repair/gas

- 只在目前的工作資料夾修改檔案，要動其他位置先問我。
- 用繁體中文和簡單的方式說明，程式碼也加上註解。
- Apps Script 程式檔一律用 .gs 副檔名。
- 不要自行執行 npx clasp push，由我檢查後自己上傳。
- 不讀取 clasp-creds.json、.clasprc.json
  和 .secret 資料夾。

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
