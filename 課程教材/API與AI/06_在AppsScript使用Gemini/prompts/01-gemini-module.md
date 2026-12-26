# 提示詞 01：Gemini 共用模組

> 這個模組之後的單元都會重複使用。可以直接使用參考答案 [`code/01-gemini.gs`](../code/01-gemini.gs)，
> 也可以用下面的提示詞請人工智慧（AI）寫一份，再和參考答案比較。

> `unit06` 已有這個模組。請在另一個新專案練習，不要在 `unit06` 建立第二份。

```text
我有好幾支程式都要用到 Gemini，
不想每一支都重寫連線的部分。
請用 Google Apps Script 幫我寫一個共用的檔案，
以後其他程式直接呼叫就好。

連線的方式：
- 用 REST 的 generateContent：
  POST https://generativelanguage.googleapis.com/v1beta/models/{模型}:generateContent
- 金鑰從指令碼屬性 GEMINI_API_KEY 讀取，
  放在 x-goog-api-key 標頭，不要寫在程式裡
- 模型從指令碼屬性 GEMINI_MODEL 讀取，
  沒有設定時用 'gemini-flash-latest'

請寫這三個函式：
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

還要注意這些：
- 從 candidates[0].content.parts 拿出文字時，
  跳過 thought 是 true 的部分
- 遇到 429 或 5xx，先等一下再試，
  連第一次在內最多試 3 次
- 這些錯誤請改成看得懂的繁體中文：
  400：金鑰錯誤
  401：金鑰還沒生效或無效
  403：專案需要驗證
  404：模型不存在
  429：超過使用限制

請加上繁體中文註解。
```

> ⚠️ AI 的訓練資料可能是舊的，可能會寫出舊的模型名稱（例如 `gemini-pro`）或舊的參數。
> 遇到 404 或 400 錯誤時，把錯誤訊息和 [官方文件](https://ai.google.dev/gemini-api/docs) 的連結一起貼給 AI。
