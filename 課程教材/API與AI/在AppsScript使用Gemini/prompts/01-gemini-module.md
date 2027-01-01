# 提示詞 01：Gemini 共用模組

> 「Gemini 回饋分析」、「LINE 智慧客服」、「設備報修系統」都會用到這個模組。請先用人工智慧（AI）工具開啟 `gas-course`，把【專案資料夾】換成目前的資料夾，例如 `unit06`、`lunch/gas` 或 `repair/gas`。

> `gs` 資料夾裡已經有 `01-gemini.gs` 時，不要再建立一份，函式會重複。

🎯 **目的**　把連線、錯誤處理和重試寫成一份共用程式。以後要用 Gemini，只要呼叫函式就好。

```text
我有好幾支程式都要用到 Gemini，
不想每一支都重寫連線的部分。
請在【專案資料夾】/gs 新增檔案 01-gemini.gs，
以後其他程式直接呼叫就好。

連線方式常常更新，寫之前請先看官方文件：
https://ai.google.dev/gemini-api/docs
請用 generateContent 這種方式連線，
不要用已經停用的模型或設定。

請寫這些函式，名稱要照著取，其他程式會用到：
1. askGemini：問一個問題，回傳文字。
   需要時可以多附上兩樣東西：
   - system：要它遵守的規則
   - history：之前的對話，
     每一句用 role（user 或 model）和 text 記錄
2. askGeminiJson：問問題，
   再給它一份 JSON Schema，規定要回答哪些欄位，
   回傳可以直接使用的資料。
   一樣可以附上 system 和 history
3. listGeminiModels：列出我可以使用的模型
4. testGemini：請 Gemini 用一句繁體中文打招呼，
   印出「模型：」和「回答：」，並回傳回答

金鑰和模型不要寫在程式裡，從指令碼屬性讀取：
- GEMINI_API_KEY：金鑰。
  請放在 x-goog-api-key 標頭，不要接在網址後面，
  也不可以印出來
- GEMINI_MODEL：模型，
  沒有設定時用 gemini-flash-latest

遇到問題時，用看得懂的繁體中文告訴我原因：
- 沒有金鑰：尚未設定 GEMINI_API_KEY
- 金鑰打錯：Gemini 金鑰無效
- 金鑰剛建立：Gemini 金鑰尚未生效或無效
- 專案需要驗證：Gemini 專案需要驗證，
  並附上原本的訊息
- 模型名稱不對：找不到模型和我填的名稱，
  並提醒我執行 listGeminiModels
- 用太多次：Gemini 使用量超過限制
只有用太多次或對方忙碌時，才等一下再試，
最多試 3 次。其他錯誤直接停下來。

只要給我 Gemini 最後的回答，不要包含它思考的過程。
不要改其他檔案，也不要上傳，我檢查後會自己來。
請加上繁體中文註解。
```

**自己核對**　程式從指令碼屬性讀取金鑰，並放在標頭。上傳後執行 `testGemini`，執行記錄應有模型名稱和一句問候。

做不出來時，對照[完成檔](../code/01-gemini.gs)。

> ⚠️ AI 的訓練資料可能是舊的，可能會寫出舊的模型名稱（例如 `gemini-pro`）或舊的參數。
> 遇到 404 或 400 錯誤時，把錯誤訊息和 [官方文件](https://ai.google.dev/gemini-api/docs) 的連結一起貼給 AI。
