[課程總覽](../../README.md) › [單元 06 在 Apps Script 中使用 Gemini AI](./README.md) › 03 Gemini 共用模組

單元 06 ｜ [01](./01_從AI幫我寫程式到程式使用AI.md) · [02](./02_取得API金鑰.md) · **03 Gemini 共用模組** · [04](./04_提示詞技巧.md) · [05](./05_結構化輸出.md) · [06](./06_AI自動分析課程回饋.md) · [07](./07_在儲存格中使用AI.md) · [08](./08_AI撰寫回覆草稿.md) · [09](./09_課堂練習.md) · [10](./10_常見問題與自我檢核.md)

# 03 Gemini 共用模組

<a id="chapter-nav"></a>

**本章導覽** ｜ [模組裡做了哪些事？](#area-1) ｜ [模型名稱](#area-2) ｜ [確認模型連線](#area-3)

**自學提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請沿用 01-gemini.gs 的 askGemini 寫一個函式，要求 Gemini 用一句話向新進員工介紹雲端硬碟。逐行解釋提示詞和回傳文字，不重寫共用模組。
先在對話中給出範例與檢查方式，不改檔、不執行指令。程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　應是一句給新人的說明。改成向主管簡報後，檢查是否仍符合一句話的限制。

[`code/01-gemini.gs`](./code/01-gemini.gs) 把呼叫 Gemini 的細節包成兩個好用的函式：

```javascript
// 回傳文字
askGemini('用一句話介紹 Apps Script');

// 加上系統指示
askGemini('我想請假三天', { system: '你是人資專員，回答要正式，不超過 80 字' });

// 回傳物件（結構化輸出）
askGeminiJson('從留言擷取資料：我是陳大文，電話 0912345678', schema);
```

想請人工智慧（AI）解讀或實作這個模組時，使用[Gemini 模組提示詞](./prompts/01-gemini-module.md)。

<a id="area-1"></a>

## 模組裡做了哪些事？

![Gemini 共用模組如何組合問題、送出請求與取回文字](../../resources/diagrams/gemini-request.svg)

`callGemini` 把金鑰放在 `x-goog-api-key` 標頭。遇到 `429` 或 `5xx` 會等待再試，含首次請求最多嘗試 3 次。其他錯誤會顯示中文說明。

<a id="area-2"></a>

## 模型名稱

Gemini 的模型更新很快，名稱也會改變。模組預設使用 `gemini-flash-latest`，這個「最新版」別名會由 Google 自動指向目前的 Flash 模型。

- 選單「**列出可用的模型**」：列出你的金鑰可以使用的模型
- 想固定使用某個模型：把名稱存入指令碼屬性 `GEMINI_MODEL`
- 出現「找不到模型」錯誤：通常是模型名稱已經更新，重新查詢即可

> 💡 本課程使用 Gemini API 的 `generateContent` 方法，它完整受到支援、範例最多。Google 也推出了新的 Interactions 應用程式介面（API），有興趣可以參考[官方文件](https://ai.google.dev/gemini-api/docs)。

<a id="area-3"></a>

## 帶做｜確認模型連線

**老師示範**　展示 `testGemini` 的一行回應，區分指令和結果。

**學生跟做**　將下方提示詞貼到 Antigravity App。若有改檔，依[自學步驟](../../resources/ai-prompt-guide.md#自學操作)自行檢查、同步並驗證。

```text
在 unit06 新增 greeting06，沿用 askGemini，請它用繁體中文寫一句課程開場白。只印文字，不讀出金鑰，不另建 API 模組。
```

**讀懂結果**　共用模組負責送出請求，呼叫端只提供任務。

**動手修改**　把聽眾從新進員工換成主管，各試一次。

**驗收**　兩次皆回傳文字，可解釋措辭差異，記錄沒有金鑰。

**換你試試**　如何把輸出限制在一句話？

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./02_取得API金鑰.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./04_提示詞技巧.md)
