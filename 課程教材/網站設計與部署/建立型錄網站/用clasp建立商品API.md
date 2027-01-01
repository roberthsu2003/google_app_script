[課程總覽](../../../README.md) › [建立型錄網站](./README.md) › 用 clasp 建立商品 API

# 用 clasp 建立商品 API

**本章導覽** ｜ [建立專案並安裝 clasp](#area-6) ｜ [建立試算表與專案](#area-1) ｜ [請 AI 寫程式建立商品](#area-2) ｜ [請 AI 寫商品 API](#area-3) ｜ [部署並取得網址](#area-4) ｜ [動手做｜確認成本不會外流](#area-5)

**工作資料夾**　`catalog/gas`　本章會建立它，再把它寫進 `gas-course/AGENTS.md`。

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit07-03.zip)　內有 2 個 `.gs` 完成檔，只用來對照。這一章的程式由你請 AI 寫。

商品資料要交給同事維護，所以改放在試算表。這一章建立 **應用程式介面（API）** ，也就是讓其他程式用網址查詢資料的入口。

這一章完成後，`catalog` 會長成下圖的樣子。現在不用自己建立這些檔案，照著每一節做就會產生。

![〈用 clasp 建立商品 API〉完成後的資料夾：catalog/gas 有 clasp 的設定檔和兩個請 AI 寫的程式，catalog/web 維持〈用 Wrangler 部署網頁〉的內容](../../共用資源/diagrams/catalog-gas-folders.svg)

<a id="area-6"></a>

## 動手做｜建立專案並安裝 clasp

clasp 是 Google 提供的套件（Package），負責把電腦裡的 `.gs` 程式上傳到 Apps Script。它和 Wrangler 各管一個資料夾，所以各有一份工具清單 `package.json`：

| 位置 | `package.json` | 安裝的套件 |
| --- | --- | --- |
| `gas-course` 最外層 | 本單元不需要 | 無 |
| `catalog/web` | 〈用 Wrangler 部署網頁〉已建立 | `wrangler` |
| `catalog/gas` | 本章建立 | `@google/clasp` |

這樣分開，在哪個資料夾就用哪個工具，不會弄錯。由你自己建立並安裝工具，再請 AI 整理和加上註解。

> 之前的單元已經在 `gas-course` 最外層裝過 clasp？那一份保留就好，不會互相影響。

**自己建立 Node.js 專案**　開啟終端機（Terminal）並切到 `gas-course`，一次輸入一行：

```sh
cd catalog
mkdir gas
cd gas
npm init -y
npm install -D -E @google/clasp@3.4.1
npm ls --depth=0
```

每個新專案都是同樣的順序：建立資料夾、進入資料夾、建立工具清單、安裝 clasp、核對。

✅ 游標前面是 `gas`，清單只有 `@google/clasp@3.4.1`。`mkdir` 說資料夾已經存在時，先看裡面有什麼，不要繼續。

**告訴 AI 現在的工作資料夾**　打開 `gas-course/AGENTS.md`，改成下面這一行。存檔後開新對話，AI 才會讀到新的內容。

```md
目前的工作資料夾：catalog/gas
```

🎯 **目的**　整理剛才建立的專案，並擋下不可以上傳到 GitHub 的登入檔案。

**練習提示詞**　用人工智慧（AI）工具開啟 `gas-course`，貼上這段提示詞（Prompt）並送出。

```text
我的型錄網站放在 catalog/web，已經裝好 Wrangler。
接下來要用 clasp 把 Apps Script 程式上傳到 Google，
我已經在 catalog/gas 建立 Node.js 專案，
也裝好 clasp 3.4.1 版，請不要重新安裝。
請幫我整理這個專案。

- 專案名稱改成 catalog-gas
- 整理 package.json，只留專案名稱和 clasp，
  並設定成不會公開到網路上
- 套件不可以上傳到 GitHub，登入用的檔案也不行：
  .clasprc.json、clasp-creds.json
  和 client_secret 開頭的 .json 檔
- package.json 的每一項都要用繁體中文註解，
  說明它的用途，以及為什麼要這樣設定。
  註解寫成 "//" 開頭的欄位，檔案才讀得到
- catalog/gas 裡已經有程式檔時，
  先停下來告訴我，不要蓋掉

只要整理好就好，不要改 catalog/web，也不要登入。

完成後請把 package.json 和 .gitignore 的內容
完整列出來給我核對。
```

