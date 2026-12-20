[課程總覽](../../README.md) › [單元 03 Gmail、日曆與雲端硬碟](./README.md) › 06 Google 雲端硬碟

單元 03 ｜ [01](./01_準備與安全測試原則.md) · [02](./02_寄信的基本功.md) · [03](./03_範本與佔位符.md) · [04](./04_自動寄送個人化繳費通知信.md) · [05](./05_Google日曆.md) · **06 Google 雲端硬碟** · [07](./07_文件範本產生PDF.md) · [08](./08_課堂練習.md) · [09](./09_常見問題與自我檢核.md)

# 06 Google 雲端硬碟

<a id="chapter-nav"></a>

**本章導覽** ｜ [迭代器：hasNext() 與 next()](#area-1) ｜ [盤點雲端硬碟檔案](#area-2)

**自學提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請產生 Apps Script 範例，列出指定測試資料夾第一層的檔名與數量。再解釋建立、搜尋、移動、分享分別可能改變哪些資料。不要加入刪除或分享操作。
先在對話中給出範例與檢查方式，不改檔、不執行指令。程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　兩個測試檔和一個空子資料夾應算 2 個檔案。在子資料夾放一個檔案後仍為 2。

執行 [`code/05-drive.gs`](./code/05-drive.gs)（都在「單元03練習」資料夾中操作）：

| 函式 | 示範內容 |
|------|---------|
| `demoCreate` | 建立資料夾與文字檔 |
| `demoListFiles` | 列出資料夾中的檔案 |
| `demoOrganize` | 依建立年月建立子資料夾並移動檔案 |
| `demoSearchFiles` | 依檔名搜尋 |
| `demoShare` | 設定「知道連結的人可以檢視」 |

<a id="area-1"></a>

## 迭代器：hasNext() 與 next()

`getFiles()`、`getFoldersByName()` 回傳的不是陣列，而是「迭代器」，要一個一個取出：

```javascript
const files = folder.getFiles();
while (files.hasNext()) {      // 還有下一個嗎？
  const file = files.next();   // 取出下一個
  console.log(file.getName());
}
```

`getOrCreateFolder(名稱)` 是很常用的共用函式：資料夾存在就取得，不存在就建立。

[↑ 回到本章導覽](#chapter-nav)

<a id="area-2"></a>

## 帶做｜盤點雲端硬碟檔案

**老師示範**　展示專用練習資料夾中兩個不同名稱的檔案。

**學生跟做**　將下方提示詞貼到 Antigravity App。若有改檔，依[自學步驟](../../resources/ai-prompt-guide.md#自學操作)自行檢查、同步並驗證。

```text
閱讀 unit03 的 demoListFiles，新增 countFiles03，只計算指定練習資料夾第一層檔案數，不移動、不分享、不列檔名。
```

**讀懂結果**　`hasNext` 先檢查還有沒有項目，`next` 才取出下一個檔案。

**動手修改**　新增一個空的子資料夾，再執行同一函式。

**驗收**　第一層仍為兩個檔案，空資料夾不算一個檔案。

**換你試試**　如何改成只統計可攜式文件格式（PDF）？

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./05_Google日曆.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./07_文件範本產生PDF.md)
