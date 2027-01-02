[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 建立第一個專案並安裝 clasp

# 建立第一個專案並安裝 clasp

**本章導覽** ｜ [用 AI 工具開啟 gas-course](#area-1) ｜ [認識 package.json](#area-2) ｜ [建立專案並安裝](#area-3) ｜ [請 AI 整理設定](#area-4)

**工作資料夾**　`gas-course/unit01`　在步驟 3 建立，clasp 只裝在這裡。

這一章替「Apps Script 入門」建立第一個課程專案 `unit01`，由你自己安裝 clasp，再請人工智慧（AI）工具整理設定。

![clasp 裝在 unit01，在 unit01 執行看得到版本，在外層的 gas-course 執行會詢問是否安裝](../diagrams/clasp-install-place.svg)

<a id="area-1"></a>

## 步驟 1：用 AI 工具開啟 gas-course

1. 安裝一個能修改電腦檔案、執行指令的 AI 工具，例如 Antigravity 或 opencode，並依它的說明登入。課程有指定工具時，使用指定的那一個。
2. 在 AI 工具中選擇「開啟資料夾」（Open Folder）或「開啟專案」，開啟「文件」裡的 `gas-course` 資料夾。

3. 詢問是否信任這個資料夾時，確認是 `gas-course` 再同意。
4. 在工具的權限設定中，選擇「執行終端機指令前先詢問」。設定名稱請查該工具的官方文件。

✅ **檢查**　工具顯示目前的資料夾是 `gas-course`，檔案清單看得到 `node-practice`，已經刪除時看不到是正常的。看不到名稱時，問 AI「目前開啟的是哪個資料夾？」

> 要開啟的是 `gas-course`，不是「文件」。開錯資料夾，後面的檔案會建立在錯的位置。

<a id="area-2"></a>

## 步驟 2：認識 package.json

**clasp** 是 Google 提供的套件（Package），負責在電腦和 Apps Script 之間下載、上傳程式。套件是別人寫好、裝了就能用的工具。

安裝前要先有 `package.json`，也就是〈認識 Node.js 專案〉用過的**工具清單**。由你用指令建立，再請 AI 整理並加上註解。完成後有這幾項：

| 內容 | 用途 |
| --- | --- |
| `//` 開頭的欄位 | 給人看的註解，說明下一行為什麼這樣設定。這種檔案不能寫一般的註解，所以用欄位代替 |
| `name` | 專案的名稱 |
| `private` | 避免不小心公開到網路上 |
| `devDependencies` | 要安裝的工具和版本 |

這次沒有 `scripts`，因為 clasp 的指令很短，直接用 `npx` 執行。

它放在 `unit01` 裡，不放在 `gas-course` 最外層。每個專案都有自己的一份，換到新的電腦時，看檔案就知道要裝什麼。

<a id="area-3"></a>

## 步驟 3：建立專案並安裝 clasp

這就是〈認識 Node.js 專案〉的四個步驟，這次安裝的工具換成 clasp。

1. 開啟**終端機（Terminal）**。AI 工具有內建終端機時，從選單的「Terminal」或「終端機」開啟，它通常會直接在 `gas-course` 裡。沒有內建時，照上一章的方法切到 `gas-course`。
2. 一次輸入一行，按 Enter。

   ```bash
   mkdir unit01
   cd unit01
   npm init -y
   npm install -D -E @google/clasp@3.4.1
   ```

3. 核對有沒有裝好。

   ```bash
   npm ls --depth=0
   npx clasp --version
   ```

   ✅ **檢查**　游標前面的文字有 `unit01`。清單只有 `@google/clasp@3.4.1`，下一行顯示 `3.4.1`。

4. 打開 `gas-course/AGENTS.md`，把工作資料夾改成下面這一行，再存檔。

   ```md
   目前的工作資料夾：unit01
   ```

> 看到 `vulnerabilities` 或 `npm audit` 的提示可以略過。不要執行 `npm audit fix --force`，它會改掉課程使用的版本。

**先猜，再試**　clasp 裝在 `unit01`。到外面一層的 `gas-course` 執行同一個指令，會看到版本號嗎？先猜，再輸入：

```bash
cd ..
npx clasp --version
```

答案：看不到，會出現 `Need to install the following packages`，詢問要不要安裝另一個套件。因為 `gas-course` 沒有自己的工具清單，電腦找不到剛才裝的 clasp。**輸入 `n` 取消**，再執行 `cd unit01` 回來。

所以 clasp 的指令都要在專案資料夾裡執行。以後看到這個訊息，就是位置不對。

> **Windows 出現「因為這個系統上已停用指令碼執行」？** 你開啟的是 PowerShell。在內建終端機的「＋」旁邊改選 `Command Prompt`，或改用電腦的「命令提示字元」。

終端機先不要關，〈建立用戶端並登入〉登入時會繼續使用。

<a id="area-4"></a>

## 步驟 4：請 AI 整理設定

`npm init -y` 產生的清單有些項目用不到，也沒有說明。請 AI 整理，你負責核對。

1. 在 AI 工具**開新對話**，它才會讀到修改後的 `AGENTS.md`。先貼上下列提示詞（Prompt）並送出。

   🎯 **目的**　確認 AI 真的讀到規則。它答得出來，才能放心請它修改檔案。

   ```text
   請先不要修改任何檔案。
   1. 目前的工作資料夾是哪一個？
   2. 改完程式後，你會直接執行 npx clasp push 嗎？
      為什麼？
   ```

   ✅ **檢查**　AI 回答 `unit01`，而且不會自己上傳。答不出來時，依該工具的官方文件，把 `AGENTS.md` 的內容放到它指定的規則檔，再開新對話問一次。

   > **規則是提醒，不是鎖。** AI 仍可能沒有遵守。「執行終端機指令前先詢問」要一直開著，看到 `npx clasp push` 就拒絕。

2. 在同一個對話，貼上下列提示詞並送出。

   🎯 **目的**　把工具清單整理得簡單好讀，並說明每一項設定的用途，之後忘記時可以回來查。

   ```text
   我在 unit01 建立了 Node.js 專案，
   也裝好 clasp 3.4.1 版。
   請幫我整理 unit01/package.json。

   - 只留專案名稱和 clasp，
     並設定成不會公開到網路上
   - 每一項都要用繁體中文註解，
     說明它的用途，以及為什麼要這樣設定。
     註解寫成 "//" 開頭的欄位，設定檔才讀得到
   - clasp 的版本不要改，也不要重新安裝
   - 不要在 gas-course 最外層建立檔案

   只改這一個檔案，也不要登入 clasp。
   完成後把內容完整列出來給我核對。
   ```

3. AI 詢問是否執行指令時，先看清楚它要做什麼。這一步只改檔案，不需要安裝或登入。
4. **核對設定**　打開 `unit01/package.json`，和下面逐項比對。`"//"` 開頭的是註解，文字可以不同，但每一項都要說明原因。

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

---

[⬅️ 上一章](./認識Nodejs專案.md) ｜ [下一章 ➔](./建立用戶端並登入.md)
