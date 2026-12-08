# 用 Antigravity + clasp 管理 Apps Script 專案（單元 02 起使用）

> 單元 00～01 先用「複製貼上」熟悉 Apps Script 編輯器。**完成單元 01 後照本頁設定一次**，單元 02 起每個單元都用這個方式：AI 直接修改電腦上的檔案，你確認後用一個指令上傳。

## 這是什麼？

clasp 是 Google 官方的工具，可以把 Apps Script 專案**下載到電腦**，讓 Antigravity 的 AI 直接修改檔案，再**一個指令上傳**回去。

![複製貼上要每個檔案貼一次；小專案由 AI 直接改電腦上的檔案，再用 clasp push 上傳、clasp pull 下載](./diagrams/clasp-flow.svg)

| 問題 | 答案 |
|------|------|
| Python 還是 Node.js？ | **Node.js**。clasp 是 Node.js 工具；本課程不需要 Python |
| 要學 Node.js 嗎？ | **不用**。Node.js 只是用來安裝 clasp，你寫的程式仍然是 Apps Script |
| 為什麼不直接全域安裝 clasp？ | 全域安裝（`npm install -g`）在 Mac 常遇到權限錯誤，全班版本也可能不同。裝在課程資料夾裡，不需要管理員權限，大家版本一致 |

## 資料夾結構

```
文件/
├── gas-course-教材/          ← 課程教材（下載的 ZIP 解壓縮），從這裡複製 .gs 檔
└── gas-course/               ← 課程資料夾，用 Antigravity 開啟這個
    ├── package.json          ← 安裝 clasp、提供 npm run new 指令
    ├── scripts/new-project.js
    ├── AGENTS.md             ← 給 AI 的規則
    ├── .gitignore
    ├── node_modules/         ← npm install 自動產生，不用理它
    ├── unit01/               ← 對應「單元01練習」試算表的 Apps Script
    │   ├── .clasp.json       ← 記錄這個資料夾對應哪個 Apps Script 專案
    │   ├── appsscript.json   ← 專案設定（時區、權限）
    │   └── 程式碼.gs
    ├── unit02/  unit03/  unit04/  unit06/
    ├── event-system/         ← 單元 05、07～10 共用的活動系統專案
    └── unit11/               ← 單元 11 提示詞 03 的獨立專案
```

**一個 Apps Script 專案 = 一個子資料夾。**

| 單元 | 資料夾 | 說明 |
|------|-------|------|
| 01 | `unit01` | 設定完成後的第一次練習 |
| 02、03、04、06 | `unit02`、`unit03`、`unit04`、`unit06` | 每個單元一份新試算表 |
| 05、07～10 | `event-system` | 單元 05 建立一次，之後的單元在同一個資料夾加入或取代檔案 |
| 05 課堂練習 | `unit05-practice` | Web App 練習不能和活動系統放在同一個專案 |
| 11 | `unit11` | 提示詞 03 改寫的程式，放在新的獨立專案 |

範本檔案在 [`clasp-starter/`](./clasp-starter/)。老師可以直接打包發給學生。

---

## 第一部分：手動準備（先不用開 Antigravity）

### 步驟 1：安裝 Node.js 與 Antigravity

