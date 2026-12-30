[課程總覽](../../../README.md) › [Apps Script 入門](./README.md) › Workspace AI 與 Apps Script 怎麼分工

# Workspace AI 與 Apps Script 怎麼分工

**本章導覽** ｜ [有了 Workspace AI，為什麼還需要 Apps Script？](#area-1) ｜ [兩種專案與多檔案規則](#area-2)

**開始前先準備**

| 項目 | 本章要不要開 |
| --- | --- |
| 試算表 | 不用開 |
| Apps Script | 不用開 |
| 程式檔案 | 無（本章不寫程式） |
| AI 工具 | 不用開（本章只看說明） |

現在 Google 試算表右側已經有內建的 **Workspace 人工智慧（AI）**（Gemini），一句話就能生出表格、算數字。那我們為什麼還要學 **Google Apps Script**？這一章先用上班族的日常情境把分工說清楚。

<a id="area-1"></a>

## 有了 Workspace AI，為什麼還需要 Apps Script？

一句話總結：**AI 幫你「生資料、寫程式」，Apps Script 幫你「變成按鈕、精準重跑、跨服務自動化」。**

| 比較項目 | Workspace 側邊欄 AI（Gemini） | Google Apps Script |
| --- | --- | --- |
| 最擅長的事 | 10 秒產生假資料、看著欄位幫你寫程式 | 做成試算表上方的 **自訂選單按鈕** |
| 同一個工作重做一次 | 每次都要重打提示詞，結果可能略有不同 | 按一下 1 秒跑完，每次結果 100% 一致 |
| 團隊同事能不能用 | 每個同事都要有 AI 額度、會下提示詞 | 打開試算表就能按按鈕，不用會寫提示詞 |
| 能不能跨 Gmail、日曆、排程 | 偏重目前這張表格的對話操作 | 可批次建立 Gmail 草稿、定時自動執行 |
| 執行速度與費用 | 會用到 AI 對話額度 | 免費在 Google 雲端主機上執行 |

這就是本單元的新學法：**不再從空白開始背語法**，而是請看得見你表格欄位的 Workspace AI 幫你寫 Apps Script，再貼進編輯器變成每天都能用的小工具。

<a id="area-2"></a>

## 兩種專案與多檔案規則

程式要存放在 Apps Script 專案（Project）裡。依建立的位置，專案分成兩種：

![左右兩區分別是兩種專案：綁定專案從試算表開啟並屬於那份試算表，獨立專案在 script.google.com 建立並用 ID 開啟試算表](../../共用資源/diagrams/project-types.svg)

| | 綁定專案（Container-bound） | 獨立專案（Standalone） |
| --- | --- | --- |
| 建立方式 | 在試算表選「擴充功能 → Apps Script」 | 到 [script.google.com](https://script.google.com) 新增專案 |
| 存在哪裡 | 附在那一份試算表裡，雲端硬碟不會另外列出 | Google 雲端硬碟，看得到單獨的檔案 |
| 取得試算表 | `SpreadsheetApp.getActiveSpreadsheet()` 取得綁定的試算表 | `SpreadsheetApp.openById('試算表ID')` 指定要開啟的試算表 |
| 自訂選單 | 可以用 `onOpen()` 加上 | 不能直接用 `onOpen()` 加上 |

> 綁定專案需要讀取另一份試算表時，也可以使用 `openById()`，前提是你有那份試算表的權限。

**這門課主要使用綁定專案。** 寫程式時，記住三件事：

- **程式可以分成好幾個檔案**。按編輯器左側的「檔案 +」就能新增 `.gs` 檔案，例如寄信的放一個、算報表的放一個，之後比較好找。
- **檔案分開，程式仍然算在一起**。同一個專案裡的 `.gs` 檔案，可以直接使用彼此的程式。
- **名稱不能重複**。就像同一個辦公室有兩位「小明」，喊名字時不知道是在叫誰。兩個檔案都有同名的程式時，可能會執行到另一個，或直接出現錯誤。

[下一章 ➔](./用WorkspaceAI建資料並執行第一支程式.md)
