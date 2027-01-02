[課程總覽](../../../README.md) › [Gmail、日曆與雲端硬碟](./README.md) › 延伸實作：文件範本產生可攜式文件格式（PDF）

# 延伸實作：文件範本產生可攜式文件格式（PDF）

**本章導覽** ｜ [步驟](#area-1) ｜ [指令碼屬性](#area-2) ｜ [核對 PDF 與原始資料](#area-3)

**工作資料夾**　`unit03`　開始前，先確認 `gas-course/AGENTS.md` 寫的是這個資料夾。

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit03-07.zip)　2 個 `.gs` 完成檔，只用來對照。程式由你請 AI 寫。

**目標：** 為每個人產生一份個人化的「繳費通知單」PDF，並附加在信中寄出。

![複製文件範本、取代佔位符、轉成 PDF，存到雲端硬碟並附加在信中，最後刪除暫存複本](../../共用資源/diagrams/pdf-template-flow.svg)

<a id="area-1"></a>

## 步驟

**請 人工智慧（AI） 寫程式產生 PDF**

〈實作：自動寄送個人化繳費通知信〉已經會讀名單、填範本和寄信。這支程式沿用它們，只多做「複製文件、填入資料、轉成 PDF」，所以要請 AI 先看現有的檔案。

📘 **要學的觀念**

- **複製再修改**　每個人都從範本複製一份，原本的範本保持乾淨
- **填入資料**　和信件範本一樣，把 `{{姓名}}` 換成真正的姓名
- **轉檔再清理**　複本轉成 PDF 後就丟掉，不會越積越多
- **指令碼屬性**　把範本的 ID 記下來，下次執行還找得到

🎯 **目的**　沿用已經寫好的函式，替名單上的每個人產生 PDF，並把連結寫回試算表。

```text
我每個月都要幫名單上的每個人
做一份繳費通知單的 PDF，現在都是複製貼上。
我想讓程式用一份 Google 文件當範本，
自動做出每個人的 PDF。

1. 先幫我做一份「繳費通知單範本」，內容有
   {{姓名}}、NT$ {{金額}}、{{截止日}}、{{開立日期}}
2. 幫「通知名單」的每個人產生 PDF
   - 開立日期用今天，檔名是「繳費通知單_姓名.pdf」
   - 存到「郵件日曆練習/繳費通知單」資料夾
   - 名單右邊加一欄「PDF」，放每個人的檔案網址
3. 把第一個人的通知信附上他的 PDF，
   只寄給我自己檢查

原本的範本不能被改到，做完也不要留下暫存的文件。
還沒有範本就產生 PDF 時，請告訴我要先做哪一步。

unit03 已經有讀名單、填範本、寄信和建立資料夾的功能，
請先看過，直接使用，不要重複寫。
檔名和名稱請照教材取，之後的練習會再用到：
- 檔案：unit03/gs/06-pdf-from-template.gs
- 依照上面的順序：createSampleTemplate、
  generatePdfs、testSendWithPdf
- createPdf：做出一個人的 PDF
- escapeRegex：需要處理 {{ }} 這種符號時使用
- 範本的 ID 存在指令碼屬性 TEMPLATE_ID
請加上繁體中文註解。
```

🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

🎯 **目的**　看懂一份範本怎麼變成一個人的 PDF，之後才能改成報價單或證書。

```text
程式寫好了，我想看懂它。
請在 unit03/gs/06-pdf-from-template.gs 加上教學用的註解，
告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
- 範本在哪裡被複製，為什麼不直接修改
- 姓名和金額怎麼填進文件
- 怎麼轉成 PDF，存到哪個資料夾
- 暫存的複本什麼時候清掉
- 範本的 ID 存在哪裡、怎麼拿出來

請用王小明的通知單，從頭到尾說明一次。
只加註解，程式的做法不要改。
```

上傳前，找出下面三個地方：

| 找找看 | 為什麼需要它 |
| --- | --- |
| `makeCopy` | 只改複本，原本的範本才會留著 |
| `saveAndClose` 在 `getAs` 之前 | 先存檔，PDF 才會是填好的內容 |
| `testSendWithPdf` 的收件人是 `getEffectiveUser` 或 `getActiveUser` | 測試信只寄給自己 |

