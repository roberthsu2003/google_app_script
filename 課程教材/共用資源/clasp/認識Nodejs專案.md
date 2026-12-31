[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 認識 Node.js 專案

# 認識 Node.js 專案

**本章導覽** ｜ [Node.js 是什麼](#area-1) ｜ [安裝 Node.js](#area-2) ｜ [範例一：報價計算](#area-3) ｜ [範例二：幫指令取名字](#area-4) ｜ [範例三：安裝 QR code 工具](#area-5) ｜ [三個指令怎麼分](#area-6) ｜ [先猜，再弄壞](#area-7)

後面的課程有時用 `npm install`，有時用 `npx`，有時又用 `npm run`。這一章用三個小範例親手試一次，之後看到指令就知道它在做什麼。

這一章的程式都很短，由你自己輸入，不用請人工智慧（AI）工具寫。

<a id="area-1"></a>

## Node.js 是什麼

JavaScript 程式原本只能在瀏覽器裡執行。**Node.js** 讓電腦不用開瀏覽器，也能直接執行 JavaScript。課程用到的 clasp 和 Wrangler 都是用 JavaScript 寫的工具，所以要先安裝它。

**Node.js 專案**就是一個資料夾，裡面有一份 `package.json`。這份檔案像辦公室的**工具清單**，記著兩件事：

- 這個專案要用哪些工具。
- 常用的指令，各取了什麼簡短的名字。

![package.json 的 devDependencies 對應 npm install，scripts 對應 npm run，npx 直接使用裝好的工具](../diagrams/node-commands.svg)

先看過這張圖就好，做完三個範例再回來看，會更清楚。

<a id="area-2"></a>

## 安裝 Node.js

已經裝過的人，直接從「手動安裝」的第 3 步開始檢查版本。

**用 AI 工具幫你安裝**：把下方提示詞（Prompt）貼到能操作電腦與終端機（Terminal）的 AI 工具，確認它要執行的指令後再同意安裝。

🎯 **目的**　請 AI 先檢查電腦有沒有 Node.js，需要時再協助安裝。後面的工具都要靠它才能執行。

```text
我要用一些需要 Node.js 的工具，
請幫我檢查這台電腦有沒有裝好，要 22 版以上。

還沒安裝或版本太舊時，
請幫我安裝官方的 LTS（長期支援）版本。
安裝之前，先告訴我你要做什麼，等我同意。

完成後再檢查一次，告訴我現在是哪一版。
```

**手動安裝**（不使用 AI 工具時）：

1. 開啟 [nodejs.org](https://nodejs.org)，下載標示 **LTS** 的安裝檔。
2. 開啟安裝檔，一路按「下一步」或「繼續」，直到完成。
3. 開啟終端機，也就是輸入指令的視窗。

   | 系統 | 開啟方式 |
   | --- | --- |
   | Windows | 按「開始」，搜尋「命令提示字元」 |
   | Mac | 按 `Command + 空白鍵`，搜尋「終端機」 |

4. 輸入下列指令，每行按一次 Enter。

   ```bash
   node -v
   npm -v
   ```

✅ **檢查**　第一行出現 `v` 開頭的版本號，例如 `v24.1.0`，第二行也出現數字。`npm` 和 `npx` 會跟著 Node.js 一起裝好，不用另外安裝。找不到指令時，關閉終端機再重開一次。

<a id="area-3"></a>

## 範例一：用 node 執行一支程式

客戶要買 3 個無線滑鼠，每個 690 元。寫一支小程式算出總價。

1. 在「文件」建立資料夾 `node-practice`。這是練習用的，做完可以刪除。
2. 用 AI 工具或程式碼編輯器開啟這個資料夾，新增檔案 `quote.js`，輸入下列內容並存檔。

   ```js
   const price = 690;
   const quantity = 3;
   console.log('無線滑鼠 ' + quantity + ' 個，共 ' + price * quantity + ' 元');
   ```

3. 在終端機輸入 `cd` 和一個空白，把 `node-practice` 資料夾拖進視窗，再按 Enter。Windows 要輸入 `cd /d` 和一個空白。
4. 執行程式。

   ```bash
   node quote.js
   ```

✅ **檢查**　出現 `無線滑鼠 3 個，共 2070 元`。

`node 檔名` 就是「請 Node.js 執行這個檔案」。這時還沒有 `package.json`，只執行自己寫的程式並不需要它。

> 出現 `Cannot find module` 時，確認游標前面是 `node-practice`，而且檔名不是 `quote.js.txt`。

<a id="area-4"></a>

## 範例二：用 npm run 幫指令取名字

**先懂原理**　指令越長越難記，也容易打錯。把它寫進 `package.json` 的 `scripts`，取一個簡短的名字，以後說名字就好。像手機通訊錄，你按「媽媽」，手機撥的還是那串號碼。

1. 在 `node-practice` 新增檔案 `package.json`，輸入下列內容並存檔。

   ```json
   {
     "//name": "專案的名稱，才知道這份清單屬於哪個專案",
     "name": "node-practice",
     "//private": "設成 true，避免不小心公開到網路上",
     "private": true,
     "//scripts": "替指令取簡短的名字，用 npm run 加名字執行",
     "scripts": {
       "quote": "node quote.js"
     }
   }
   ```

   `"//"` 開頭的是註解，說明下一行為什麼這樣設定，npm 不會執行。這種檔案不能寫一般的註解，所以寫成欄位。

2. 用名字執行。

   ```bash
   npm run quote
   ```

✅ **檢查**　結果和範例一相同，前面多了兩行：

```text
> quote
> node quote.js

無線滑鼠 3 個，共 2070 元
```

第二行就是它**真正執行的指令**。以後看到 `npm run` 不知道在做什麼，看這一行就知道。

**忘記有哪些名字時**，只輸入 `npm run`，會列出全部的名字和對應的指令。

<a id="area-5"></a>

## 範例三：安裝別人寫好的工具

活動海報要放報名網址的 QR code。自己寫很難，但有人已經做好 `qrcode` 這個工具。別人寫好、裝了就能用的程式，叫做**套件（Package）**。

**步驟 1：寫進清單，再安裝**

1. 把 `package.json` 改成下列內容，多了 `devDependencies`，記得 `scripts` 的 `}` 後面有逗號。

   ```json
   {
     "//name": "專案的名稱，才知道這份清單屬於哪個專案",
     "name": "node-practice",
     "//private": "設成 true，避免不小心公開到網路上",
     "private": true,
     "//scripts": "替指令取簡短的名字，用 npm run 加名字執行",
     "scripts": {
       "quote": "node quote.js"
     },
     "//devDependencies": "qrcode 負責做出 QR code；版本固定，結果才會一樣",
     "devDependencies": {
       "qrcode": "1.5.4"
     }
   }
   ```

2. 照清單安裝。

   ```bash
   npm install
   ```

✅ **檢查**　資料夾多了兩樣東西：

| 多了什麼 | 用途 |
| --- | --- |
| `node_modules` | 裝好的工具放在這裡。`qrcode` 還需要別的套件幫忙，所以裡面不只一個資料夾 |
| `package-lock.json` | 記下實際安裝的版本，自動產生，不用修改 |

**步驟 2：用 npx 使用工具**

```bash
npx qrcode -o qr.png https://www.google.com
```

✅ **檢查**　出現 `saved qrcode to: qr.png`，資料夾多了圖片 `qr.png`。用手機掃描，會開啟 Google 首頁。

這行指令拆開來看：

| 文字 | 意思 |
| --- | --- |
| `npx` | 使用這個專案裝好的工具 |
| `qrcode` | 工具的名稱 |
| `-o qr.png` | 把結果存成 `qr.png` |
| `https://www.google.com` | 要做成 QR code 的網址 |

**步驟 3：改用 npm run**

每次都打這麼長很麻煩，幫它取個名字。

1. 把 `scripts` 改成下列內容，注意第一行結尾多了逗號。

   ```json
   "scripts": {
     "quote": "node quote.js",
     "qr": "qrcode -o qr.png https://www.google.com"
   },
   ```

2. 刪除 `qr.png`，再執行：

   ```bash
   npm run qr
   ```

✅ **檢查**　`qr.png` 又出現了。`npm run qr` 和剛才那一長串 `npx`，做的是**同一件事**。

> **為什麼 `scripts` 裡沒有寫 `npx`？** `npm run` 會自己到 `node_modules` 找工具，所以可以省略。

<a id="area-6"></a>

## 三個指令怎麼分

| 指令 | 白話意思 | 什麼時候用 |
| --- | --- | --- |
| `npm install` | 照清單把工具裝好 | 新專案第一次使用，或清單改過 |
| `npx 工具名稱` | 直接使用某個工具 | `scripts` 沒有取名字的指令 |
| `npm run 名字` | 執行取好名字的指令 | `scripts` 有這個名字 |

不知道該用哪一個時，**打開 `package.json` 看 `scripts`**。有名字就用 `npm run`，沒有就用 `npx`。

後面課程會用到的指令，都是同樣的道理：

| 課程的指令 | 真正執行的 | 為什麼這樣用 |
| --- | --- | --- |
| `npx clasp push` | clasp 的上傳功能 | 指令已經很短，不用取名字 |
| `npm run dev` | `wrangler dev` | 做網站時常用，取了名字 |
| `npm run deploy` | `wrangler deploy` | 同上 |
| `npx wrangler login` | Wrangler 的登入功能 | 偶爾才用，沒有取名字 |

> 有些文件會寫 `npm test`，它就是 `npm run test`。只有 `test`、`start` 等少數名字可以省略 `run`，其他都不行。

<a id="area-7"></a>

## 動手做｜先猜，再弄壞

下面三種錯誤，後面的課程很常遇到。每次只做一項，先寫下猜測再執行，看完就復原，再做下一項。

| 改什麼 | 先猜 | 實際結果 | 怎麼復原 |
| --- | --- | --- | --- |
| 故意打錯名字，執行 `npm run qoute` | 會自動找到最像的名字嗎？ | `Missing script: "qoute"`。名字要完全相同 | 打對名字 |
| 刪除 `node_modules` 資料夾，執行 `npm run quote`，再執行 `npm run qr` | 兩個都會失敗嗎？ | `quote` 正常，它只用到 Node.js。`qr` 失敗，Mac 顯示 `command not found`，Windows 顯示「不是內部或外部命令」 | 執行 `npm install` |
| 執行 `cd ..` 到外面一層，再執行 `npm run quote` | 找得到嗎？ | `ENOENT` 和 `Could not read package.json`。這一層沒有清單 | 執行 `cd node-practice` |

✅ **檢查**　復原後，`npm run quote` 和 `npm run qr` 都能執行。

第二項也說明了 `node_modules` 為什麼**不用備份或交給別人**：只要有 `package.json`，執行 `npm install` 就能裝回來。

> ⚠️ 使用 `npx` 時，若出現 `Need to install the following packages`，表示這個專案沒有裝這個工具，它想從網路下載。先輸入 `n` 取消，檢查位置和工具名稱，不要直接同意。

## 換你試試

1. 把滑鼠數量改成 10 個，用 `npm run` 執行，應出現 6900 元。
2. 新增名字 `site`，把公司網址做成 `site.png`，不要蓋掉 `qr.png`。
3. 新增名字 `all`，一次完成報價和 QR code。提示：用 `&&` 連接兩個指令，前一個成功才會做下一個。

<details>
<summary>查看答案</summary>

第 1 題只改 `quote.js` 的 `quantity`，`package.json` 不用動。第 2、3 題的 `scripts` 如下，把網址換成你公司的：

```json
"scripts": {
  "quote": "node quote.js",
  "qr": "qrcode -o qr.png https://www.google.com",
  "site": "qrcode -o site.png https://www.example.com",
  "all": "npm run quote && npm run qr"
},
```

執行 `npm run site` 和 `npm run all` 核對。出現 `EJSONPARSE` 時，檢查逗號：每一行後面都要有，最後一行不能有。

</details>

**自我檢核**

- [ ] 我說得出 `npm install`、`npx`、`npm run` 各做什麼。
- [ ] 看到 `npm run deploy`，我知道去哪裡查它真正執行的指令。
- [ ] `node_modules` 不見了，我知道怎麼裝回來。

練習完可以刪除整個 `node-practice`，後面的章節不會用到。

---

[下一章 ➔](./準備電腦與資料夾.md)