**核對設定**　打開 `catalog/gas/package.json`，和下面逐項比對。`"//"` 開頭的是註解，npm 不會執行，文字可以和下面不同，但每一項都要說明原因。

```json
{
  "//name": "專案的名稱，才知道這份清單屬於哪個專案",
  "name": "catalog-gas",
  "//private": "設成 true，避免不小心公開到網路上",
  "private": true,
  "//devDependencies": "clasp 負責下載和上傳程式；版本固定，操作才會和教材一樣",
  "devDependencies": {
    "@google/clasp": "3.4.1"
  }
}
```

`.gitignore` 列出不能上傳到 GitHub 的檔案。`#` 開頭的是註解，文字可以不同：

```gitignore
# 套件，換電腦時重新安裝就有，不用上傳
node_modules/
# 登入 Google 用的檔案，等同密碼，絕對不可以公開
.clasprc.json
clasp-creds.json
client_secret*.json
```

| 核對 | 不對時，把這句話貼給 AI |
| --- | --- |
| clasp 的版本是 `3.4.1`，前面沒有 `^` | 「clasp 請固定用 3.4.1 版，再重新安裝。」 |
| 每一項都有註解，說明為什麼這樣設定 | 「請幫每一項設定補上繁體中文註解，說明為什麼要這樣設定。」 |
| `.gitignore` 擋下套件和登入用的檔案 | 「請在 .gitignore 補上講義列出的檔案，不要上傳到 GitHub。」 |
| `gas-course` 最外層沒有多出 `package.json` | 「工具只能裝在 catalog/gas 裡，請移除最外層剛才多裝的檔案。」 |

> AI 建議執行 `npm audit fix` 時不要同意，它會改掉課程使用的版本。Windows 的 PowerShell 擋下指令時，請 AI 改用 cmd 執行。

**自己核對**　回到終端機，在 `catalog/gas` 執行：

> **為什麼這樣寫 Prompt**　特別交代「`catalog/web` 已經裝好 Wrangler，clasp 裝在另一個資料夾 `catalog/gas`」，讓兩個工具各管各的資料夾、不會互相污染。

```sh
npm ls --depth=0
npx clasp --version
```

- [ ] `npm ls` 只列出 `@google/clasp@3.4.1`
- [ ] 下一個指令顯示 `3.4.1`

安裝時出現 `npm warn deprecated` 可以略過。看到 `(empty)` 或 `UNMET DEPENDENCY`，表示還沒裝好，在 `catalog/gas` 再執行一次 `npm install`。

**確認已登入 Google**

1. 在 `catalog/gas` 執行：

   ```sh
   npx clasp show-authorized-user
   ```

