# 給 AI 工具的規則

目前的工作資料夾：repair/gas

- 只在目前的工作資料夾修改檔案，要動其他位置先問我。
- 用繁體中文和簡單的方式說明，程式碼也加上註解。
- Apps Script 程式放在專案的 gs 資料夾，用 .gs 副檔名。
- 不要自行執行 npx clasp push，由我檢查後自己上傳。
- 不讀取 clasp-creds.json、.clasprc.json
  和 .secret 資料夾。
- 讀寫試算表用 getValues 和 setValues 一次處理，
  不要逐格讀寫。
- 會寄信、建立活動或移動檔案的程式，先做預覽，
  測試信只寄給我自己。
- 建立觸發器前，先移除同一個函式的舊觸發器。
- 同一個專案裡，函式和常數的名稱不可重複。
- 金鑰和密碼存在指令碼屬性，不寫進程式碼，
  也不要請我貼到對話裡。
- HtmlService 網頁用不到的函式，名稱以底線結尾；
  顯示資料用 textContent。
- Gemini 寫給別人看的內容只存成草稿，
  由我確認後再寄出。
- 網站由我自己部署。不讀取 .dev.vars，
  也不修改線上的資料庫。
- 修改 catalog/web 的外觀前，先讀
  .agents/skills/catalog-web-design/SKILL.md
  和 catalog/web/DESIGN.md。
- LINE 訊息先用模擬函式測試，
  真的推播由我自己執行。
- 測試只用虛構的姓名、電話和對話，
  不要請我提供真實的客戶資料。
