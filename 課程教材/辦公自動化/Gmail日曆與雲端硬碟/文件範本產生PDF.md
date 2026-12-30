[課程總覽](../../../README.md) › [Gmail、日曆與雲端硬碟](./README.md) › 延伸實作：文件範本產生可攜式文件格式（PDF）

# 延伸實作：文件範本產生可攜式文件格式（PDF）

**本章導覽** ｜ [步驟](#area-1) ｜ [指令碼屬性](#area-2) ｜ [核對 PDF 與原始資料](#area-3)

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit03-07.zip)　2 個 `.gs` 完成檔，只用來對照。程式由你請 AI 寫。

**目標：** 為每個人產生一份個人化的「繳費通知單」PDF，並附加在信中寄出。

![複製文件範本、取代佔位符、轉成 PDF，存到雲端硬碟並附加在信中，最後刪除暫存複本](../../共用資源/diagrams/pdf-template-flow.svg)

<a id="area-1"></a>

## 步驟

**開始前：先看懂流程**

🎯 **目的**　先用一個人的資料看懂「複製範本 → 填資料 → 轉成 PDF」，再請 AI 寫完整的程式。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具用一筆資料說明流程。只看回答，不要貼到專案，也不用上傳。

```text
我每個月都要幫每個人做一份繳費通知單，
只有姓名和金額不同，現在都是複製貼上。

我想用 Google 文件當範本，
讓程式幫每個人做出一份 PDF，
再把 PDF 的連結寫回名單。
原本的範本要留著，不能改到。

請用測試名單裡的一個人示範：
1. 先說明整個流程有哪幾步
2. 再給我 Apps Script 的範例
3. 告訴我產生之前，要先核對哪些欄位

這次不要寄信。

在對話裡回答就好，不要改檔案，也不要執行指令。
```

**自己核對**　順序應和上圖相同：複製範本、替換姓名與金額、轉成 PDF。原範本要保留，不能直接修改。

> **為什麼這樣寫 Prompt**　明確要求「複製範本、保留原範本」，否則程式會把你的原始範本直接替換成第一位客戶的姓名，後面所有人都會套錯資料。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 在回答的程式裡找出複製範本的 `makeCopy`，確認替換文字是在複本上進行。
3. 追問：「有一筆資料沒有姓名時，應該怎麼處理？」比較安全的做法是先停止，不要產生空白姓名的文件。

**請 AI 寫程式產生 PDF**

〈實作：自動寄送個人化繳費通知信〉已經會讀名單、填範本和寄信。這支程式沿用它們，只多做「複製文件、填入資料、轉成 PDF」，所以要請 AI 先看現有的檔案。

🎯 **目的**　沿用已經寫好的函式，替名單上的每個人產生 PDF，並把連結寫回試算表。

```text
我每個月都要幫名單上的每個人
做一份繳費通知單的 PDF，現在都是複製貼上。

請先看 unit03 現有的程式：
- 02-template.gs 的 fillTemplate 會填入資料
- 03-send-notifications.gs 會讀名單和寄信
- 05-drive.gs 的 getOrCreateFolder 會建立資料夾

再新增檔案 06-pdf-from-template.gs。
可以用的函式直接呼叫，不要重複寫。
03 裡如果沒有 getNotifyRecords() 這個函式，
請在新檔案裡寫一個，回傳名單的每一筆：
{ row: 第幾列, data: { 姓名, Email, 金額… } }

1. createSampleTemplate()
   - 建立 Google 文件「繳費通知單範本」，
     內容有標題「繳費通知單」，還有
     {{姓名}}、{{金額}}（前面加上 NT$）、
     {{截止日}}、{{開立日期}}
   - 把文件 ID 存到指令碼屬性 TEMPLATE_ID，
     並印出文件網址
2. createPdf(data, folder)，做出一個人的 PDF
   - 複製範本，只改複製出來的那一份
   - 把佔位符換成資料，開立日期用今天。
     replaceText 使用正規表示式，{ } 要先跳脫，
     跳脫的部分寫成 escapeRegex(text)
   - 先 saveAndClose，再轉成 PDF 存到 folder，
     檔名是「繳費通知單_姓名.pdf」
   - 把複製出來的文件移到垃圾桶，回傳 PDF
   - 沒有 TEMPLATE_ID 時，提醒我
     「找不到 TEMPLATE_ID，
     請先執行 createSampleTemplate()」
3. generatePdfs()，幫名單上每個人產生 PDF
   - 存到「郵件日曆練習/繳費通知單」資料夾
   - 網址寫到「PDF」欄，沒有這一欄就新增
   - 每完成一份，印出「已產生：」和檔名
4. testSendWithPdf()
   - 把第一個人的通知信附上他的 PDF，
     只寄給我自己

其他檔案不要動，也不要執行 clasp push。
請加上繁體中文註解。
```