2. 看到 `You are logged in as` 和你的課程信箱，就可以進行下一節。
3. 還沒登入時，先開啟 [Apps Script 設定頁](https://script.google.com/home/usersettings)，把「Google Apps Script API」打開。
4. 依[建立用戶端並登入](../../共用資源/clasp/建立用戶端並登入.md)完成步驟 1～4，取得識別證 `clasp-creds.json`。步驟 5 不用做。
5. 把 `clasp-creds.json` 放進 `catalog/gas`。其他單元也在使用時，用複製的，`gas-course` 最外層的那一份留著。
6. 打開 `catalog/gas/.gitignore`，確認有 `clasp-creds.json` 這一行，再執行：

   ```sh
   npx clasp login --creds clasp-creds.json
   ```

7. 在瀏覽器選擇課程帳號並允許，再執行一次步驟 1。

登入一次後，其他專案也能使用。課程的用戶端每 7 天要重新登入，所以這個檔案要留著，到時再執行一次步驟 6 的指令。

> `clasp-creds.json` 是你的識別證。`.gitignore` 會讓 Git 略過它，`npx clasp push` 也不會上傳它。但是壓縮資料夾，或把資料夾拖曳到 GitHub 網頁時，它會一起傳出去，請先移除。

<a id="area-1"></a>

## 建立試算表與專案

1. 建立一份新的 Google 試算表，命名為「商品型錄」。
2. 選「擴充功能 → Apps Script」，開啟「⚙️ 專案設定」，複製「指令碼 ID」。
3. 在 `catalog/gas` 新增檔案 `.clasp.json`，檔名最前面有一個點。貼上下列內容，把「貼上指令碼ID」換成剛才複製的值，保留引號，再存檔：

   ```json
   {
     "//scriptId": "線上專案的編號；填錯會把程式傳到別的專案",
     "scriptId": "貼上指令碼ID",
     "//rootDir": "程式都放在 gs 資料夾，和設定檔分開，比較好管理",
     "rootDir": "gs",
     "//scriptExtensions": ".gs 放前面，下載的檔名才會和線上編輯器一樣",
     "scriptExtensions": [".gs", ".js"]
   }
   ```

   | 內容 | 用途 |
   | --- | --- |
   | `scriptId` | 這個資料夾要連到哪一個 Apps Script 專案 |
   | `rootDir` | 程式放在哪裡，`gs` 表示放在裡面的 `gs` 資料夾 |
   | `scriptExtensions` | 下載的程式使用 `.gs` 結尾，和編輯器相同 |

4. 在 `catalog/gas` 執行，把線上的專案下載下來：

   ```sh
   npx clasp pull
   ```

✅ **檢查**　`catalog/gas` 裡多了 `gs` 資料夾，裡面有 `appsscript.json` 和 `程式碼.gs`。英文介面的檔名是 `Code.gs`。

| 看到的狀況 | 處理方法 |
| --- | --- |
| `Project settings not found` | 位置不在 `catalog/gas`，或檔名不是 `.clasp.json` |
| 找不到專案或 `Invalid script ID` | 重新複製指令碼 ID，確認前後沒有多餘的文字 |
| 說 API 沒有啟用 | 回到上一節的步驟 3，打開後等幾分鐘再試 |
| 下載的檔案是 `.js` 結尾 | 刪除那些 `.js` 檔，核對 `scriptExtensions`，再執行一次 `npx clasp pull` |

<a id="area-2"></a>

## 請 AI 寫程式建立商品

這一章會請 AI 寫兩個檔案，一次寫一個，確認正確再寫下一個：

| 檔案 | 做什麼 | 誰會執行它 |
| --- | --- | --- |
| `00-setup.gs` | 在試算表放入 6 筆商品 | 你，只執行一次 |
| `01-catalog-api.gs` | 讀取商品，用網址回傳 | 每個打開網址的人 |

**為什麼要用程式建立商品？** 用手打也可以。用程式有兩個好處：欄位名稱不會打錯，也能順便**記下試算表的 ID**。之後有人打開網址時，沒有人開著試算表，程式要靠這個 ID 才找得到資料。

### 步驟 1：請 AI 寫 00-setup.gs

🎯 **目的**　建立「商品」工作表並放入範例。之後同事直接在試算表改價格和庫存，不用改程式。

**練習提示詞**　用 AI 工具開啟 `gas-course`，貼上這段提示詞並送出。

```text
我要做商品型錄網站，商品資料想放在 Google 試算表，
讓同事自己改價格和庫存。
請先幫我寫一支程式，把範例商品放進試算表。

請寫在新檔案 catalog/gas/gs/00-setup.gs。
我執行 setup07 之後，要看到：
1. 「商品」工作表有下面的 6 筆商品，
   標題要明顯，往下捲動時也看得到
2. 執行記錄印出「已建立 6 筆商品」

也要記住這份試算表，把它的 ID 存到指令碼屬性
CATALOG_SPREADSHEET_ID。之後有人打開網址時，
程式要靠它找到資料。

「商品」工作表裡已經有資料的話，
請停下來告訴我，不要蓋掉同事改過的內容。

工作表的名稱請取名為 PRODUCT_SHEET，
下一支程式也要使用。

商品資料（價格、庫存和成本是數字）：
編號 | 名稱 | 分類 | 價格 | 庫存 | 說明 | 成本
P001 | 人體工學椅 | 辦公家具 | 4800 | 12 | 可調整椅背與扶手高度 | 3100
P002 | 電動升降桌 | 辦公家具 | 12800 | 3 | 桌面寬 140 公分，可記憶高度 | 8900
P003 | 27 吋螢幕 | 電腦周邊 | 6500 | 0 | 可旋轉直立，附 USB-C 接頭 | 4700
P004 | 無線滑鼠 | 電腦周邊 | 690 | 45 | 靜音按鍵，可連接兩台電腦 | 380
P005 | A4 影印紙 | 文具耗材 | 550 | 80 | 一箱 5 包，每包 500 張 | 410
P006 | 白板筆組 | 文具耗材 | 180 | 26 | 黑、藍、紅、綠各一支 | 95

請加上繁體中文註解。
其他檔案不要動，也不要上傳，我檢查後會自己來。
```

### 步驟 2：上傳前，先看懂程式

打開 `00-setup.gs`，找出下面三個地方。AI 寫的文字可能不同，做的事情要相同：

| 找找看 | 為什麼需要它 |
| --- | --- |
| `getLastRow()` 之類的檢查 | 已經有資料就停止，避免蓋掉同事改過的價格 |
| `setValues` | 一次寫入整張表，比一格一格寫快 |
| `setProperty('CATALOG_SPREADSHEET_ID', …)` | 記下試算表的 ID，網址才知道要讀哪一份 |

找不到時，直接問 AI：「哪一行負責檢查工作表已經有資料？」

### 步驟 3：上傳並驗證

1. 在 `catalog/gas` 執行：

   ```sh
   npx clasp push
   ```

   只會上傳 `gs` 資料夾裡的檔案，`package.json` 和 `node_modules` 會留在電腦裡。

2. 重新整理 Apps Script 編輯器，開啟 `00-setup.gs`，執行 `setup07`。第一次會要求授權，請用課程帳號完成。
3. 回到試算表，核對「商品」工作表。
4. 再執行一次 `setup07`，測試它會不會蓋掉資料。

✅ **檢查**

- [ ] 「商品」工作表有 1 列標題和 6 筆商品，最右邊是「成本」
- [ ] 「⚙️ 專案設定 → 指令碼屬性」有 `CATALOG_SPREADSHEET_ID`
- [ ] 第二次執行會停止並說明原因，商品仍是 6 筆

「成本」是公司內部的資料，下一支程式要確保它不會被客戶看到。

<a id="area-3"></a>

## 請 AI 寫商品 API

**為什麼需要這支程式？** 網站不能直接讀你的試算表。如果把整份試算表設成公開，客戶就會看到成本。所以請一支程式站在中間：它讀整張表，只把可以公開的欄位交出去。

做法是列出「**可以公開**」的欄位，而不是列出「不能公開」的。同事日後新增「供應商」欄時，因為不在清單裡，自然不會流出去。

### 步驟 1：請 AI 寫 01-catalog-api.gs

🎯 **目的**　讓網站用網址就能讀到商品，同時確保「成本」這類內部資料不會公開。

```text
商品已經放進試算表了。
接下來我要讓網站用網址就能讀到商品，
但是「成本」是公司內部的資料，絕對不能公開。

請先看 catalog/gas/gs/00-setup.gs，
再新增檔案 catalog/gas/gs/01-catalog-api.gs：

1. 在最上面列出可以公開的欄位，取名 PUBLIC_FIELDS：
   編號、名稱、分類、價格、庫存、說明
   不在清單裡的欄位都不可以回傳，
   以後試算表多了新欄位，也不會自動公開
2. 打開網址加上 ?action=list，就回傳所有的商品：
   成功 { "ok": true, "data": [ 商品 ] }
   失敗 { "ok": false, "error": "原因" }
3. 沒有人開著試算表時，也要讀得到。
   試算表的 ID 在 CATALOG_SPREADSHEET_ID
4. 試算表中間有空白列時要略過，
   欄位換了順序也不能讀錯

這兩種情況請告訴對方原因：
- 沒有加 ?action=list：
  「不支援的查詢，請使用 ?action=list」
- 還沒執行 setup07：
  「找不到試算表 ID，請先執行 setup07」

也請寫一個函式 testCatalogApi，
假裝有人打開 ?action=list，把結果印出來，
讓我不用部署就能先測試。

請加上繁體中文註解。
其他檔案不要動，也不要上傳。
```

### 步驟 2：上傳前，先看懂程式

🎯 **目的**　請 AI 指出答案在哪一行，再自己去找，確認你看懂程式怎麼讀商品、怎麼藏住成本。

還看不懂程式時，用這段**練習提示詞**請 AI 帶你找。只看回答，不改檔，也不上傳。

```text
我是初學者，想看懂 catalog/gas/gs/01-catalog-api.gs
這個程式，請用簡單的話告訴我：

1. 有人打開網址時，程式會先跑哪個函式？
2. 商品是從哪裡讀來的？
3. 試算表裡明明有「成本」，為什麼網址看不到？
4. 如果我忘了執行 setup07，會看到什麼訊息？

每一題請告訴我答案在哪一行，我想自己找找看。
只要說明就好，不要改檔案，也不要執行指令。
```

**自己核對**　依 AI 說的位置，在程式裡找到這四件事：

- [ ] 先執行的是 `doGet`
- [ ] 有一段程式用 `openById` 打開試算表，讀取「商品」工作表
- [ ] 「成本」不在 `PUBLIC_FIELDS` 裡
- [ ] 忘了執行 `setup07`，會看到「找不到試算表 ID，請先執行 setup07」

### 步驟 3：上傳並驗證

1. 在 `catalog/gas` 再執行一次 `npx clasp push`。
2. 重新整理編輯器，開啟 `01-catalog-api.gs`，執行 `testCatalogApi`。
3. 在執行記錄核對結果。

✅ **檢查**

- [ ] 出現 `"ok":true`
- [ ] 有 P001 到 P006，共 6 筆商品
- [ ] 找不到「成本」，也找不到 `3100` 這個數字

結果不對時，把看到的內容告訴 AI，一次只改一個地方：

🎯 **目的**　把預期和實際的結果一起告訴 AI，先找出原因，再只改有問題的地方。

```text
我執行 testCatalogApi，結果和我想的不一樣。
我以為會看到：6 筆商品，而且沒有「成本」
實際看到的是：【貼上執行記錄】

請先告訴我為什麼會這樣，再說明要改哪一行。
只改 catalog/gas/gs/01-catalog-api.gs，
其他檔案不要動，也不要上傳。
```

<details>
<summary>試了幾次還是不行，用完成檔對照</summary>

1. 打開 `unit07-03.zip` 裡同名的檔案，和你的程式並排比較，找出不同的地方。
2. 仍然找不到原因時，用完成檔**取代** `catalog/gas/gs` 裡同名的檔案，再執行 `npx clasp push`。

同一個函式只能有一份。檔名不同的兩份程式都放進去，會出現 `has already been declared`，或執行到不是你要的那一份。

</details>

<a id="area-4"></a>

## 部署並取得網址

1. 在 Apps Script 編輯器選「部署 → 新增部署作業」。
2. 類型選「網頁應用程式」。
3. 「執行身分」選自己，「誰可以存取」選「**所有人**」。
4. 按「部署」，複製結尾是 `/exec` 的網址，先存在自己的記事本。
5. 用瀏覽器的無痕視窗開啟這個網址，結尾加上 `?action=list`。

✅ **檢查**　不用登入就看到 `"ok":true` 和 6 筆商品，而且找不到「成本」。

| 看到的狀況 | 處理方法 |
| --- | --- |
| Google 登入畫面 | 編輯部署作業，存取權改成「所有人」 |
| 不支援的查詢 | 網址結尾要有 `?action=list` |
| 找不到試算表 ID | 在編輯器執行 `setup07` |

這個網址不需要密碼，知道的人都能查詢商品。會公開的內容，只能是願意讓客戶看到的資料。

<a id="area-5"></a>

## 動手做｜確認成本不會外流

1. 在無痕視窗按 Ctrl+F（Mac 按 Command+F），搜尋「成本」，應該找不到。
2. 在試算表最右邊新增一欄「供應商」，填入「測試供應商」。
3. 重新整理網址，再搜尋「供應商」。
4. 核對結果：仍然找不到。測完刪除這一欄。

**換你試試**　若要公開新的「保固」欄，除了在試算表填資料，還要做哪些事？

答案：在 `PUBLIC_FIELDS` 加入「保固」，執行 `npx clasp push`，再到「部署 → 管理部署作業」按鉛筆圖示，版本選「新版本」後部署。這樣網址不會改變。

---

[⬅️ 上一章](./用Wrangler部署網頁.md) ｜ [下一章 ➔](./用Worker連接試算表.md)
