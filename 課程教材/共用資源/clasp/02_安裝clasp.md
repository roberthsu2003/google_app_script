[課程總覽](../../../README.md) › [用 AI 工具 + clasp 管理專案](../clasp-sync.md) › 02 安裝 clasp

# 02 安裝 clasp

**本章導覽** ｜ [在終端機切到 gas-course](#area-1) ｜ [安裝 clasp](#area-2)

這一章在 `gas-course` 安裝 clasp。只要做一次。

<a id="area-1"></a>

## 步驟 1：在終端機切到 gas-course

1. 開啟終端機（Terminal）。Windows 請用「命令提示字元」，不要用 PowerShell。
2. 輸入下列文字，**最後要有一個空白**，先不要按 Enter。

   | 系統 | 輸入 |
   | --- | --- |
   | Windows | `cd /d ` |
   | Mac | `cd ` |

3. 把 `gas-course` 資料夾拖進終端機視窗，路徑會自動填上。
4. 按 Enter。

✅ **檢查**　游標前面的文字出現 `gas-course`。

<a id="area-2"></a>

## 步驟 2：安裝 clasp

輸入下列指令，按 Enter，等到可以再次輸入文字。

```bash
npm install
```

✅ **檢查**　`gas-course` 裡多了 `node_modules` 資料夾。

> 看到 `vulnerabilities` 或 `npm audit` 的提示可以略過。**不要**執行 `npm audit fix --force`，它會改掉課程使用的版本。

終端機先不要關，下一章登入時會繼續使用。

---

[⬅️ 上一章](./01_準備電腦與資料夾.md) ｜ [下一章 ➔](./03_建立用戶端並登入.md)