上傳前，找出下面三個地方：

| 找找看 | 為什麼需要它 |
| --- | --- |
| `makeCopy` | 只改複本，原本的範本才會留著 |
| `saveAndClose` 在 `getAs` 之前 | 先存檔，PDF 才會是填好的內容 |
| `testSendWithPdf` 的收件人是 `getEffectiveUser` | 測試信只寄給自己 |

**產生 PDF 並寄給自己**

1. 確認〈實作：自動寄送個人化繳費通知信〉的 `testSend` 可以正常執行。
2. 在 `unit03` 執行 `npx clasp push`，重新整理編輯器。
3. 執行 `createSampleData03`，恢復 5 筆名單。
4. 執行 `createSampleTemplate`。這次多用到 Google 文件，會再要求授權一次。
5. 打開執行記錄中的範本網址，文件內應有 `{{姓名}}`、`{{金額}}`、`{{截止日}}`、`{{開立日期}}`。可以調整字型或加上標誌（Logo），但要保留這些佔位符。
6. 執行 `generatePdfs`，執行記錄應印出 5 個「已產生：繳費通知單_姓名.pdf」。
7. 回到「通知名單」，F 欄多了「PDF」與 5 個網址。打開 F2，核對姓名是王小明、金額是 NT$ 1200。
8. 執行 `testSendWithPdf`。你會收到王小明的通知，附件是「繳費通知單_王小明.pdf」。這個函式只寄給你自己。

> **每次執行都會新增檔案**　再執行 `generatePdfs`，資料夾會多出 5 個同名 PDF，工作表的網址會換成最新的一份。`createSampleTemplate` 也會建立新範本，只需執行一次。

| 遇到的狀況 | 處理方法 |
| --- | --- |
| `找不到 TEMPLATE_ID` | 先執行 `createSampleTemplate` |
| 出現 `is not defined` | 新程式用了 `unit03` 沒有的名稱。把錯誤訊息貼給 AI，請它改用現有的函式 |
| 一直修不好 | 用本章檔案的 2 個完成檔取代 `unit03` 中的同名檔案，兩個要一起換 |
| `has already been declared` | `unit03` 有兩個檔案內容重複，刪除自己寫的那一份再上傳 |

想改成自己的文件，例如報價單或證書，可參考[提示詞 03](./prompts/03-pdf-from-template.md)。

<a id="area-2"></a>

## 指令碼屬性

`PropertiesService.getScriptProperties()` 用來存放設定值，例如範本 ID。可以在編輯器左側「⚙️ 專案設定 → 指令碼屬性」查看與修改。

> 「Gemini 回饋分析」起，Gemini API 金鑰、LINE Token 等**機密資料**都會存在這裡，而不是寫在程式碼中。

<a id="area-3"></a>

## 動手做｜核對 PDF 與原始資料

1. 打開一份測試通知單，對照名單中的姓名和金額。
2. 把下方提示詞貼到 AI 工具。這一步只看 AI 的說明，不改檔也不上傳。

   🎯 **目的**　找出範本、資料夾和連結分別寫在程式的哪裡，之後要改成自己的通知單才知道改哪一行。

   ```text
   我想看懂產生 PDF 的程式，之後才知道要改哪裡。

   請看 unit03 裡的 generatePdfs 和 createPdf，
   告訴我這四件事各寫在哪裡：
   1. 用的是哪一份範本
   2. 哪些佔位符會被換成資料
   3. PDF 會存到哪個資料夾
   4. PDF 的連結怎麼寫回名單

   只要說明就好，不要改檔案，也不要執行。
   ```

3. 看懂重點：文件副本用來替換內容，輸出的 PDF 連結要寫回同一人的資料列。
4. 打開 Google 文件「繳費通知單範本」，在標題後加上「（測試用）」，再執行 `generatePdfs`。不執行寄信函式。
5. 核對結果：從 F2 和 F6 的網址開啟 PDF，姓名分別是王小明與李雅婷，標題都有「（測試用）」。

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
