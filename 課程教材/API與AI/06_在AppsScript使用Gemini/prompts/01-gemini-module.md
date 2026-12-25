# 提示詞 01：Gemini 共用模組

> 這個模組之後的單元都會重複使用。可以直接使用參考答案 [`code/01-gemini.gs`](../code/01-gemini.gs)，
> 也可以用下面的提示詞請人工智慧（AI）寫一份，再和參考答案比較。

> `unit06` 已有這個模組。請在另一個新專案練習，不要在 `unit06` 建立第二份。

```
請用 Google Apps Script 寫一個呼叫 Gemini API 的共用模組：
1. 使用 REST 的 generateContent 方法：
   POST https://generativelanguage.googleapis.com/v1beta/models/{模型}:generateContent
   金鑰放在 x-goog-api-key 標頭，從指令碼屬性 GEMINI_API_KEY 讀取
2. 模型名稱從指令碼屬性 GEMINI_MODEL 讀取，沒有設定時使用 'gemini-flash-latest'
3. askGemini(prompt, options)：回傳文字。
   options 可以有 system（系統指示）、
   history（[{role:'user'|'model', text}] 對話紀錄）
4. askGeminiJson(prompt, schema, options)：使用 generationConfig 的
   responseMimeType: 'application/json' 與 responseJsonSchema，回傳解析好的物件
5. 從 candidates[0].content.parts 取出文字時，略過 thought 為 true 的部分
6. 遇到 429 或 5xx 時等待後重試，含首次請求最多嘗試 3 次
7. 把 400（金鑰錯誤）、401（金鑰尚未生效或無效）、403（專案需要驗證）、
   404（模型不存在）、
   429（超過限制）翻譯成清楚的繁體中文錯誤訊息
8. listGeminiModels()：列出支援 generateContent 的模型
請加上繁體中文註解。
```

> ⚠️ AI 的訓練資料可能是舊的，可能會寫出舊的模型名稱（例如 `gemini-pro`）或舊的參數。
> 遇到 404 或 400 錯誤時，把錯誤訊息和 [官方文件](https://ai.google.dev/gemini-api/docs) 的連結一起貼給 AI。