1. 到 [nodejs.org](https://nodejs.org) 下載 **LTS** 版安裝檔，一路按「下一步」完成
2. 安裝 Google Antigravity，用課程的 Google 帳號登入

### 步驟 2：開啟 Apps Script API

到 <https://script.google.com/home/usersettings>，把「Google Apps Script API」切換成**開啟**。沒開啟的話，之後的下載、上傳都會失敗。

### 步驟 3：下載課程教材

在課程的 GitHub 頁面按「**Code → Download ZIP**」，解壓縮到「文件」，資料夾改名為 `gas-course-教材`。之後每個單元的 `.gs` 檔都從這裡複製。

### 步驟 4：建立課程資料夾

1. 在「文件」中建立資料夾 `gas-course`
2. 把 `gas-course-教材/resources/clasp-starter/` 中的檔案和 `scripts` 資料夾全部複製進去

> 💡 Mac 的 Finder 預設不顯示 `.` 開頭的檔案（例如 `.gitignore`），按 `Command + Shift + .` 可以切換顯示。

✅ **檢查：** `gas-course` 中有 `package.json`、`AGENTS.md` 和 `scripts` 資料夾。

---

## 第二部分：在 Antigravity 設定課程資料夾

### 步驟 5：開啟資料夾並設定安全規則

1. 開啟 Antigravity →「開啟資料夾」→ 選擇 `gas-course`
2. **設定終端機指令需要確認**：在 Antigravity 的設定中，讓 AI 執行終端機指令前都要先詢問你（設定名稱以目前版本的畫面為準）
3. 確認 AI 會參考 `AGENTS.md` 的規則：在對話中問「請說明你在這個資料夾要遵守哪些規則」。沒有讀到時，把 `AGENTS.md` 的內容貼到 Antigravity 的規則（Rules）設定中

### 步驟 6：安裝 clasp 並登入

在 Antigravity 開啟終端機，執行：

```bash
npm install        # 安裝 clasp（只要做一次）
npx clasp login    # 會開啟瀏覽器，用課程的 Google 帳號登入並允許
```

> ⚠️ **Windows** 出現「因為這個系統上已停用指令碼執行」：把終端機從 PowerShell 切換成「Command Prompt（命令提示字元）」再執行。

### 步驟 7：下載單元 01 的專案

1. 開啟單元 01 的「單元01練習」試算表 →「擴充功能 → Apps Script」→ 左側「⚙️ 專案設定」→ 複製**指令碼 ID**
2. 在終端機（`gas-course` 資料夾）執行：

```bash
npm run new -- unit01 "貼上指令碼ID"
```

✅ **檢查：** 出現 `unit01` 資料夾，裡面有 `.clasp.json`、`appsscript.json`，以及你在單元 01 寫的程式（副檔名是 `.gs`）。

> `npm run new` 會建立資料夾、下載專案，並設定成用 `.gs` 副檔名，和課程的程式檔一致。

### 步驟 8：第一次用 AI 修改並上傳

在 Antigravity 的 AI 對話中輸入：

```
請看 unit01 資料夾中的 Apps Script 程式。
新增一個函式 sayHello()，在執行記錄印出「Hello from Antigravity」和今天的日期。
不要修改其他函式，也不要執行 clasp push，改完告訴我改了哪裡。
```

確認 AI 改的內容後，自己在終端機上傳：

```bash
cd unit01
npx clasp push
```

到瀏覽器的 Apps Script 編輯器重新整理，執行 `sayHello`。

✅ **檢查：** 線上編輯器看得到 `sayHello`，執行記錄印出訊息。完成這一步，你就學會了整個流程。

---

## 每個單元開始時

以單元 02 為例（其他單元把 `unit02` 換成上面表格的資料夾）：

1. 建立單元要求的試算表 →「擴充功能 → Apps Script」→「⚙️ 專案設定」→ 複製指令碼 ID
2. 在 Antigravity 終端機回到 `gas-course`，執行 `npm run new -- unit02 "指令碼ID"`
3. 把 `gas-course-教材/units/02-google-sheets/code/` 中的 **`.gs` 檔**複製到 `unit02`（可以直接拖曳到 Antigravity 左側的檔案列表）
4. 上傳：

   ```bash
   cd unit02
   npx clasp push
   ```

5. 回到 Apps Script 編輯器重新整理，看到課程的檔案就完成了

> ⚠️ 只複製 `.gs` 檔。`code/` 中的 `.html`（例如 `api-tester.html`）是用瀏覽器開啟的工具，放進資料夾會被一起上傳。

**單元 07～10（沿用 `event-system`）：** 不用 `npm run new`。先 `cd event-system` 執行 `npx clasp pull`，再把單元 README 表格中的檔案複製進去：「新增」直接放入，「取代」覆蓋同名檔案。最後 `npx clasp push`，到編輯器確認後再部署新版本。

## 日常流程

```
① cd 到要改的子資料夾
② npx clasp pull          ← 先把線上的最新版本拉下來
③ 請 Antigravity 的 AI 修改（一次一件事）
④ 檢查 AI 改了什麼
⑤ npx clasp push          ← 由你自己上傳
⑥ 到 Apps Script 編輯器執行測試；有錯誤就把訊息貼回給 AI
```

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

- 開始工作前一定先 `npx clasp pull`
- **不要同時**在線上編輯器和電腦上修改同一個專案
- 不要讓 AI 自動 push（`AGENTS.md` 已經寫了這條規則，終端機也要設定需要確認）

### 2. push 不等於部署

`clasp push` 只更新「程式碼」。Web App、LINE Webhook 執行的是**部署版本**，和單元 05 一樣，要到「管理部署作業 → 編輯 → 新版本」更新。

### 3. 登入方式即將改變

clasp 官方說明：預設的登入用戶端將在 **2027 年 3 月 1 日**停用，之後要使用自己 Google Cloud 專案的 OAuth 用戶端登入（`npx clasp login --creds <憑證檔>`）。開課前請到 [clasp 官方說明](https://github.com/google/clasp) 確認最新的登入方式。

## 安全提醒

- 登入資訊存在家目錄的 `.clasprc.json`，**不要上傳、不要分享**
- 金鑰仍然只放在**指令碼屬性**，不要因為檔案在電腦上就寫進程式碼
- AI 修改的內容，**你確認過才上傳**

## 常見問題

**Q：`npm` 或 `npx` 找不到指令？**
A：Node.js 沒有安裝成功，或安裝後沒有重新開啟 Antigravity。重新安裝 Node.js 後，完全關閉 Antigravity 再開啟。

**Q：出現「User has not enabled the Apps Script API」？**
A：回到步驟 2 開啟 Apps Script API，等幾分鐘再試。

**Q：`npm run new` 說資料夾已經有檔案？**
A：每個 Apps Script 專案要用一個新的空資料夾。換一個資料夾名稱，或確認是不是已經建立過了。

**Q：`npm run new` 找不到指令（Missing script: "new"）？**
A：終端機不在 `gas-course` 資料夾。執行 `cd ..` 回到 `gas-course` 再試。

**Q：push 出現檔名重複的錯誤？**
A：同一個資料夾中有同名的 `.js` 和 `.gs`（例如 `03-api.js` 和 `03-api.gs`）。刪掉 `.js` 那個再 push。用 `npm run new` 建立的資料夾不會發生這個問題。

**Q：push 後線上少了檔案？**
A：push 會用電腦上的檔案取代整個專案。曾經建立過部署版本的話，可以從該版本的程式找回；沒有的話，只能從自己的備份復原。之後記得「先 pull 再改」。

**Q：push 成功，但 Web App 還是舊的結果？**
A：push 不會更新部署版本，請建立新版本部署。

**Q：指令名稱和網路上的教學不一樣？**
A：clasp 3 改了部分指令名稱（例如 `clone` → `clone-script`、`open` → `open-script`）。執行 `npx clasp --help` 看目前版本的指令。
