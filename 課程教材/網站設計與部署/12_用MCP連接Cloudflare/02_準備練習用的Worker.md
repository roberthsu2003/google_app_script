[課程總覽](../../../README.md) › [單元 12（選修） 用模型情境協定（MCP）連接 Cloudflare](./README.md) › 02 準備練習用的 Worker

# 02 準備練習用的 Worker

**本章導覽** ｜ [請 AI 建立專案](#area-1) ｜ [在電腦執行，找到錯誤的原因](#area-local) ｜ [動手做｜弄壞設定，再修好](#area-break) ｜ [部署並開啟網址](#area-2) ｜ [留下三種記錄](#area-3)

**本章檔案** ｜ [下載 unit12-02.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit12-02.zip)　`src/index.js` 的完成檔，只用來對照。這個檔案由你請 AI 寫。

要練習找錯誤，得先有一個會出錯的網站。這一章做一個查詢活動報名率的小程式，其中一場活動故意少填名額。後面兩章再請人工智慧（AI）從線上找出原因。

這一章完成後，`unit12` 會長成下圖的樣子。現在不用自己建立這些檔案，照著步驟做就會完成。

![第 02 章完成後的 unit12 資料夾：src/index.js、wrangler.jsonc、package.json 等，執行記錄與之後建立的 D1 都在 Cloudflare](../../共用資源/diagrams/unit12-folders.svg)

<a id="area-1"></a>

## 請 AI 建立專案

本單元使用新的資料夾，不會動到其他單元的網站。需要的 **套件（Package）** 只有 Wrangler，用來把程式部署到 Cloudflare。

**先懂原理**　Wrangler 不會猜你想做什麼，它只看 `wrangler.jsonc`。這個檔案像一張**工作單**，Wrangler 照著它找檔案，再執行或部署：

| 設定 | 告訴 Wrangler 什麼 | 之後在哪裡用到 |
| --- | --- | --- |
| `name` | 網站的名稱，也是網址的第一段 | 請 AI 查詢時，要說出這個名稱 |
| `compatibility_date` | 指定執行時採用的相容性日期 | 沿用已測試的行為，無須每次部署都更新 |
| `main` | 程式在 `src/index.js` | 部署時上傳這個檔案 |
| `observability` | 把執行記錄存在 Cloudflare | AI 從記錄找出錯誤 |

最後一項是本單元的重點。AI 只能查到有存下來的東西，沒有記錄，它就只能猜。

**練習提示詞**　用 AI 工具開啟 `gas-course`，貼上這段提示詞（Prompt）。

```text
我要練習從線上的記錄找出網站的錯誤，
請幫我準備一個小小的 Cloudflare Worker 專案，
放在 unit12 資料夾。
已經有 unit12 時請先停下來，不要蓋掉它。

【package.json】
- 名稱 unit12-practice，private 是 true，
  type 是 module
- 只需要 wrangler，放在 devDependencies，
  版本固定 4.176.0
- npm run dev 執行 wrangler dev
- npm run deploy 執行 wrangler deploy
- 最上面用 "//" 欄位，以繁體中文說明每一項的用途

【.gitignore】寫這四行：
node_modules/
.wrangler/
.dev.vars*
.env*

【wrangler.jsonc】
- 名稱 unit12-practice，
  main 是 src/index.js，
  規則日期用 2026-10-01
- $schema 指向
  ./node_modules/wrangler/config-schema.json
- observability 的 enabled 設為 true，
  把執行記錄存在 Cloudflare
- 每一項上面用繁體中文寫一句註解

【src/index.js】
1. 三場活動直接寫在程式裡：
   E001 試算表入門，名額 30，已報名 24
   E002 AI 提示詞工作坊，名額 20，已報名 9
   E003 LINE 機器人實作，名額是 null，已報名 5
   E003 是故意少填的，請不要幫我補上
2. GET / 回傳文字「報名率查詢運作中」
3. GET /api/rate?id=E001 回傳
   { "ok": true, "data": { "活動編號": "E001",
     "活動名稱": "試算表入門", "報名率": 80 } }
   報名率是已報名除以名額，四捨五入成整數
4. 沒有名額時，用 console.error 記下
   「E003 沒有設定名額」，編號用實際的活動，
   對外只回傳狀態碼 500 和
   { "ok": false, "error": "系統忙碌中，請稍後再試" }
5. 找不到活動或路徑時，回傳狀態碼 404

檔案準備好後，執行 npm install，
再用 npx wrangler --version 確認版本。
請加上繁體中文註解。
不要登入 Cloudflare，也不要部署，我會自己來。
```

在終端機切到 `gas-course/unit12`，執行 `npm ls --depth=0`，應只列出 `wrangler@4.176.0`。

`package.json` 可逐項對照下方內容。`scripts` 有名字用 `npm run`，沒有就用 `npx`。例如 `npm run dev` 會執行 `wrangler dev`。

```json
{
  "//": [
    "這個檔案是工具清單，npm 依照它安裝套件",
    "套件 wrangler：在電腦測試網站，並部署到 Cloudflare",
    "指令 npm run dev：在自己的電腦開啟網站",
    "指令 npm run deploy：把網站部署到 Cloudflare",
    "type 是 module：讓程式可以用 import 讀取其他檔案"
  ],
  "name": "unit12-practice",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy"
  },
  "devDependencies": {
    "wrangler": "4.176.0"
  }
}
```

**自己核對**　打開檔案逐項檢查：

- [ ] `unit12` 裡有 `package.json`、`.gitignore`、`wrangler.jsonc`、`node_modules` 和 `src/index.js`
- [ ] `wrangler.jsonc` 有 `"observability"`，裡面的 `enabled` 是 `true`
- [ ] `src/index.js` 裡 E003 的名額是 `null`
- [ ] `src/index.js` 有 `console.error`，回傳給使用者的內容沒有「沒有設定名額」

`wrangler.jsonc` 應該像這樣，註解的文字可以不同：

```jsonc
{
  // 讓編輯器提示有哪些設定可以用
  "$schema": "./node_modules/wrangler/config-schema.json",
  // 網站的名字，會出現在網址裡
  "name": "unit12-practice",
  // Cloudflare 依這個日期的規則執行，避免日後更新影響結果
  "compatibility_date": "2026-10-01",
  // Worker 程式的位置
  "main": "src/index.js",
  // 把執行記錄存在 Cloudflare，之後才能查詢
  "observability": {
    "enabled": true
  }
}
```

<a id="area-local"></a>

## 在電腦執行，找到錯誤的原因

部署之前，先在自己的電腦看清楚：網站出錯時，使用者和你各看到什麼。

1. 開啟終端機（Terminal）並留在 `gas-course/unit12`，執行：

   ```sh
   npm run dev
   ```

   `dev` 是 `package.json` 的 `scripts` 裡取好的名字，實際執行的是 `wrangler dev`。沒有取名字的指令才用 `npx`。

2. 看到 `Ready on` 後，用瀏覽器開啟旁邊的網址，在後面加上 `/api/rate?id=E001`，應看到報名率 80。
3. 先猜：E003 沒有名額，改成 `/api/rate?id=E003` 後，瀏覽器和終端機各會顯示什麼？
4. 開啟網址，核對結果：

   | 誰在看 | 看到的內容 |
   | --- | --- |
   | 使用者，看瀏覽器 | 系統忙碌中，請稍後再試 |
   | 你，看終端機 | `E003 沒有設定名額` |

終端機的那一行，是程式用 `console.error` 寫下的 **執行記錄（Logs）** 。在電腦執行時，記錄顯示在終端機。部署後，記錄改存在 Cloudflare，後面幾章就是請 AI 去那裡找。

<a id="area-break"></a>

## 動手做｜弄壞設定，再修好

先蓋住「實際結果」，寫下自己的猜測。每次只改一項，看完就改回來，再做下一項。

| 改什麼 | 先猜 | 實際結果 |
| --- | --- | --- |
| 在 `src/index.js` 的 `console.error` 前面加上 `//`，存檔後再開一次 E003 | 使用者看到的會變嗎？終端機呢？ | 瀏覽器完全一樣，但終端機只剩狀態碼 500，沒有原因 |
| 把 `wrangler.jsonc` 的 `src/index.js` 改成 `src/indx.js`，按 Ctrl+C 停止，再執行 `npm run dev` | 哪裡會出錯？ | 沒有啟動，顯示 `The entry-point file at "src/indx.js" was not found.`，意思是找不到程式檔案 |

第一項最容易被忽略。網站看起來沒有差別，等到真的出錯，你和 AI 都只知道有錯，查不到原因。

✅ **檢查**　兩項都改回來，E003 的原因又出現在終端機。按 Ctrl+C 停止。

**換你試試**　請 AI 幫你寫新網站時，提示詞要多加哪一句，日後才查得到錯誤？

答案：例如「出錯時，用 `console.error` 記下原因，不要顯示給使用者」。記錄裡不要放密碼和客戶資料。

<a id="area-2"></a>

## 部署並開啟網址

1. 在 `unit12` 先試跑，不會真的部署：

   ```sh
   npx wrangler deploy --dry-run
   ```

   最後一行應是 `--dry-run: exiting now.`。黃色的 `WARNING` 可以略過。

2. Wrangler 和 MCP 分開登入。先執行第一行，與第 01 章核對帳號，並確認後台沒有同名 Worker，才執行第二行部署。還沒登入時，先執行 `npx wrangler login`：

   ```sh
   npx wrangler whoami
   npm run deploy
   ```

   第一次使用 Cloudflare 時，會請你取一個子網域的名字，例如 `amy-shop`。它會出現在所有網站的網址裡，不要放電話或 Email。

3. 開啟終端機列出的 `https://unit12-practice.你的子網域.workers.dev`。

✅ **檢查**　畫面顯示「報名率查詢運作中」。第一次部署後看到安全連線的錯誤時，等幾分鐘再重新整理。

<a id="area-3"></a>

## 留下三種記錄

在網址後面加上下列內容，各開啟一次：

| 加在網址後面 | 應該看到 | 狀態碼 |
| --- | --- | :---: |
| `/api/rate?id=E001` | 報名率 80 | 200 |
| `/api/rate?id=E002` | 報名率 45 | 200 |
| `/api/rate?id=E003` | 系統忙碌中，請稍後再試 | 500 |

再把 E003 重新整理兩次，讓錯誤至少有 3 筆，並記下現在的時間。第 04、05 章會用到。

使用者只看到「系統忙碌中」，不知道原因。真正的原因和剛才的終端機一樣，只是現在存在 Cloudflare 的執行記錄裡，只有你看得到。

**換你試試**　為什麼不直接把「E003 沒有設定名額」顯示給使用者？

答案：錯誤內容可能包含網址、欄位名稱等內部資訊，使用者看了也不能處理。所以對外只說暫時不能使用，詳細原因留在記錄。

接著做[補充實作｜用 Wrangler 預覽 Pages 活動公告](./02A_Pages活動公告.md)，完成後回到這裡進入第 03 章。

---

[⬅️ 上一章](./01_MCP能幫你做什麼.md) ｜ [下一章 ➔](./03_連接CloudflareMCP.md)
