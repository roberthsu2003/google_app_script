[課程總覽](../../../README.md) › [單元 06 在 Apps Script 中使用 Gemini AI](./README.md) › 02 取得 API 金鑰

# 02 取得應用程式介面（API）金鑰

**本章導覽** ｜ [建立金鑰並測試連線](#area-1) ｜ [⚠️ 金鑰安全與資料隱私](#area-2)

**本章檔案** ｜ [下載 unit06-02.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit06-02.zip)　第 02～08 章的完成檔，只用來對照。這些程式由你在各章請 AI 寫。

程式要使用 Gemini，得先有一把金鑰，讓 Google 知道是誰在使用。這一章取得金鑰、存到安全的位置，再測試能不能連線。

<a id="area-1"></a>

## 建立金鑰並測試連線

**開始前：分清楚兩種代碼**

等一下會用到「指令碼 ID」和「Gemini 金鑰」，兩個都是一長串英文和數字，很容易貼錯位置。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具說明兩者的差別。只問放在哪裡，不要貼上任何實際的值。

```text
我申請到 Gemini 的 API 金鑰了，
但不知道放在哪裡才安全。

請告訴我：
1. GEMINI_API_KEY 要存在 Apps Script 的哪裡
2. 存好以後，怎麼測試能不能連線
3. 指令碼 ID 和 Gemini 金鑰有什麼不同，
   哪一個不能給別人看
4. 初學者最常犯哪些錯

我不會把金鑰貼給你，請不要跟我要。

在對話裡回答就好，不要改檔案，也不要執行指令。
```

**自己核對**　指令碼 ID 用來同步程式，可以寫在終端機指令中。Gemini 金鑰是機密，只能存在指令碼屬性。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 確認它把兩種代碼放在不同的位置。
3. 如果 AI 要你提供金鑰，不要照做。

**取得金鑰**

1. 開啟 [Gemini API 金鑰官方指南](https://ai.google.dev/gemini-api/docs/api-key?hl=zh-tw)，依指南進入金鑰管理頁，用課程的 Google 帳號登入。
2. 第一次使用時，同意服務條款後，系統會自動建立預設專案與金鑰。沒有看到金鑰時，再選擇專案並建立。
3. 複製金鑰。只在下方「設定金鑰並測試」的對話框貼上，不要貼進 AI 對話、文件或程式碼。

**建立練習專案**

4. 新增 Google 試算表「單元06 AI 分析」，從「擴充功能」開啟 Apps Script。
5. 在「⚙️ 專案設定」複製指令碼識別碼（Script ID），並確認時區是「(GMT+08:00) 台北」。
6. 用 AI 工具開啟 `gas-course`，貼上下列提示詞，把【貼上指令碼ID】換成剛才複製的值再送出。它會安裝上傳程式用的 clasp，並記住這個資料夾對應哪一個線上專案。

   ```text
   我要開始單元 06，請幫我準備專案資料夾 unit06，
   讓我能用 clasp 下載和上傳 Apps Script 程式。

   如果 unit06 已經有檔案，請先停下來告訴我，
   不要蓋掉。

   請在 gas-course 裡建立 unit06，放入兩個檔案：
   1. package.json：
      - 名稱 unit06，private 設為 true
      - devDependencies 只放 "@google/clasp": "3.4.1"
      - 加一個 "//" 欄位，用繁體中文說明 clasp 的用途
   2. .clasp.json，內容照這樣寫：
      {
        "scriptId": "【貼上指令碼ID】",
        "rootDir": "",
        "scriptExtensions": [".gs", ".js"]
      }

   接著在 unit06 裡執行 npm install，
   再用 npx clasp --version 確認裝好了。

   gas-course 最外層不要建立 package.json，
   也不要全域安裝。
   不要執行 clasp pull 或 clasp push，我會自己來。
   如果 Windows 的 PowerShell 擋下指令，
   請改用 cmd /c 執行。
   ```

7. 開啟終端機（Terminal）並切到 `gas-course`，下載線上的專案：

   ```sh
   cd unit06
   npx clasp pull
   ```

   ✅ `unit06` 裡有 `package.json`、`.clasp.json`、`appsscript.json` 和 `程式碼.gs`（英文介面是 `Code.gs`）。出現 `Not logged in.` 或 `invalid_grant` 時，執行 `npx clasp login --creds ../clasp-creds.json` 重新登入。

   準備資料夾的細節，看[每個單元的操作](../../共用資源/clasp/06_每個單元的操作.md)。

**請 AI 寫程式**

先寫兩個檔案。一個負責保管金鑰和選單，讓金鑰不會出現在程式碼裡。另一個負責和 Gemini 連線，之後每一章都會使用。

8. 貼上下列提示詞並送出：

   ```text
   我要在試算表使用 Gemini，
   想先做好選單，並把金鑰存在安全的地方。

   請在 unit06 新增檔案 00-setup.gs：
   1. onOpen()：建立「AI 工具」選單，
      依序放這些選項和要執行的函式：
      - ① 設定 Gemini 金鑰：saveGeminiKey
      - ② 建立範例回饋資料：createSampleFeedback
      - 測試 Gemini 連線：showGeminiTest
      - 分析回饋（逐筆）：analyzeFeedback
      - 產生整體分析報告：generateInsightReport
      - 為需要回覆的回饋建立 Gmail 草稿：
        createReplyDrafts（選項名稱寫成一行）
      - 清除分析結果：clearAnalysis
      這次只寫下面三個函式，其他的之後才寫
   2. saveGeminiKey()：跳出對話框讓我貼上金鑰，
      去掉前後空白，存到指令碼屬性
      GEMINI_API_KEY。空白就不要存。
      成功時顯示「✅ 金鑰已儲存」。
      金鑰不可以印出來，也不要寫在程式裡
   3. showGeminiTest()：執行 testGemini()，
      用對話框顯示「Gemini 回答：」和回答。
      testGemini 我下一步會寫在另一個檔案
   4. showResult(message)：印在執行記錄，
      也用 toast 顯示在試算表右下角

   其他檔案不要動，也不要執行 clasp push，
   我檢查後會自己上傳。
   請加上繁體中文註解。
   ```

9. 打開[提示詞 01：Gemini 共用模組](./prompts/01-gemini-module.md)，複製裡面的提示詞並送出，寫出 `01-gemini.gs`。
10. 上傳前核對：

    - [ ] 兩個檔案都沒有出現金鑰，只有 `getProperty('GEMINI_API_KEY')` 這類讀取設定的程式
    - [ ] `01-gemini.gs` 把金鑰放在 `x-goog-api-key` 標頭，不是接在網址後面

11. 在 `unit06` 執行 `npx clasp push`。

**設定金鑰並測試**

1. 重新整理**試算表**，等待選單列出現「AI 工具」。
2. 點「AI 工具 → ① 設定 Gemini 金鑰」。第一次會要求授權，依單元 01 第 02 章的方法完成；若畫面有勾選方塊，請全部勾選。授權後要再點一次同一個選項。
3. 在對話框貼上金鑰，按「確定」，應出現「✅ 金鑰已儲存」。
4. 點「AI 工具 → 測試 Gemini 連線」。等待幾秒，應出現以「Gemini 回答：」開頭的對話框，內容是 AI 的問候。

其他選項要等後面的章節寫好程式才能使用。連線一直不成功，而且金鑰沒有問題時，再對照本章檔案的 `01-gemini.gs`。

> **從選單執行時看不到執行記錄**　結果會顯示在對話框或試算表右下角。需要查看完整記錄時，請在 Apps Script 編輯器選擇函式並按「執行」。

| 錯誤訊息 | 處理方法 |
| --- | --- |
| 尚未設定 GEMINI_API_KEY | 重做步驟 2、3 |
| Gemini 金鑰無效 | 重新複製金鑰，前後不要有空格，再設定一次 |
| 金鑰尚未生效或無效 | 剛建立的金鑰等一分鐘再測試 |
| Gemini 專案需要驗證 | 依訊息中的網址，用手機掃描完成驗證。為同一個專案重新建立金鑰無法解決 |
| 使用量超過限制 | 等一分鐘再試。仍然失敗時，可能是當天的額度用完 |

公司或學校帳號可能無法建立專案或金鑰，請改用個人 Google 帳號。

<a id="area-2"></a>

## ⚠️ 金鑰安全與資料隱私

| 規則 | 說明 |
|------|------|
| 金鑰只存在**指令碼屬性** | 不寫在程式碼、不放前端網頁、不上傳 GitHub、不貼到聊天或 AI 對話 |
| 外洩就**立刻刪除** | 到 Gemini API 金鑰管理頁刪除金鑰後重新建立 |
| **免費方案**的資料可能被用來改善產品 | 不要送出個人資料、公司機密、客戶資料 |
| 正式上線用**付費方案** | 並確認資料使用條款 |

> 免費方案有每分鐘、每天的請求數限制。數字會因模型與帳號不同，請登入[額度頁](https://aistudio.google.com/rate-limit)查看自己的額度。同一個專案的所有金鑰共用額度，多建幾把金鑰不會增加次數。

本單元每次執行會用掉的請求數：

| 操作 | 請求數 |
| --- | ---: |
| 測試連線 | 1 |
| 第 04 章的六個範例 | 8 |
| 第 06 章分析 10 筆回饋 | 10 |
| 第 06 章整體報告 | 1 |
| 第 08 章回覆草稿 | 每筆「是」各 1 |

請求失敗時，程式可能自動重試，次數會再增加。額度不足時，先完成第 06 章，第 04 章只執行 `demoExtract`。

---

[⬅️ 上一章](./01_從AI幫我寫程式到程式使用AI.md) ｜ [下一章 ➔](./03_Gemini共用模組.md)
