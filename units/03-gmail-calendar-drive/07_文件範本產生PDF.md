[課程總覽](../../README.md) › [單元 03 Gmail、日曆與雲端硬碟](./README.md) › 07 延伸實作：文件範本產生 PDF

單元 03 ｜ [01](./01_準備與安全測試原則.md) · [02](./02_寄信的基本功.md) · [03](./03_範本與佔位符.md) · [04](./04_自動寄送個人化繳費通知信.md) · [05](./05_Google日曆.md) · [06](./06_Google雲端硬碟.md) · **07 延伸實作：文件範本產生 PDF** · [08](./08_課堂練習.md) · [09](./09_常見問題與自我檢核.md)

# 07 延伸實作：文件範本產生可攜式文件格式（PDF）

<a id="chapter-nav"></a>

**本章導覽** ｜ [步驟](#area-1) ｜ [指令碼屬性](#area-2) ｜ [核對 PDF 與原始資料](#area-3)

**目標：** 為每個人產生一份個人化的「繳費通知單」PDF，並附加在信中寄出。

![複製文件範本、取代佔位符、轉成 PDF，存到雲端硬碟並附加在信中，最後刪除暫存複本](../../resources/diagrams/pdf-template-flow.svg)

<a id="area-1"></a>

## 步驟

1. 執行 `createSampleTemplate`：自動建立一份範本文件，識別碼（ID）存入**指令碼屬性** `TEMPLATE_ID`
   - 打開範本調整排版（加 Logo、改字型），但保留 `{{ }}` 佔位符
2. 執行 `generatePdfs`：雲端硬碟「單元03練習/繳費通知單」出現 5 個 PDF，試算表多了「PDF」欄
3. 執行 `testSendWithPdf`：收到附有 PDF 的通知信

📄 參考答案：[`code/06-pdf-from-template.gs`](./code/06-pdf-from-template.gs)，提示詞：[提示詞 03](./prompts/03-pdf-from-template.md)

<a id="area-2"></a>

## 指令碼屬性

`PropertiesService.getScriptProperties()` 用來存放設定值（例如範本 ID），可以在編輯器左側「⚙️ 專案設定 → 指令碼屬性」查看與修改。

> 單元 06 起，Gemini API 金鑰、LINE Token 等**機密資料**都會存在這裡，而不是寫在程式碼中。

<a id="area-3"></a>

## 帶做｜核對 PDF 與原始資料

**老師示範**　開啟一份測試通知單，對照名單中的姓名和金額。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
請閱讀 unit03 的 generatePdfs 與 createPdf，列出範本、佔位符、輸出資料夾和寫回連結的位置。不要改檔或執行。
```

**讀懂結果**　文件副本用來替換內容，輸出的 PDF 連結要寫回同一人的資料列。

**動手修改**　只在練習副本中替範本加上「測試用」，用新樣本產生 PDF，不執行寄信函式。

**驗收**　五筆資料都有可開啟的 PDF，抽查首尾兩份，姓名正確且有測試字樣。

**換你試試**　如何找出找不到對應欄名的佔位符？

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./06_Google雲端硬碟.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./08_課堂練習.md)
