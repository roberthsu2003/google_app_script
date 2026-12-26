[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 02 用 AI 工具安裝 clasp

# 02 用人工智慧（AI）工具安裝 clasp

**本章導覽** ｜ [用 AI 工具開啟 gas-course](#area-1) ｜ [確認 AI 讀到規則](#area-2) ｜ [請 AI 安裝 clasp](#area-3) ｜ [開啟終端機](#area-4)

之後寫程式都會請 AI 工具幫忙。這一章用它開啟 `gas-course`，再請它安裝 clasp。只要做一次。

<a id="area-1"></a>

## 步驟 1：用 AI 工具開啟 gas-course

1. 安裝一個能修改電腦檔案、執行指令的 AI 工具，例如 Antigravity 或 opencode，並依它的說明登入。課程有指定工具時，使用指定的那一個。
2. 用它開啟「文件」裡的 `gas-course` 資料夾：

   | 工具類型 | 開啟方式 |
   | --- | --- |
   | 有視窗的應用程式 | 選「開啟資料夾」（Open Folder）或「開啟專案」，再選 `gas-course` |
   | 在終端機執行的工具 | 先照本章最後的「手動安裝」切到 `gas-course`，再啟動工具 |

3. 詢問是否信任這個資料夾時，確認是 `gas-course` 再同意。
4. 在工具的權限設定中，選擇「執行終端機指令前先詢問」。設定名稱請查該工具的官方文件。

✅ **檢查**　工具的檔案清單第一層看得到 `package.json` 和 `AGENTS.md`。沒有檔案清單時，問 AI「這個資料夾裡有哪些檔案？」

> 要開啟的是 `gas-course`，不是「文件」，也不是裡面的 `scripts`。開錯資料夾，AI 就讀不到課程的規則。

<a id="area-2"></a>

## 步驟 2：確認 AI 讀到規則

`gas-course` 裡的 `AGENTS.md` 寫了 AI 要遵守的規則，例如不能自己上傳程式。在對話中輸入：

```text
請說明你在這個資料夾要遵守哪些規則。
```

✅ **檢查**　回答提到不能自行執行 `npx clasp push`。沒有提到時，把 `AGENTS.md` 的內容貼到該工具的規則設定，再問一次。

<a id="area-3"></a>

## 步驟 3：請 AI 安裝 clasp

1. 把下列提示詞（Prompt）貼到 AI 工具並送出。

   ```text
   請幫我在目前的 gas-course 資料夾安裝 clasp。
   1. 先確認目前資料夾有 package.json，名稱是 gas-course。
      不是的話就停止，告訴我開錯資料夾。
   2. 執行 node -v，確認版本是 22 以上。
      不符合就停止，請我先更新 Node.js。
   3. 執行 npm install。
   4. 執行 npx clasp --version，告訴我版本號。
   每個指令執行前，先用一句話說明它的用途。
   在 Windows 被 PowerShell 擋下時，改用 cmd /c 執行，
   不要修改系統的執行原則。
   不要全域安裝，不要修改 package.json，
   不要執行 npm audit fix，也不要登入 clasp。
   發生錯誤時，先說明原因，等我同意再處理。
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

終端機先不要關，下一章登入時會繼續使用。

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
5. 還沒安裝 clasp 時，輸入下列指令，按 Enter，等到可以再次輸入文字。

   ```bash
   npm install
   ```

</details>

---

[⬅️ 上一章](./01_準備電腦與資料夾.md) ｜ [下一章 ➔](./03_建立用戶端並登入.md)
