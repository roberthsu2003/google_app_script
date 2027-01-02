[課程總覽](../../README.md) › [共用資源](./README.md) › 用 AI 工具 + clasp 管理專案

# 用人工智慧（AI）工具 + clasp 管理 Apps Script 專案

「Apps Script 入門」用複製貼上，把程式放進 Apps Script。檔案變多後，這樣做很容易漏掉。

「試算表自動化」起改用 clasp，它是 Google 提供的工具，能把程式下載到電腦，改好後用一個指令上傳。

![AI 修改電腦上的檔案，檢查後用 clasp push 上傳，用 clasp pull 下載線上版本](./diagrams/clasp-flow.svg)

## 開始前先確認

- 已完成「準備 OpenCode」、「讓 OpenCode 連接 Google Workspace」和「認識 Apps Script」，有一份「程式入門練習」試算表。
- 知道課程使用哪一個 Google 帳號，全程都用同一個。
- 使用可以安裝軟體的 Windows 或 Mac 電腦。

## 第一次設定

完成「認識 Apps Script」後，依序做這五章，只要做一次。每個步驟都有「檢查」，看到相同的結果再往下做。

> **為什麼〈建立用戶端並登入〉要「建立用戶端」？** 網路上的舊教學常只寫 `npx clasp login`，那是使用 clasp 內建、大家共用的識別證，但官方公告這個舊方式會在 2027 年 3 月 1 日停用。本課程直接改教你建立自己的專屬識別證再登入——第一次用照著〈準備電腦與資料夾〉至〈第一次下載與上傳〉做即可；以前用過 `npx clasp login` 的人，也請重做〈建立用戶端並登入〉。

| 章節 | 完成後 |
| --- | --- |
| [準備電腦與資料夾](./clasp/準備電腦與資料夾.md) | 「文件」裡有課程的入口 `gas-course`，最外層有寫好規則的 `AGENTS.md` |
| [認識 Node.js 專案](./clasp/認識Nodejs專案.md) | 能自己建立 Node.js 專案，並說得出 `npm install`、`npx` 和 `npm run` 的差別 |
| [建立第一個專案並安裝 clasp](./clasp/安裝clasp.md) | `gas-course/unit01` 裡裝好 clasp，看得到版本號；AI 說得出工作資料夾，而且不會自己上傳 |
| [建立用戶端並登入](./clasp/建立用戶端並登入.md) | 終端機（Terminal）顯示你的課程信箱 |
| [第一次下載與上傳](./clasp/第一次下載與上傳.md) | 線上的專案多了 `sayHello.gs`，而且說得出 `pull` 和 `push` 各會蓋掉什麼 |

### 為什麼每個專案各裝一次 clasp

`gas-course` 是課程的入口，AI 工具每次都開啟它，共用的規則 `AGENTS.md` 和專案等級的模型情境協定（MCP）設定也放在這裡。最外層不安裝任何工具，每個單元再建立自己的次專案，各有一份 `package.json`：

![gas-course 最外層放共用的規則和識別證，unit02 和 catalog 等專案各有自己的工具清單和程式](./diagrams/course-folders.svg)

| 資料夾 | 安裝的工具 |
| --- | --- |
| `unit01`、`unit02`、`catalog/gas` 等 Apps Script 專案 | clasp |
| `catalog/web`、`lunch/worker`、`repair/web` 等 Cloudflare 專案 | Wrangler |

Apps Script 專案的程式都放在裡面的 `gs` 資料夾，例如 `unit02/gs`。`package.json` 等設定檔留在 `unit02`，clasp 的指令也在 `unit02` 執行。

這樣在哪個資料夾，就用哪個工具，不會弄錯。每個新專案都由你自己建立並安裝，重複幾次就會記住。登入只要做一次，所有專案都能使用。

## 出現錯誤時

終端機出現錯誤，或上傳後結果不對時，看[常見錯誤與除錯](./troubleshooting.md)的「電腦工具與網站」。
