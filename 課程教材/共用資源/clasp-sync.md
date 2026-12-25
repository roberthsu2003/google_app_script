[課程總覽](../../README.md) › [共用資源](./README.md) › 用 AI 工具 + clasp 管理專案

# 用人工智慧（AI）工具 + clasp 管理 Apps Script 專案（單元 02 起使用）

**本頁導覽** ｜ [這是什麼](#area-1) ｜ [資料夾結構](#area-2) ｜ [手動準備](#area-3) ｜ [安裝與第一次上傳](#area-4) ｜ [每個單元開始時](#area-5) ｜ [日常流程](#area-6) ｜ [用自己的用戶端登入](#area-7) ｜ [常見問題](#area-8)

> 單元 00～01 先用「複製貼上」熟悉 Apps Script 編輯器。**完成單元 01 後照本頁設定一次**，單元 02 起每個單元都用這個方式：人工智慧（AI）直接修改電腦上的檔案，你確認後用一個指令上傳。

<a id="area-1"></a>

## 這是什麼？

clasp 是 Google 官方的工具，可以把 Apps Script 專案**下載到電腦**，讓 AI 工具直接修改檔案，再**一個指令上傳**回去。

![AI 修改電腦上的檔案，檢查後用 clasp push 上傳，用 clasp pull 下載線上版本](./diagrams/clasp-flow.svg)

clasp 需要 Node.js，但**不用學 Node.js**：本機以 npm 安裝 clasp，單元 07 起另在 [event-web](./event-web/README.md) 安裝 Wrangler。clasp 裝在課程資料夾裡，不需要管理員權限，版本也固定。

<a id="area-2"></a>

## 資料夾結構

![從教材資料夾複製 gs 檔到 gas-course 的 unit02，每個指令碼專案使用獨立子資料夾](./diagrams/course-folders.svg)

| 位置 | 用途 |
| --- | --- |
| `gas-course-教材` | 保留原始程式，供複製與比對 |
| `gas-course/package.json`、`scripts/new-project.js` | 安裝 clasp、提供 `npm run new` |
| `gas-course/AGENTS.md`、`.gitignore` | 設定協作規則和忽略檔案 |
| `gas-course/node_modules` | 執行 `npm install` 後自動產生 |
| `gas-course/unit02` | 放置 `.clasp.json`（專案對應）、`appsscript.json`（時區和權限）及 `.gs` 程式 |

| 單元 | 資料夾 | 說明 |
|------|-------|------|
| 01 | `unit01` | 設定完成後的第一次練習 |
| 02、03、04、06 | `unit02`、`unit03`、`unit04`、`unit06` | 每個單元一份新試算表 |
| 05、07～10 | `event-system` | 單元 05 建立一次，之後的單元在同一個資料夾加入或取代檔案 |
| 05 課堂練習 | `unit05-practice` | 網頁應用程式（Web App）練習不能和活動系統放在同一個專案 |
| 11 | `unit11` | 提示詞 03 改寫的程式，放在新的獨立專案 |

範本檔案在 [`clasp-starter/`](./clasp-starter/README.md)。整個資料夾可以直接複製使用。

---

<a id="area-3"></a>

## 第一部分：手動準備（先不用開 AI 工具）

### 步驟 1：安裝 Node.js 與 AI 工具

1. 到 [nodejs.org](https://nodejs.org) 下載 **LTS** 版安裝檔，一路按「下一步」完成
2. 開啟終端機。Windows 按「開始」搜尋「命令提示字元」，Mac 按 `Command + 空白鍵` 搜尋「終端機」
3. 輸入 `node -v` 並按 Enter，看到 `v24.` 之類的版本號就完成了。找不到指令時，關閉終端機再重開
4. 安裝你要使用的 AI 工具，並依它的說明登入。工具要能開啟電腦上的資料夾並直接修改檔案，例如 Antigravity、opencode

### 步驟 2：開啟 Apps Script API

到 <https://script.google.com/home/usersettings>，把「Google Apps Script API」切換成**開啟**。要用課程的 Google 帳號登入。沒開啟的話，之後的下載、上傳都會失敗。

### 步驟 3：下載課程教材

在[課程的 GitHub 頁面](https://github.com/roberthsu2003/google_app_script)按「**Code → Download ZIP**」，解壓縮到「文件」，資料夾改名為 `gas-course-教材`。之後每個單元的 `.gs` 檔都從這裡複製。

✅ **檢查：** 開啟 `gas-course-教材`，直接看到「課程教材」資料夾。若裡面還有一層同名資料夾，把內層移出來。

### 步驟 4：建立課程資料夾

1. 在「文件」中建立資料夾 `gas-course`
2. 把 `gas-course-教材/課程教材/共用資源/clasp-starter/` 中的檔案和 `scripts` 資料夾全部複製進去

> 💡 Mac 的 Finder 預設不顯示 `.` 開頭的檔案（例如 `.gitignore`），按 `Command + Shift + .` 可以切換顯示。

✅ **檢查：** `gas-course` 中有 `package.json`、`AGENTS.md` 和 `scripts` 資料夾。

---

<a id="area-4"></a>

## 第二部分：在 AI 工具設定課程資料夾

### 步驟 5：開啟資料夾並設定安全規則

1. 用你的 AI 工具開啟 `gas-course`。有視窗介面的工具選「開啟資料夾」，在終端機執行的工具先 `cd` 到 `gas-course` 再啟動
2. **設定終端機指令需要確認**：在工具的權限設定中，讓 AI 執行終端機指令前都要先詢問你（設定名稱與位置以該工具的官方文件為準）
3. 確認 AI 會參考 `AGENTS.md` 的規則：在對話中問「請說明你在這個資料夾要遵守哪些規則」。沒有讀到時，把 `AGENTS.md` 的內容放進該工具的規則設定

### 步驟 6：安裝 clasp 並登入

1. 開啟終端機，切到 `gas-course`。資料夾在「文件」時：

   | 系統 | 指令 |
   | --- | --- |
   | Windows 命令提示字元 | `cd %USERPROFILE%\Documents\gas-course` |
   | Mac | `cd ~/Documents/gas-course` |

   路徑不同時，先輸入 `cd` 和一個空白，再把資料夾拖進終端機視窗，按 Enter。

2. 安裝 clasp，只要做一次：

   ```bash
   npm install
   ```

   完成後會多出 `node_modules` 資料夾。畫面出現 `vulnerabilities` 或 `npm audit` 的提示可以略過，**不要**執行 `npm audit fix --force`，它會改掉課程固定的版本。

3. 登入：

   ```bash
   npx clasp login
   ```

   瀏覽器開啟後，選擇課程的 Google 帳號並允許。

4. 確認登入的帳號：

   ```bash
   npx clasp show-authorized-user
   ```

✅ **檢查：** 顯示 `You are logged in as` 與你的課程信箱。顯示 `Not logged in.` 時，重做步驟 3。

> ⚠️ 2027 年 3 月 1 日起，步驟 3 的登入方式會停用，請改用本頁的「用自己的用戶端登入」。在那之前，看到用戶端即將停用的警告仍可繼續。

> ⚠️ **Windows** 出現「因為這個系統上已停用指令碼執行」：把終端機從 PowerShell 切換成「Command Prompt（命令提示字元）」再執行。

### 步驟 7：下載單元 01 的專案

1. 開啟單元 01 的「單元01練習」試算表 →「擴充功能 → Apps Script」→ 左側「⚙️ 專案設定」→ 複製**指令碼識別碼（ID）**
2. 在終端機（`gas-course` 資料夾）執行：

```bash
npm run new -- unit01 "貼上指令碼ID"
```

✅ **檢查：** 出現 `unit01` 資料夾，裡面有 `.clasp.json`、`appsscript.json`，以及你在單元 01 寫的程式（副檔名是 `.gs`）。

> `npm run new` 會建立資料夾、下載專案，並設定成用 `.gs` 副檔名，和課程的程式檔一致。

### 步驟 8：第一次用 AI 修改並上傳

在 AI 工具的對話中輸入：

```text
請看 unit01 資料夾中的 Apps Script 程式。
新增一個函式 sayHello()，在執行記錄印出「Hello from AI」和今天的日期。
不要修改其他函式，也不要執行 clasp push，改完告訴我改了哪裡。
```

確認 AI 改的內容後，自己在終端機上傳：

```bash
cd unit01
npx clasp push
```

終端機顯示 `Pushed` 與檔案數，就是上傳成功。若詢問 `Manifest file has been updated. Do you want to push and overwrite?`，表示 `appsscript.json` 的設定有變動。這次沒有要改設定，先選 No，請 AI 說明改了什麼。

到瀏覽器的 Apps Script 編輯器重新整理，執行 `sayHello`。

✅ **檢查：** 線上編輯器看得到 `sayHello`，執行記錄印出訊息。完成這一步，你就學會了整個流程。

---

<a id="area-5"></a>

## 每個單元開始時

以單元 02 為例（其他單元把 `unit02` 換成上面表格的資料夾）：

1. 建立單元要求的試算表 →「擴充功能 → Apps Script」→「⚙️ 專案設定」→ 複製指令碼 ID
2. 在終端機回到 `gas-course`，執行 `npm run new -- unit02 "指令碼ID"`
3. 把 `gas-course-教材/課程教材/辦公自動化/02_Google試算表自動化/code/` 中的 00、01、02、04、05 號 `.gs` 檔複製到 `unit02`。先保留 `03-sales-report.gs` 當作解答，等[第 06 章](../辦公自動化/02_Google試算表自動化/06_業績自動整理與統計.md)自己產生報表後再比對。
4. 上傳：

   ```bash
   cd unit02
   npx clasp push
   ```

5. 回到 Apps Script 編輯器重新整理，看到 5 個課程檔案和原本的「程式碼」就完成了

> ⚠️ 只複製 `.gs` 檔。`code/` 中的 `.html`（例如 `api-tester.html`）是用瀏覽器開啟的工具，放進資料夾會被一起上傳。

**單元 07～10（沿用 `event-system`）：** 不用 `npm run new`。先 `cd event-system` 執行 `npx clasp pull`，再把單元 README 表格中的檔案複製進去：「新增」直接放入，「取代」覆蓋同名檔案。最後 `npx clasp push`，到編輯器確認後再部署新版本。

<a id="area-6"></a>

## 日常流程

1. 在終端機 `cd` 到要改的子資料夾。
2. 確認上次的修改都已經上傳，再執行 `npx clasp pull`，下載線上的最新版本。
3. 請 AI 工具修改，一次一件事。
4. 檢查 AI 改了什麼。
5. 自己執行 `npx clasp push`。
6. 到 Apps Script 編輯器重新整理並執行測試。有錯誤就把訊息貼回給 AI。

> ⚠️ `pull` 會用線上版本**蓋掉電腦上的同名檔案**。電腦上有還沒上傳的修改時，先 `push`，或把檔案複製到別處備份，再執行 `pull`。

| 指令 | 做什麼 |
|------|-------|
| `npm run new -- 資料夾 "指令碼ID"` | 建立新的專案資料夾（在 `gas-course` 執行） |
| `npx clasp pull` | 下載：線上 → 電腦 |
| `npx clasp push` | 上傳：電腦 → 線上（會**整個取代**線上專案） |
| `npx clasp open-script` | 在瀏覽器開啟這個 Apps Script 專案 |
| `npx clasp show-file-status` | 看看哪些檔案會被上傳 |

## ⚠️ 一定要知道的三件事

### 1. `clasp push` 會「整個取代」線上專案

push 會用電腦上的檔案**取代線上專案的全部內容**。線上有、電腦上沒有的檔案，push 之後就會**不見**。

- 開始工作前，先確認沒有未上傳的修改，再執行 `npx clasp pull`
- **不要同時**在線上編輯器和電腦上修改同一個專案
- 不要讓 AI 自動 push（`AGENTS.md` 已經寫了這條規則，終端機也要設定需要確認）

### 2. push 不等於部署

`clasp push` 只更新「程式碼」。Web App、LINE Webhook 執行的是**部署版本**，和單元 05 一樣，要到「管理部署作業 → 編輯 → 新版本」更新。

### 3. 登入方式即將改變

`npx clasp login` 使用的預設用戶端，將在 **2027 年 3 月 1 日**停用。之後要用自己的用戶端登入，步驟如下。

<a id="area-7"></a>

## 用自己的用戶端登入

2027 年 3 月 1 日前可以略過這一段。內容依 [clasp 官方說明](https://github.com/google/clasp#bring-your-own-projectcredentials)整理，畫面不同時以官方為準。

1. 用課程的 Google 帳號開啟 [Google Cloud Console](https://console.cloud.google.com)，建立新專案，例如 `clasp-course`。
2. 在上方搜尋「Google Apps Script API」，開啟後按「啟用」。再用同樣方式啟用「Google Drive API」。
3. 搜尋「Google Auth Platform」並按「開始」。應用程式名稱填 `clasp-course`，對象選「外部」，信箱填自己的信箱。
4. 到「目標對象 → 測試使用者」，加入自己的信箱。
5. 到「用戶端 → 建立用戶端」，應用程式類型選「**電腦版應用程式（Desktop app）**」，建立後下載 JSON 檔。
6. 把檔案改名為 `clasp-creds.json`，放在「文件」資料夾，**不要放進 `gas-course`**，避免 AI 工具讀到或被一起上傳。
7. 在終端機切到 `gas-course`，執行：

   ```bash
   npx clasp logout
   npx clasp login --creds ../clasp-creds.json
   ```

8. 瀏覽器顯示「未經驗證」時，確認應用程式名稱與信箱是自己的，再繼續並允許。
9. 執行 `npx clasp show-authorized-user`，看到課程信箱就完成了。

| 看到的狀況 | 處理方式 |
| --- | --- |
| 「存取遭拒」或 `access_denied` | 回到步驟 4，確認自己的信箱在測試使用者名單 |
| 訊息提到 Apps Script API 沒有啟用 | 步驟 2 的專案和用戶端所在的專案要相同。個人設定頁的 API 開關也要開啟 |
| 過幾天又要求登入 | 測試狀態的授權會定期失效，重做步驟 7 即可 |

> `clasp-creds.json` 是憑證檔，不要上傳、分享或貼給 AI。這個用戶端只給 clasp 使用，單元 11 的 AI 代理人要另外建立。

## 安全提醒

- 登入資訊存在家目錄的 `.clasprc.json`，**不要上傳、不要分享**
- 金鑰仍然只放在**指令碼屬性**，不要因為檔案在電腦上就寫進程式碼
- AI 修改的內容，**你確認過才上傳**

<a id="area-8"></a>

## 常見問題

**Q：`npm` 或 `npx` 找不到指令？**
A：Node.js 沒有安裝成功，或安裝後沒有重新開啟終端機。重新安裝 Node.js 後，完全關閉終端機與 AI 工具再開啟。

**Q：出現「User has not enabled the Apps Script API」？**
A：回到步驟 2 開啟 Apps Script API，確認登入的是同一個帳號，等幾分鐘再試。

**Q：`npm run new` 說資料夾已經有檔案？**
A：每個 Apps Script 專案要用一個新的空資料夾。換一個資料夾名稱，或確認是不是已經建立過了。

**Q：`npm run new` 找不到指令（Missing script: "new"）？**
A：終端機不在 `gas-course` 資料夾。執行 `cd ..` 回到 `gas-course` 再試。

**Q：push 出現檔名重複的錯誤？**
A：同一個資料夾中有同名的 `.js` 和 `.gs`（例如 `03-api.js` 和 `03-api.gs`）。刪掉 `.js` 那個再 push。用 `npm run new` 建立的資料夾不會發生這個問題。

**Q：pull 之後，剛才請 AI 改的內容不見了？**
A：線上的舊版本蓋掉了電腦上的檔案。先用 AI 工具或編輯器的復原功能找回，再請 AI 重做。之後先上傳再下載。

**Q：push 後線上少了檔案？**
A：push 會用電腦上的檔案取代整個專案。曾經建立過部署版本的話，可以從該版本的程式找回；沒有的話，只能從自己的備份復原。之後記得「先 pull 再改」。

**Q：push 成功，但 Web App 還是舊的結果？**
A：push 不會更新部署版本，請建立新版本部署。

**Q：指令名稱和網路上的教學不一樣？**
A：clasp 3 改了部分指令名稱（例如 `clone` → `clone-script`、`open` → `open-script`）。舊名稱大多仍可使用。執行 `npx clasp --help` 看目前版本的指令。
