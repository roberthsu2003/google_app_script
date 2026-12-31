[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 用人工智慧（AI）工具安裝 clasp

# 用人工智慧（AI）工具安裝 clasp

**本章導覽** ｜ [用 AI 工具開啟 gas-course](#area-1) ｜ [認識 package.json](#area-2) ｜ [請 AI 安裝 clasp](#area-3) ｜ [開啟終端機](#area-4)

之後寫程式都會請 AI 工具幫忙。這一章用它開啟 `gas-course`，在「Apps Script 入門」的資料夾安裝 clasp。

<a id="area-1"></a>

## 步驟 1：用 AI 工具開啟 gas-course

1. 安裝一個能修改電腦檔案、執行指令的 AI 工具，例如 Antigravity 或 opencode，並依它的說明登入。課程有指定工具時，使用指定的那一個。
2. 在 AI 工具中選擇「開啟資料夾」（Open Folder）或「開啟專案」，開啟「文件」裡的 `gas-course` 資料夾。

3. 詢問是否信任這個資料夾時，確認是 `gas-course` 再同意。
4. 在工具的權限設定中，選擇「執行終端機指令前先詢問」。設定名稱請查該工具的官方文件。

✅ **檢查**　工具顯示目前的資料夾是 `gas-course`，檔案清單是空的。看不到名稱時，問 AI「目前開啟的是哪個資料夾？」

> 要開啟的是 `gas-course`，不是「文件」。開錯資料夾，後面的檔案會建立在錯的位置。

<a id="area-2"></a>

## 步驟 2：認識 package.json

**clasp** 是 Google 提供的套件（Package），負責在電腦和 Apps Script 之間下載、上傳程式。套件是別人寫好、裝了就能用的工具。

安裝前要先有 `package.json`，也就是〈認識 Node.js 專案〉用過的**工具清單**。AI 會幫你寫，你負責核對每一項設定，並知道為什麼要這樣設定。內容有這幾項：

| 內容 | 用途 |
| --- | --- |
| `//` 開頭的欄位 | 給人看的註解，說明下一行為什麼這樣設定。這種檔案不能寫一般的註解，所以用欄位代替 |
| `name` | 專案的名稱 |
| `private` | 避免不小心公開到網路上 |
| `devDependencies` | 要安裝的工具和版本 |

這次沒有 `scripts`，因為 clasp 的指令很短，直接用 `npx` 執行。

它放在 `unit01` 裡，不放在 `gas-course` 最外層。每個專案都有自己的一份，換到新的電腦時，看檔案就知道要裝什麼。

<a id="area-3"></a>

## 步驟 3：請 AI 安裝 clasp

1. 把下列提示詞（Prompt）貼到 AI 工具並送出。

   🎯 **目的**　在電腦上準備第一個專案資料夾並安裝 clasp。有了它，才能把程式從電腦上傳到 Google。

   ```text
   我要開始學 Apps Script，
   想用 clasp 把電腦上的程式上傳到 Google。
   請幫我在 gas-course 裡準備一個新資料夾 unit01，
   並把 clasp 裝在裡面。

   - clasp 請用 3.4.1 版，只裝在 unit01 裡，
     不要多裝其他東西
   - 設定檔的每一項都要用繁體中文註解，
     說明它的用途，以及為什麼要這樣設定。
     註解寫成 "//" 開頭的欄位，設定檔才讀得到

   這些情況請先停下來告訴我：
   - 現在開啟的資料夾不是 gas-course
   - unit01 裡已經有檔案，不要蓋掉
   - Node.js 比 22 版還舊
   - 安裝時出現錯誤，先說明原因，等我同意再處理

   只要裝好就好，先不要登入 clasp，
   也不要改電腦的系統設定。

   完成後請檢查一次有沒有裝好，
   再把 package.json 的內容完整列出來給我核對。
   ```

2. AI 詢問是否執行指令時，核對是 `node -v`、`npm install` 或 `npm ls --depth=0`，再按同意。Windows 的指令前面可能多了 `cmd /c`，也可以同意。
3. **核對設定**　打開 `unit01/package.json`，和下面逐項比對。`"//"` 開頭的是註解，文字可以不同，但每一項都要說明原因。

   ```json
   {
     "//name": "用資料夾的名稱，才知道是哪個單元；英文要小寫",
     "name": "unit01",
     "//private": "設成 true，避免不小心公開到網路上",
     "private": true,
     "//devDependencies": "clasp 負責下載和上傳；版本固定，操作才會和教材一樣",
     "devDependencies": {
       "@google/clasp": "3.4.1"
     }
   }
   ```

   | 核對 | 不對時，把這句話貼給 AI |
   | --- | --- |
   | clasp 的版本是 `3.4.1`，前面沒有 `^` | 「clasp 請固定用 3.4.1 版，再重新安裝。」 |
   | 每一項都有註解，說明為什麼這樣設定 | 「請幫每一項設定補上繁體中文註解，說明為什麼要這樣設定。」 |
   | `unit01` 裡有 `node_modules`，表示 clasp 裝好了 | 「clasp 沒有裝好，請找出原因再裝一次。Windows 擋下指令時，改用 cmd 執行。」 |
   | `gas-course` 最外層沒有多出 `package.json` | 「clasp 只能裝在 unit01 裡，請移除最外層剛才多裝的檔案。」 |

   `unit01` 裡還會多出 `package-lock.json`，它記錄實際安裝的版本，不用修改。

> 看到 `vulnerabilities` 或 `npm audit` 的提示可以略過。AI 建議執行 `npm audit fix --force` 時不要同意，它會改掉課程使用的版本。

<a id="area-4"></a>

## 步驟 4：開啟終端機

登入和上傳要由你自己輸入指令，所以先準備好**終端機（Terminal）**，也就是輸入指令的視窗。

1. AI 工具有內建終端機時，從選單的「Terminal」或「終端機」開啟新的終端機，它通常會直接在 `gas-course` 裡。沒有內建時，照下方的「手動操作」第 1～4 步開啟。
2. 切到「Apps Script 入門」的資料夾，再查看 clasp 的版本。一次輸入一行，按 Enter。

   ```bash
   cd unit01
   npm ls --depth=0
   npx clasp --version
   ```

✅ **檢查**　游標前面的文字有 `unit01`。清單只有 `@google/clasp@3.4.1`，下一行顯示 `3.4.1`。

**先猜，再試**　clasp 裝在 `unit01`。到外面一層的 `gas-course` 執行同一個指令，會看到版本號嗎？先猜，再輸入：

```bash
cd ..
npx clasp --version
```

答案：看不到，會出現 `Need to install the following packages`，詢問要不要安裝另一個套件。因為 `gas-course` 沒有自己的工具清單，電腦找不到剛才裝的 clasp。**輸入 `n` 取消**，再執行 `cd unit01` 回來。

所以 clasp 的指令都要在專案資料夾裡執行。以後看到這個訊息，就是位置不對。

> **Windows 出現「因為這個系統上已停用指令碼執行」？** 你開啟的是 PowerShell。在內建終端機的「＋」旁邊改選 `Command Prompt`，或改用電腦的「命令提示字元」。

終端機先不要關，〈建立用戶端並登入〉登入時會繼續使用。

<details>
<summary>手動操作：不用 AI，自己切換資料夾並安裝</summary>

1. 開啟終端機。Windows 按「開始」，搜尋「命令提示字元」。Mac 按 `Command + 空白鍵`，搜尋「終端機」。
2. 輸入下列文字，**最後要有一個空白**，先不要按 Enter。

   | 系統 | 輸入 |
   | --- | --- |
   | Windows | `cd /d ` |
   | Mac | `cd ` |

3. 把 `gas-course` 資料夾拖進終端機視窗，路徑會自動填上。
4. 按 Enter，游標前面的文字應出現 `gas-course`。
5. 還沒安裝 clasp 時，先在 `gas-course` 裡建立 `unit01` 資料夾，再用文字編輯器新增 `package.json`，貼上步驟 3「核對設定」列出的內容，存在 `unit01` 裡。

   > 用 Windows 記事本存檔時，「存檔類型」選「所有檔案」，否則會變成 `package.json.txt`。

6. 依序輸入下列指令，等到可以再次輸入文字。

   ```bash
   cd unit01
   npm install
   ```

</details>

---

[⬅️ 上一章](./準備電腦與資料夾.md) ｜ [下一章 ➔](./建立AGENTS_md.md)
