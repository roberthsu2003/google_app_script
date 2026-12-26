[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 02 用 AI 工具安裝 clasp

# 02 用人工智慧（AI）工具安裝 clasp

**本章導覽** ｜ [用 AI 工具開啟 gas-course](#area-1) ｜ [建立 package.json](#area-2) ｜ [請 AI 安裝 clasp](#area-3) ｜ [開啟終端機](#area-4)

之後寫程式都會請 AI 工具幫忙。這一章用它開啟 `gas-course`，建立 `package.json`，再安裝 clasp。只要做一次。

<a id="area-1"></a>

## 步驟 1：用 AI 工具開啟 gas-course

1. 安裝一個能修改電腦檔案、執行指令的 AI 工具，例如 Antigravity 或 opencode，並依它的說明登入。課程有指定工具時，使用指定的那一個。
2. 在 AI 工具中選擇「開啟資料夾」（Open Folder）或「開啟專案」，開啟「文件」裡的 `gas-course` 資料夾。

3. 詢問是否信任這個資料夾時，確認是 `gas-course` 再同意。
4. 在工具的權限設定中，選擇「執行終端機指令前先詢問」。設定名稱請查該工具的官方文件。

✅ **檢查**　工具的檔案清單第一層看得到 `scripts` 資料夾。沒有檔案清單時，問 AI「這個資料夾裡有哪些檔案？」

> 要開啟的是 `gas-course`，不是「文件」，也不是裡面的 `scripts`。開錯資料夾，後面的檔案會建立在錯的位置。

<a id="area-2"></a>

## 步驟 2：建立 package.json

`package.json` 是這個資料夾的**工具清單**。電腦看了它，才知道要安裝哪些工具。內容如下：

```json
{
  "name": "gas-course",
  "private": true,
  "scripts": {
    "new": "node scripts/new-project.js"
  },
  "devDependencies": {
    "@google/clasp": "^3.4.1"
  }
}
```

| 內容 | 用途 | 沒有它會怎樣 |
| --- | --- | --- |
| `name` | 資料夾的名稱 | 看不出是哪個專案 |
| `private` | 避免不小心公開到網路上 | 可能誤把資料夾發布出去 |
| `scripts` | 幫長指令取簡短的名字 | 不能用 `npm run new` 建立單元資料夾 |
| `devDependencies` | 要安裝的工具和版本 | 不知道要安裝 clasp |

`^3.4.1` 的意思是使用 3 開頭的版本，不會自動換成 4。下面兩種做法選一種。

**做法 A：請 AI 建立**

把下列提示詞（Prompt）貼到 AI 工具並送出。

```text
我要準備 Apps Script 課程用的資料夾 gas-course，
之後會用 clasp 把程式上傳到 Google。
請先幫我建立它的工具清單 package.json。

開始之前，請先幫我看兩件事：
- 資料夾裡有沒有 scripts/new-project.js。
  沒有的話，表示我開錯資料夾了，請停下來告訴我
- 是不是已經有 package.json。
  有的話請停下來，不要蓋掉

我的需求是：
- 名稱叫 gas-course，
  private 設成 true，避免不小心公開
- 輸入 npm run new 時，
  會執行 node scripts/new-project.js
- 要安裝的工具只有 @google/clasp，
  版本寫 ^3.4.1，放在 devDependencies

其他東西都不用加，也先不要安裝。
完成後把內容給我看，
用簡單的話告訴我每一項是做什麼的。
```

**做法 B：自己建立**

1. 在 AI 工具或文字編輯器新增檔案，貼上上方的內容。
2. 存在 `gas-course` 裡，檔名是 `package.json`，全部小寫。

> 用 Windows 記事本存檔時，「存檔類型」選「所有檔案」，否則會變成 `package.json.txt`。

✅ **檢查**　`package.json` 和 `scripts` 在同一層，內容和上方相同。引號和逗號都是半形，最後一項後面沒有逗號。

<a id="area-3"></a>

## 步驟 3：請 AI 安裝 clasp

1. 把下列提示詞（Prompt）貼到 AI 工具並送出。

   ```text
   工具清單 package.json 已經準備好了，
   請幫我在 gas-course 資料夾安裝 clasp。

   請照這個順序做，
   每個指令執行前，先用一句話告訴我它要做什麼：
   1. 先看資料夾裡有沒有 package.json，
      名稱是不是 gas-course。
      不是的話就停下來告訴我
   2. 執行 node -v，看版本有沒有 22 以上。
      太舊的話就停下來，請我先更新 Node.js
   3. 執行 npm install
   4. 執行 npx clasp --version，
      告訴我裝好的是哪一版

   我用 Windows 時，如果被 PowerShell 擋下來，
   請改用 cmd /c 執行，不要改系統的設定。

   請只裝在這個資料夾，不要裝到整台電腦，
   也不要改 package.json。
   不要執行 npm audit fix，也先不要登入 clasp。

   遇到錯誤時，先告訴我原因，
   等我同意再處理。
   ```

2. AI 詢問是否執行指令時，核對是 `node -v`、`npm install` 或 `npx clasp --version`，再按同意。Windows 的指令前面可能多了 `cmd /c`，也可以同意。

✅ **檢查**　AI 回報的版本號是 `3` 開頭，例如 `3.4.1`。`gas-course` 裡多了 `node_modules` 資料夾。

> 看到 `vulnerabilities` 或 `npm audit` 的提示可以略過。AI 建議執行 `npm audit fix --force` 時不要同意，它會改掉課程使用的版本。

<a id="area-4"></a>

## 步驟 4：開啟終端機

登入和上傳要由你自己輸入指令，所以先準備好**終端機（Terminal）**，也就是輸入指令的視窗。

1. AI 工具有內建終端機時，從選單的「Terminal」或「終端機」開啟新的終端機，它通常會直接在 `gas-course` 裡。沒有內建時，照下方的「手動安裝」第 1～4 步開啟。
2. 輸入下列指令，按 Enter。

   ```bash
   npx clasp --version
   ```

✅ **檢查**　游標前面的文字有 `gas-course`，而且出現和步驟 3 相同的版本號。

> **Windows 出現「因為這個系統上已停用指令碼執行」？** 你開啟的是 PowerShell。在內建終端機的「＋」旁邊改選 `Command Prompt`，或改用電腦的「命令提示字元」。

終端機先不要關，第 04 章登入時會繼續使用。

<details>
<summary>手動安裝：不用 AI，自己切換資料夾並輸入指令</summary>

1. 開啟終端機。Windows 按「開始」，搜尋「命令提示字元」。Mac 按 `Command + 空白鍵`，搜尋「終端機」。
2. 輸入下列文字，**最後要有一個空白**，先不要按 Enter。

   | 系統 | 輸入 |
   | --- | --- |
   | Windows | `cd /d ` |
   | Mac | `cd ` |

3. 把 `gas-course` 資料夾拖進終端機視窗，路徑會自動填上。
4. 按 Enter，游標前面的文字應出現 `gas-course`。
5. 還沒安裝 clasp 時，先確認已經完成步驟 2，再輸入下列指令，按 Enter，等到可以再次輸入文字。

   ```bash
   npm install
   ```

</details>

---

[⬅️ 上一章](./01_準備電腦與資料夾.md) ｜ [下一章 ➔](./03_建立AGENTS_md.md)
