[課程總覽](../../../README.md) › [單元 07 用 clasp 與 Wrangler 建立商品型錄網站](./README.md) › 02 用Wrangler部署網頁

# 02 用 Wrangler 部署網頁

**本章導覽** ｜ [clasp 和 Wrangler 各做什麼](#area-1) ｜ [建立網站資料夾](#area-2) ｜ [動手做｜把規則加進 AGENTS.md](#area-3) ｜ [在自己的電腦開啟](#area-4) ｜ [部署到 Cloudflare](#area-5) ｜ [動手做｜改標題，再部署一次](#area-6)

**本章檔案** ｜ [下載 unit07-02.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit07-02.zip)　內有 `web` 資料夾，放著安裝 Wrangler 需要的檔案。

網頁現在只有你的電腦打得開。這一章把它放到 Cloudflare，讓客戶用手機也能看。

<a id="area-1"></a>

## clasp 和 Wrangler 各做什麼

| 工具 | 管理的內容 | 上傳指令 |
| --- | --- | --- |
| clasp | Google 的 Apps Script 程式 | `npx clasp push` |
| Wrangler | Cloudflare 的網頁、Worker 和 D1 | `npm run deploy` |

Wrangler 管理的三樣東西，用途不同：

| 名稱 | 是什麼 | 在哪裡執行 | 哪一章加入 |
| --- | --- | --- | --- |
| 網頁 | 客戶看到的畫面 | 客戶的手機或電腦 | 本章 |
| Worker | 處理請求的程式，例如檢查密碼 | Cloudflare | 第 04 章 |
| D1 | 保存詢價單的資料庫（Database） | Cloudflare | 第 05 章 |

Worker 是一種 **無伺服器（Serverless）** 程式：有人開啟網址時才執行，伺服器由 Cloudflare 管理。你寫過的 Apps Script 也是同樣的做法，只是放在 Google。

> 這一章只部署網頁。Cloudflare 的後台會把整個專案都稱為 Worker，所以看到 `catalog-web` 列在 Worker 裡是正常的。

兩個工具不會互相影響，所以各用一個資料夾：

| 資料夾 | 內容 | 哪一章建立 |
| --- | --- | --- |
| `catalog/web` | 網站，用 Wrangler | 本章 |
| `catalog/gas` | Apps Script，用 clasp | 第 03 章 |

<a id="area-2"></a>

## 建立網站資料夾

1. 把 `unit07-02.zip` 解壓縮，將 `web` 資料夾移到 `gas-course/catalog` 裡。
2. 在 `web` 裡建立 `public` 資料夾。
3. 把上一章的 `index.html` 移到 `public`。有圖片或 CSS 檔時一起移動。

> `public` 裡的檔案，任何人都能下載。金鑰、客戶名單和成本表都不能放進去。

4. 開啟終端機並切到 `gas-course`，執行：

```sh
cd catalog/web
npm ci
npx wrangler --version
```

`npm ci` 會依 `package-lock.json` 安裝 Wrangler，不需要全域安裝。過程中的 `npm warn` 可以略過，最後要看到 Wrangler 的版本號碼。

**建立 Wrangler 的設定檔**

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具建立設定檔。

```text
請建立 catalog/web/wrangler.jsonc，內容如下，不要增加其他設定：
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "catalog-web",
  "compatibility_date": "2026-10-01",
  "assets": {
    "directory": "./public"
  }
}
建立後，用初學者聽得懂的方式說明每一項的用途。
不要執行部署。
```

**自己核對**　`web` 裡多了 `wrangler.jsonc`，內容和提示詞相同。想自己建立時，把大括號的內容貼到新檔案再存檔。

| 設定 | 用途 |
| --- | --- |
| `$schema` | 讓編輯器提示有哪些設定可用 |
| `name` | 網站名稱，會出現在網址裡 |
| `compatibility_date` | Cloudflare 依這個日期的規則執行，避免日後更新影響網站 |
| `assets.directory` | 要公開的資料夾 |

<a id="area-3"></a>

## 動手做｜把規則加進 AGENTS.md

部署後，所有人都會看到新網頁。之後還會建立存放密碼的 `.dev.vars`。這兩件事都要由你自己處理，所以把規則寫進 `AGENTS.md`。

1. 貼上下列提示詞並送出。想自己加入時，把 `##` 開始的文字貼到 `AGENTS.md` 最後，再存檔。

   ```text
   請把下列規則加到 gas-course/AGENTS.md 的最後。
   不要修改其他規則，也不要修改其他檔案。
   已經有相同的規則時，不要重複加入。

   ## 網站

   - catalog/web 和 repair/web 是 Cloudflare 專案，
     不要在裡面執行 clasp。
   - 不讀取 .dev.vars，不自行部署，
     也不修改線上的資料庫。
   ```

2. 打開 `AGENTS.md`，確認最後多了這兩條規則，原本的內容沒有改變。
3. 開新對話，問 AI：「改完 catalog/web 的網頁後，你會做什麼？」

✅ **檢查**　AI 說不會自己部署，也不會讀 `.dev.vars`。

<a id="area-4"></a>

## 在自己的電腦開啟

1. 在 `catalog/web` 執行：

   ```sh
   npm run dev
   ```

2. 看到 `Ready on` 後，用瀏覽器開啟旁邊的網址，通常是 `http://localhost:8787`。
3. 核對畫面：有 6 張商品卡片，搜尋和勾選都正常。

`localhost` 指的是自己的電腦，別人打不開。要停止時，在終端機按 Ctrl+C。

<a id="area-5"></a>

## 部署到 Cloudflare

1. 按 Ctrl+C 停止本機網站，再登入：

   ```sh
   npx wrangler login
   npx wrangler whoami
   ```

   `login` 會開啟瀏覽器，請確認帳號再按允許。`whoami` 應顯示你的 Cloudflare 帳號。

2. 確認帳號裡沒有另一個叫 `catalog-web` 的 Worker。有的話，先改 `wrangler.jsonc` 的 `name`，避免覆蓋。
3. 部署：

   ```sh
   npm run deploy
   ```

   第一次使用時，可能會請你設定 `workers.dev` 的子網域名稱。這個名稱會出現在網址裡，請依畫面完成。

4. 終端機最後會列出 `https://catalog-web.你的子網域.workers.dev`。用手機開啟這個網址。

✅ **檢查**　手機看得到 6 張商品卡片，搜尋「電腦周邊」剩 2 張。剛部署時若打不開，稍等一下再重新整理。

<a id="area-6"></a>

## 動手做｜改標題，再部署一次

1. 用手機開啟網站，記下目前的標題。
2. 把 `public/index.html` 的標題「商品型錄」改成「春季商品型錄」，存檔。
3. 重新整理手機。標題沒有改變，因為新檔案還在你的電腦。
4. 執行 `npm run deploy`，再重新整理手機。
5. 核對結果：標題變成「春季商品型錄」。

**換你試試**　在網址後面加上 `/wrangler.jsonc`，看得到設定檔嗎？

答案：看不到。設定檔在 `web`，不在 `public`，所以沒有公開。

---

[⬅️ 上一章](./01_做出靜態型錄.md) ｜ [下一章 ➔](./03_用clasp建立商品API.md)
