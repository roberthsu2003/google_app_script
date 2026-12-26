[課程總覽](../../../README.md) › [單元 06 在 Apps Script 中使用 Gemini AI](./README.md) › 03 Gemini 共用模組

# 03 Gemini 共用模組

**本章導覽** ｜ [模組裡做了哪些事？](#area-1) ｜ [模型名稱](#area-2) ｜ [確認模型連線](#area-3)

每次呼叫 Gemini 都要附上金鑰、整理問題、再從回應中取出文字。這些重複的工作已經寫成共用模組，你只要把問題交給它。

[`code/01-gemini.gs`](./code/01-gemini.gs) 把呼叫 Gemini 的細節包成兩個好用的函式：

```javascript
// 回傳文字
askGemini('用一句話介紹 Apps Script');

// 加上系統指示
askGemini('我想請假三天', { system: '你是人資專員，回答要正式，不超過 80 字' });

// 回傳物件（結構化輸出）
askGeminiJson('從留言擷取資料：我是陳大文，電話 0912345678', schema);
```

<a id="area-1"></a>

## 模組裡做了哪些事？

![共用模組依序接收問題、組合內容、附上金鑰送出並取出回答文字](../../共用資源/diagrams/gemini-request.svg)

`callGemini` 把金鑰放在 `x-goog-api-key` 標頭。遇到 `429` 或 `5xx` 會等待再試，含首次請求最多嘗試 3 次。其他錯誤會顯示中文說明。

**看懂怎麼使用 `askGemini`**

**練習提示詞**　用人工智慧（AI）工具開啟 `gas-course`，再貼上這段提示詞（Prompt）。只看回答，不用上傳。

```text
請沿用 01-gemini.gs 的 askGemini 寫一個函式，
要求 Gemini 用一句話向新進員工介紹雲端硬碟。
逐行解釋提示詞和回傳文字，不重寫共用模組。
先在對話中給出範例與檢查方式，不改檔、不執行指令。
程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　程式應直接呼叫 `askGemini`，沒有重寫一次連線的程式，也沒有出現金鑰。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 在回答的程式裡找出 `askGemini(...)`，括號內的文字就是交給 Gemini 的問題。
3. 找出接收回答的變數，再看它最後印到哪裡。

想請 AI 解讀或實作整個模組時，使用[Gemini 模組提示詞](./prompts/01-gemini-module.md)。

<a id="area-2"></a>

## 模型名稱

Gemini 的模型更新很快，名稱也會改變。模組預設使用 `gemini-flash-latest`，這個「最新版」別名會由 Google 自動指向目前的 Flash 模型。

- 想知道可以使用哪些模型：在編輯器點選 `01-gemini.gs`，執行 `listGeminiModels`，看執行記錄
- 想固定使用某個模型：在「⚙️ 專案設定 → 指令碼屬性」新增 `GEMINI_MODEL`，值填模型名稱
- 出現「找不到模型」錯誤：通常是模型名稱已經更新。重新查詢後修改 `GEMINI_MODEL`，或刪除這個屬性以使用預設模型

> 💡 本課程使用 Gemini API 的 `generateContent` 方法，Google 仍完整支援它。Google 目前建議新專案使用 Interactions 應用程式介面（API），想進一步了解可以參考[官方文件](https://ai.google.dev/gemini-api/docs)。

<a id="area-3"></a>

## 動手做｜確認模型連線

1. 在編輯器點選 `01-gemini.gs`，執行 `testGemini`。執行記錄應有「模型：gemini-flash-latest」與 AI 的回答。
2. 把下方提示詞貼到 AI 工具。改好後檢查差異，自行執行 `npx clasp push`，再到編輯器測試。

   ```text
   在 unit06 新增 greeting06，沿用 askGemini，
   請它用繁體中文寫一句課程開場白。
   只印文字，不讀出金鑰，不另建 API 模組。
   ```

3. 看懂重點：共用模組負責送出請求，呼叫端只提供任務。
4. 在程式的提示詞加上「聽眾是新進員工」，上傳後執行 `greeting06`。再改成「聽眾是主管」，重做一次。
5. 核對結果：兩次皆回傳文字，可解釋措辭差異，記錄沒有金鑰。

**換你試試**　AI 回答了好幾句，如何限制在一句話？

在提示詞加上「只回答一句話，不要其他說明」。也可以把固定規則放在系統指示：

```javascript
askGemini('寫課程開場白', {
  system: '只回答一句話，不超過 30 字',
});
```

執行兩次，每次都應是一句話，內容可以不同。

---

[⬅️ 上一章](./02_取得API金鑰.md) ｜ [下一章 ➔](./04_提示詞技巧.md)
