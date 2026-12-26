[課程總覽](../../../README.md) › [單元 07 用 clasp 與 Wrangler 建立商品型錄網站](./README.md) › 02 用Wrangler部署網頁

# 02 用 Wrangler 部署網頁

**本章導覽** ｜ [clasp 和 Wrangler 各做什麼](#area-1) ｜ [請 AI 安裝 Wrangler](#area-2) ｜ [動手做｜把規則加進 AGENTS.md](#area-3) ｜ [在自己的電腦開啟](#area-4) ｜ [部署到 Cloudflare](#area-5) ｜ [動手做｜改標題，再部署一次](#area-6)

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

## 請 AI 安裝 Wrangler

Wrangler 是 Cloudflare 提供的 **套件（Package）** ，也就是別人寫好、可以安裝來用的工具。它負責兩件事：在自己的電腦測試網站，以及把網站部署到 Cloudflare。

安裝前要先有 `package.json`，它是這個專案的工具清單，和安裝 clasp 時用的檔案相同。內容如下：

```json
{
  "//": [
    "這個檔案是工具清單，npm 依照它安裝套件",
    "套件 wrangler：在電腦測試網站，並部署到 Cloudflare",
    "指令 npm run dev：在自己的電腦開啟網站",
    "指令 npm run deploy：把網站部署到 Cloudflare"
  ],
  "name": "catalog-web",
  "private": true,
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy"
  },
  "devDependencies": {
    "wrangler": "4.176.0"
  }
}
```

| 內容 | 用途 |
| --- | --- |
| `"//"` | 寫給人看的註解，npm 不會執行。`.json` 檔不能用一般的 `//` 註解，所以寫成一個欄位 |
| `scripts` | 幫長指令取簡短的名字，例如 `npm run dev` |
| `devDependencies` | 要安裝的套件和版本。這裡只有 `wrangler`，大家用同一個版本，結果才會相同 |

1. 用 AI 工具開啟 `gas-course`，貼上下方提示詞並送出。
2. AI 詢問是否執行指令時，核對是 `node -v`、`npm install` 或 `npx wrangler --version`，再按同意。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具準備資料夾並安裝 Wrangler。像跟同事說話一樣，先講想做什麼，再講需要的東西和不要做的事。

```text
我做好了一個網頁 catalog/index.html，
想用 Wrangler 把它放到 Cloudflare，請幫我準備並安裝。

動手之前，請先看一下：
- 找不到 catalog/index.html，就先停下來告訴我
- 已經有 catalog/web/package.json，也先停下來，
  不要蓋掉它

請先整理資料夾：
- 建立 catalog/web，裡面再建一個 public
- 把 index.html 和它用到的圖片、CSS 檔搬進 public

再幫我在 catalog/web 建立 package.json：
- 專案名稱叫 catalog-web，private 設為 true
- 只需要一個套件 wrangler，放在 devDependencies，
  版本固定用 4.176.0
- 我想用 npm run dev 在電腦看網站，
  它會執行 wrangler dev
- 我想用 npm run deploy 部署網站，
  它會執行 wrangler deploy

請在 package.json 最上面加一個叫 "//" 的欄位，
裡面用繁體中文一句一句說明：
這個檔案、wrangler 套件和兩個指令各是做什麼的。
JSON 檔不能用一般的 // 註解，所以要寫成欄位。

另外在同一個資料夾建立 .gitignore，寫這四行，
避免把套件和密碼檔上傳到 GitHub：
node_modules/
.wrangler/
.dev.vars*
.env*

檔案準備好後，請幫我：
1. 用 node -v 看 Node.js 是不是 22 以上，
   太舊就先停下來，提醒我更新
2. 執行 npm install 安裝
3. 用 npx wrangler --version 確認裝好了

我是初學者，每執行一個指令前，
請先用一句話告訴我它在做什麼。
裝好後，告訴我裝了什麼套件、它能做什麼、是哪一版。

有幾件事請不要做：
- 不要全域安裝，也不要多裝其他套件
- 不要執行 npm audit fix
- 不要登入 Cloudflare，也不要部署
- 不要建立 Wrangler 的設定檔，下一步再做

如果 Windows 的 PowerShell 擋下指令，
請改用 cmd /c 執行。
```

**自己核對**　先打開 `catalog/web`，檢查檔案：

| 檔案或資料夾 | 應該看到 |
| --- | --- |
| `package.json` | 內容和上方相同，`"//"` 的說明文字可以不同 |
| `node_modules` | 安裝好的套件，不用打開或修改 |
| `package-lock.json` | npm 自動產生的版本記錄，不用修改 |
| `.gitignore` | 四行，避免把密碼檔和套件上傳到 GitHub |
| `public/index.html` | 上一章的網頁 |

再檢查套件。開啟終端機並切到 `gas-course`，執行：

```sh
cd catalog/web
npm ls --depth=0
npx wrangler --version
```

✅ **檢查**　`npm ls` 只列出 `wrangler@4.176.0`，下一個指令顯示 `4.176.0`。

| 看到的狀況 | 處理方法 |
| --- | --- |
| `UNMET DEPENDENCY` 或 `(empty)` | 還沒裝好。確認位置是 `catalog/web`，再執行 `npm install` |
| 列出 `@google/clasp` | 位置在 `gas-course`，執行 `cd catalog/web` |
| `EJSONPARSE` | `package.json` 的格式有錯，請 AI 核對逗號和引號 |
| `npm warn` | 可以略過，版本號正確就好 |

> `public` 裡的檔案，任何人都能下載。金鑰、客戶名單和成本表都不能放進去。

**建立 Wrangler 的設定檔**

Wrangler 裝好了，但它還不知道網站叫什麼名字、網頁放在哪裡。把這些事寫進 `wrangler.jsonc`，它就會照著做。這種檔案可以直接用 `//` 寫註解。

**練習提示詞**　像跟同事說話一樣，把需要的設定告訴 AI。

```text
我已經在 catalog/web 裝好 Wrangler 了，
請幫我建立它的設定檔 wrangler.jsonc。

我的需求是：
- 網站的名字叫 catalog-web
- 要公開的網頁都放在 public 資料夾
- Cloudflare 的規則日期用 2026-10-01
- 讓編輯器能提示有哪些設定可以用，
  設定說明在 node_modules/wrangler/config-schema.json

這次只有網頁，還沒有 Worker 程式和資料庫，
所以先不要加其他設定。
請在每一項上面，用繁體中文寫一句註解，
讓我看得懂它是做什麼的。

先幫我建立檔案就好，不要部署。
```

**自己核對**　打開 `catalog/web/wrangler.jsonc`，和下面比對。註解的文字和設定的順序可以不同，設定的名稱和值要相同。

```jsonc
{
  // 讓編輯器提示有哪些設定可以用
  "$schema": "./node_modules/wrangler/config-schema.json",
  // 網站的名字，會出現在網址裡
  "name": "catalog-web",
  // Cloudflare 依這個日期的規則執行，避免日後更新影響網站
  "compatibility_date": "2026-10-01",
  // 要公開的資料夾
  "assets": {
    "directory": "./public"
  }
}
```

一項一項檢查：

- [ ] 檔案在 `catalog/web`，和 `package.json` 放在一起，不在 `public` 裡
- [ ] `name` 是 `catalog-web`
- [ ] `directory` 是 `./public`
- [ ] 沒有 `main`，也沒有 `d1_databases`，後面的章節才會加入

再請 Wrangler 幫你檢查一次。在 `catalog/web` 執行：

```sh
npx wrangler deploy --dry-run
```

`--dry-run` 是試跑，不會真的把網站放到網路上。

✅ **檢查**　最後一行是 `--dry-run: exiting now.`，而且沒有 `ERROR`。

> 畫面可能出現黃色的 `WARNING`，建議改用另一個工具 `cf`，或提示有新版本。這不是錯誤，課程使用 Wrangler，不用安裝或更新。

結果不一樣時，告訴 AI：「我的 `wrangler.jsonc` 和講義不同」，貼上講義的內容，請它修正。也可以直接把上面的內容貼進檔案，再存檔。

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

✅ **檢查**　手機看得到 6 張商品卡片，搜尋「電腦周邊」剩 2 張。

> 第一次部署後，可能會看到「這個網站無法提供安全連線」或 `ERR_SSL_VERSION_OR_CIPHER_MISMATCH`。這是 Cloudflare 還在準備安全憑證，等幾分鐘再重新整理，不用重新部署。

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