**產生 PDF 並寄給自己**

1. 確認〈實作：自動寄送個人化繳費通知信〉的 `testSend` 可以正常執行。
2. 在 `unit03` 執行 `npx clasp push`，重新整理編輯器。
3. 執行 `createSampleData03`，恢復 5 筆名單。
4. 執行 `createSampleTemplate`。這次多用到 Google 文件，會再要求授權一次。
5. 打開執行記錄中的範本網址，文件內應有 `{{姓名}}`、`{{金額}}`、`{{截止日}}`、`{{開立日期}}`。可以調整字型或加上標誌（Logo），但要保留這些佔位符。
6. 執行 `generatePdfs`，「繳費通知單」資料夾應有 5 個「繳費通知單_姓名.pdf」。
7. 回到「通知名單」，F 欄多了「PDF」與 5 個網址。打開 F2，核對姓名是王小明、金額是 NT$ 1200。
8. 執行 `testSendWithPdf`。你會收到王小明的通知，附件是「繳費通知單_王小明.pdf」。這個函式只寄給你自己。

> **每次執行都會新增檔案**　再執行 `generatePdfs`，資料夾會多出 5 個同名 PDF，工作表的網址會換成最新的一份。`createSampleTemplate` 也會建立新範本，只需執行一次。

| 遇到的狀況 | 處理方法 |
| --- | --- |
| 訊息說找不到範本或 `TEMPLATE_ID` | 先執行 `createSampleTemplate` |
| 出現 `is not defined` | 新程式用了 `unit03` 沒有的名稱。把錯誤訊息貼給 AI，請它改用現有的函式 |
| 一直修不好 | 用本章檔案的 2 個完成檔取代 `unit03/gs` 中的同名檔案，兩個要一起換 |
| `has already been declared` | `unit03` 有兩個檔案內容重複，刪除自己寫的那一份再上傳 |

想改成自己的文件，例如報價單或證書，可參考[提示詞 03](./prompts/03-pdf-from-template.md)。

<a id="area-2"></a>

## 指令碼屬性

`PropertiesService.getScriptProperties()` 用來存放設定值，例如範本 ID。可以在編輯器左側「⚙️ 專案設定 → 指令碼屬性」查看與修改。

> 「Gemini 回饋分析」起，Gemini API 金鑰、LINE Token 等**機密資料**都會存在這裡，而不是寫在程式碼中。

<a id="area-3"></a>

## 動手做｜核對 PDF 與原始資料

1. 打開一份測試通知單，對照名單中的姓名和金額。
2. 看懂重點：文件副本用來替換內容，輸出的 PDF 連結要寫回同一人的資料列。
3. 打開 Google 文件「繳費通知單範本」，在標題後加上「（測試用）」，再執行 `generatePdfs`。不執行寄信函式。
4. 核對結果：從 F2 和 F6 的網址開啟 PDF，姓名分別是王小明與李雅婷，標題都有「（測試用）」。

**換你試試**　產生前先找出名單沒有的佔位符。在 `06-pdf-from-template.gs` 最下方加入下列函式並上傳：

```javascript
// 檢查範本中的佔位符，名單沒有這一欄就印出來
function checkTemplate03() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('TEMPLATE_ID');
  const text = DocumentApp.openById(id).getBody().getText();
  const marks = text.match(/{{.*?}}/g) || [];
  const data = getNotifyRecords()[0].data;

  marks.forEach(mark => {
    const key = mark.slice(2, -2).trim();
    // 開立日期由程式產生，不在名單中
    if (key !== '開立日期' && !(key in data)) {
      console.log('名單沒有這一欄：' + mark);
    }
  });
  console.log('檢查完成');
}
```

先執行一次，應只印出「檢查完成」。在範本加上 `{{地址}}` 再執行，應多印出「名單沒有這一欄：{{地址}}」。測完刪除範本中的 `{{地址}}`。

---

[⬅️ 上一章](./Google雲端硬碟.md) ｜ [下一章 ➔](./課堂練習.md)
