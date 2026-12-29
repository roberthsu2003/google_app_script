[課程總覽](../../../README.md) › [Cloudflare MCP 與 Wrangler](./README.md) › 用 Wrangler 預覽 Pages 活動公告

# 用 Wrangler 預覽 Pages 活動公告

**本章導覽** ｜ [選擇服務](#services) ｜ [預覽公告](#preview) ｜ [發布公告](#publish) ｜ [常用指令](#commands)

人資同事想先看活動公告，再決定是否公開。你已經有能算出報名率的 Worker，這次只需要一張顯示活動名稱和名額的網頁。

<a id="services"></a>

## 選擇服務

| 同事的問題 | 交給誰 | 你會看到什麼 |
| --- | --- | --- |
| 活動有幾個名額？ | Pages 提供寫好的靜態網頁（Static Site） | 試算表入門，名額 30 人 |
| 現在報名率多少？ | 〈準備練習用的 Worker〉的 Worker 執行程式 | 24 除以 30，顯示 80 |
| 有幾筆報名尚未取消？ | 〈用人工智慧（AI）建立 D1 並核對報名資料〉用 D1 資料庫（Database）查詢 | 3 筆測試資料中有 2 筆已報名 |

三個範例各自獨立。公告上的文字由你修改，Worker 用程式裡的數字計算。〈用人工智慧（AI）建立 D1 並核對報名資料〉的三筆資料只用來練習查詢。

<a id="preview"></a>

## 動手做｜在本機預覽公告

1. 開啟〈準備練習用的 Worker〉的 Worker 首頁，確認仍顯示「報名率查詢運作中」。
2. 用人工智慧（AI）工具開啟 `gas-course`。

**練習提示詞**　在工具中貼上以下需求。

```text
人資想先看看活動公告，請只新增 unit12/pages/public/index.html。
如果檔案已存在，先停下來。
用繁體中文，頁面標題和大標題都是「活動公告」。
內文寫「E001 試算表入門，名額 30 人」。
請用 UTF-8 編碼，加上繁體中文註解。
不要改 Worker 或設定檔，不要安裝套件或部署。
```

**自己核對**　確認只有公告檔案被新增。

3. 開啟 `index.html`，找到大標題 `<h1>` 和內文 `<p>`。只有 `public` 裡的檔案會交給 Pages，先確認裡面只有這張公告。
4. 在終端機（Terminal）從 `gas-course/unit12` 執行下列指令。第二行會沿用上層已安裝的 Wrangler。

   ```sh
   cd pages
   npx wrangler pages dev public
   ```

5. 開啟終端機顯示的本機網址。確認大標題是「活動公告」，內文有「名額 30 人」。看到先前的 Worker 文字時，核對你開的是這次印出的網址。
6. 把內文改為「名額 30 人，額滿截止」，存檔並重新整理。線上的 Worker 首頁應該維持原樣。

**換你試試**　加上第二段「E002 AI 提示詞工作坊，名額 20 人」。確認兩場活動都看得到，再按 `Ctrl+C` 停止預覽。

<a id="publish"></a>

## 動手做｜發布公告（選做）

本機預覽已完成基本練習。需要公開網址時，留在 `unit12/pages`，只上傳虛構公告。依 [Cloudflare Pages 直接上傳指南](https://developers.cloudflare.com/pages/get-started/direct-upload/) 操作。

1. 執行 `npx wrangler whoami` 核對練習帳號，再用 `npx wrangler pages project list` 核對已有網站。
2. 執行 `npx wrangler pages project create`，輸入未使用的專案名稱，正式分支（Production Branch）填 `main`。
3. 把下方的 `YOUR_PROJECT` 換成剛建立的名稱，再自行執行。

   ```sh
   npx wrangler pages deploy public --project-name YOUR_PROJECT --branch main
   npx wrangler pages deployment list --project-name YOUR_PROJECT
   ```

4. 開啟部署結果的網址，核對兩場活動。若只做練習，可在後台選取剛建立的 Pages 專案，核對名稱後從設定刪除。刪除 Worker 不會移除公告。

無論是否發布，在 `unit12/pages` 的終端機，執行 `cd ..` 回到 `unit12`，再繼續下一章。

<a id="commands"></a>

## 常用指令

在 `unit12` 執行下列指令。`package.json` 的 `scripts` 有名字用 `npm run`，沒有就用 `npx`。

| 目的 | 指令 | 核對結果 |
| --- | --- | --- |
| 查看 Pages 的指令 | `npx wrangler pages --help` | 找到 `dev` 與 `deploy` |
| 本機執行 Worker | `npm run dev` | 開啟本機網址 |
| 檢查 Worker 設定與打包 | `npx wrangler deploy --dry-run` | 結尾顯示 `--dry-run: exiting now.` |
| 更新線上 Worker | `npm run deploy` | 顯示部署網址 |
| 查看即時記錄 | `npx wrangler tail` | 連線後重新開啟線上 E001，觀察新請求，再按 `Ctrl+C` |
| 列出線上 D1 | `npx wrangler d1 list` | 尚未建立時清單可以是空的 |
| 查看 D1 查詢選項 | `npx wrangler d1 execute --help` | `--local` 操作本機，`--remote` 操作線上 |

「建立型錄網站」會用 Worker 的靜態資源（Static Assets）一起提供網頁與程式。到時依該單元的設定部署，不需要再建立 Pages 專案。

---

[⬅️ 上一章](./準備練習用的Worker.md) ｜ [下一章 ➔](./核對MCP權限與操作規則.md)
