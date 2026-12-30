# 提示詞 01：Gemini 共用模組

> 「Gemini 回饋分析」、「LINE 智慧客服」、「設備報修系統」都會用到這個模組。請先用人工智慧（AI）工具開啟 `gas-course`，把【專案資料夾】換成目前的資料夾，例如 `unit06`、`lunch/gas` 或 `repair/gas`。

> 資料夾裡已經有 `01-gemini.gs` 時，不要再建立一份，函式會重複。

🎯 **目的**　把連線、錯誤處理和重試寫成一份共用程式。以後要用 Gemini，只要呼叫函式就好。

```text
我有好幾支程式都要用到 Gemini，
不想每一支都重寫連線的部分。
請在【專案資料夾】新增檔案 01-gemini.gs，
以後其他程式直接呼叫就好。

連線的方式：
- 用 REST 的 generateContent：
  POST https://generativelanguage.googleapis.com/v1beta/models/{模型}:generateContent
- 金鑰從指令碼屬性 GEMINI_API_KEY 讀取，
  放在 x-goog-api-key 標頭，不要寫在程式裡
- 模型從指令碼屬性 GEMINI_MODEL 讀取，
  沒有設定時用 'gemini-flash-latest'

請寫這些函式：
1. askGemini(prompt, options)：問問題，回傳文字。
   options 可以放：
   - system：系統指示
   - history：之前的對話，
     格式是 [{role:'user'|'model', text}]
2. askGeminiJson(prompt, schema, options)：
   照我規定的欄位回答，回傳解析好的物件。
   在 generationConfig 使用
   responseMimeType: 'application/json'
   和 responseJsonSchema
3. listGeminiModels()：
   列出可以用 generateContent 的模型
4. testGemini()：請 Gemini 用一句繁體中文打招呼，
   印出「模型：」和「回答：」，並回傳回答

連線和取出文字的部分，寫成這兩個函式：
- callGemini(body)：送出請求，回傳解析好的 JSON
- extractText(json)：從回應拿出文字

還要注意這些：
- 從 candidates[0].content.parts 拿出文字時，
  跳過 thought 是 true 的部分
- 遇到 429 或 5xx，先等一下再試，
  連第一次在內最多試 3 次
- 錯誤請改成看得懂的繁體中文：
  沒有金鑰：尚未設定 GEMINI_API_KEY
  400 而且和金鑰有關：Gemini 金鑰無效
  401：Gemini 金鑰尚未生效或無效
  403：Gemini 專案需要驗證，附上原本的訊息
  404：找不到模型，並提醒執行 listGeminiModels
  429：Gemini 使用量超過限制

不要印出金鑰，不要改其他檔案，
也不要執行 clasp push，我檢查後會自己上傳。
請加上繁體中文註解。
```

**自己核對**　程式從指令碼屬性讀取金鑰，並放在標頭。上傳後執行 `testGemini`，執行記錄應有模型名稱和一句問候。

做不出來時，對照[完成檔](../code/01-gemini.gs)。

> ⚠️ AI 的訓練資料可能是舊的，可能會寫出舊的模型名稱（例如 `gemini-pro`）或舊的參數。
> 遇到 404 或 400 錯誤時，把錯誤訊息和 [官方文件](https://ai.google.dev/gemini-api/docs) 的連結一起貼給 AI。
