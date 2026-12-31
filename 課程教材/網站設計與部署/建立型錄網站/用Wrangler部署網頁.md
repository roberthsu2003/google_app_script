[課程總覽](../../../README.md) › [建立型錄網站](./README.md) › 用 Wrangler 部署網頁

# 用 Wrangler 部署網頁

**本章導覽** ｜ [clasp 和 Wrangler 各做什麼](#area-1) ｜ [建立專案並安裝 Wrangler](#area-2) ｜ [動手做｜自己寫一個最小的 Worker](#area-mini) ｜ [建立網站的設定檔](#area-config) ｜ [動手做｜把規則加進 AGENTS.md](#area-3) ｜ [在自己的電腦開啟](#area-4) ｜ [部署到 Cloudflare](#area-5) ｜ [動手做｜改標題，再部署一次](#area-6) ｜ [動手做｜部署 hello，看懂名稱](#area-hello) ｜ [動手做｜刪除 Worker，再建立一次](#area-7)

**工作資料夾**　`catalog/web`　本章會建立它，再把它寫進 `gas-course/AGENTS.md`。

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
| Worker | 處理請求的程式，例如檢查密碼 | Cloudflare | 〈用 Worker 連接試算表〉 |
| D1 | 保存詢價單的資料庫（Database） | Cloudflare | 〈用 D1 儲存詢價單〉 |

Worker 是一種 **無伺服器（Serverless）** 程式：有人開啟網址時才執行，伺服器由 Cloudflare 管理。你寫過的 Apps Script 也是同樣的做法，只是放在 Google。

> 這一章只部署網頁。Cloudflare 的後台會把整個專案都稱為 Worker，所以看到 `catalog-web` 列在 Worker 裡是正常的。

兩個工具不會互相影響，所以各用一個資料夾：

| 資料夾 | 內容 | 哪一章建立 |
| --- | --- | --- |
| `catalog/web` | 網站，用 Wrangler | 本章 |
| `catalog/gas` | Apps Script，用 clasp | 〈用 clasp 建立商品 API〉 |

整個單元完成後，`catalog` 會長成下圖的樣子。現在不用自己建立這些檔案，之後每一章會加入幾個。這一章先完成有底色的部分。

![catalog 完成後的資料夾：web 放網頁、Worker 程式與部署設定，gas 放 Apps Script 程式，每個檔案標示在哪一章建立](../../共用資源/diagrams/catalog-folders.svg)

<a id="area-2"></a>

## 動手做｜建立專案並安裝 Wrangler

Wrangler 是 Cloudflare 提供的 **套件（Package）** ，也就是別人寫好、可以安裝來用的工具。它負責兩件事：在自己的電腦測試網站，以及把網站部署到 Cloudflare。

安裝前要先有 `package.json`，它是這個專案的工具清單，和安裝 clasp 時用的檔案相同。由你自己建立並安裝工具，再請 AI 補上指令的名字和註解。沒有取名字的指令才用 `npx` 執行。

1. **自己建立 Node.js 專案**　開啟終端機（Terminal）並切到 `gas-course`，一次輸入一行：

   ```sh
   cd catalog
   mkdir web
   cd web
   npm init -y
   npm install -D -E wrangler@4.176.0
   npm ls --depth=0
   ```

   每個新專案都是同樣的順序：建立資料夾、進入資料夾、建立工具清單、安裝 Wrangler、核對。

   ✅ 游標前面是 `web`，清單只有 `wrangler@4.176.0`。`npm warn` 開頭的訊息可以略過。`mkdir` 說資料夾已經存在時，先看裡面有什麼，不要繼續。

   **告訴 AI 現在的工作資料夾**　打開 `gas-course/AGENTS.md`，改成下面這一行。存檔後開新對話，AI 才會讀到新的內容。

   ```md
   目前的工作資料夾：catalog/web
   ```
2. 用 AI 工具開啟 `gas-course`，貼上下方提示詞並送出。

🎯 **目的**　把做好的網頁搬進剛才建立的專案，並替常用的指令取名字。這一步還不會公開網站。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具整理剛才建立的專案。像跟同事說話一樣，先講想做什麼，再講需要的東西和不要做的事。

```text
我做好了一個網頁 catalog/index.html，
想用 Wrangler 把它放到 Cloudflare。
我已經在 catalog/web 建立 Node.js 專案，
也裝好 Wrangler 4.176.0 版，請不要重新安裝。
請幫我整理這個專案。

- 專案名稱改成 catalog-web
- 要公開的檔案放在 catalog/web/public，
  請把 index.html 和它用到的圖片、CSS 檔搬進去
- 整理 package.json，用不到的項目請移除，
  並設定成不會公開到網路上
- 之後我會用 npm run dev 在電腦看網站，
  用 npm run deploy 部署
- 套件和存放密碼的檔案，不可以上傳到 GitHub
- package.json 的每一項都要用繁體中文註解，
  說明它的用途，以及為什麼要這樣設定。
  註解寫成 "//" 開頭的欄位，檔案才讀得到

這些情況請先停下來告訴我：
- 找不到 catalog/index.html
- catalog/web/public 裡已經有檔案，不要蓋掉

這次只要整理專案，不要登入 Cloudflare 或部署。
Wrangler 的設定檔，下一步再請你寫。

完成後請把 package.json 和 .gitignore 的內容
完整列出來給我核對。
```

**核對設定**　打開 `catalog/web/package.json`，和下面逐項比對。`"//"` 開頭的是註解，npm 不會執行，文字可以和下面不同，但每一項都要說明原因。

```json
{
  "//name": "專案的名稱，才知道這份清單屬於哪個專案",
  "name": "catalog-web",
  "//private": "設成 true，避免不小心公開到網路上",
  "private": true,
  "//scripts": [
    "替很長的指令取簡短的名字，用 npm run 加名字執行",
    "dev：在自己的電腦開啟網站，部署前先測試",
    "deploy：把網站部署到 Cloudflare"
  ],
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy"
  },
  "//devDependencies": "wrangler 負責測試和部署；版本固定，結果才會和教材一樣",
  "devDependencies": {
    "wrangler": "4.176.0"
  }
}
```

`.gitignore` 列出不能上傳到 GitHub 的檔案。`#` 開頭的是註解，文字可以不同：

```gitignore
# 套件，換電腦時重新安裝就有，不用上傳
node_modules/
# Wrangler 的暫存檔和本機資料庫，只在這台電腦使用
.wrangler/
# 存放密碼的檔案，絕對不可以公開
.dev.vars*
.env*
```

| 核對 | 不對時，把這句話貼給 AI |
| --- | --- |
| Wrangler 的版本是 `4.176.0`，前面沒有 `^` | 「Wrangler 請固定用 4.176.0 版，再重新安裝。」 |
| `scripts` 的名字和教材相同 | 「請把指令的名字改成講義列出的那幾個。」 |
| 每一項都有註解，說明為什麼這樣設定 | 「請幫每一項設定補上繁體中文註解，說明為什麼要這樣設定。」 |
| `.gitignore` 擋下套件和密碼檔 | 「請在 .gitignore 補上講義列出的檔案，不要上傳到 GitHub。」 |
| `gas-course` 最外層沒有多出 `package.json` | 「工具只能裝在 catalog/web 裡，請移除最外層剛才多裝的檔案。」 |

> AI 建議執行 `npm audit fix` 時不要同意，它會改掉課程使用的版本。Windows 的 PowerShell 擋下指令時，請 AI 改用 cmd 執行。

**自己核對**　再看 `catalog/web` 裡的檔案：

> **為什麼這樣寫 Prompt**　先說「已經裝好，不要重新安裝」，AI 就不會更換版本。再請它檢查 `catalog/index.html` 在不在、`public` 裡有沒有檔案，能防止它蓋掉你的網頁。

| 檔案或資料夾 | 應該看到 |
| --- | --- |
| `node_modules` | 安裝好的套件，不用打開或修改 |
| `package-lock.json` | npm 自動產生的版本記錄，不用修改 |
| `public/index.html` | 上一章的網頁 |

再檢查套件。回到終端機，在 `catalog/web` 執行：

```sh
npm ls --depth=0
npx wrangler --version
```

✅ **檢查**　`npm ls` 只列出 `wrangler@4.176.0`，下一個指令顯示 `4.176.0`。

| 看到的狀況 | 處理方法 |
| --- | --- |
| `UNMET DEPENDENCY` 或 `(empty)` | 還沒裝好。確認位置是 `catalog/web`，再執行 `npm install` |
| 列出 `@google/clasp` | 位置不在 `catalog/web`，切過去再執行一次 |
| `EJSONPARSE` | `package.json` 的格式有錯，請 AI 核對逗號和引號 |
| `npm warn` | 可以略過，版本號正確就好 |

> `public` 裡的檔案，任何人都能下載。金鑰、客戶名單和成本表都不能放進去。

<a id="area-mini"></a>

## 動手做｜自己寫一個最小的 Worker

請 AI 做設定之前，先弄懂 Wrangler 怎麼運作。這一節**不用 AI**，自己輸入兩個很短的檔案。

Wrangler 不會猜你想做什麼，它只看 `wrangler.jsonc`。這個檔案像一張**工作單**，寫著名稱和程式的位置，Wrangler 照著它找檔案，再執行或部署。

1. 在 `catalog/web` 建立資料夾 `hello`，裡面新增 `index.js`，輸入：

   ```javascript
   export default {
     fetch(request) {
       return new Response('你好，這是我的第一個 Worker');
     },
   };
   ```

   有人開啟網址時，Cloudflare 就執行 `fetch`，把 `return` 後面的內容送回去。這就是一個完整的 Worker。

2. 在 `hello` 新增 `wrangler.jsonc`，輸入：

   ```jsonc
   {
     // 名稱，部署後會出現在網址裡
     "name": "hello-worker",
     // 程式在哪裡
     "main": "index.js",
     // 依哪一天的規則執行
     "compatibility_date": "2026-10-01"
   }
   ```

3. 在 `catalog/web` 執行：

   ```sh
   cd hello
   npx wrangler dev
   ```

4. 看到 `Ready on` 後，用瀏覽器開啟旁邊的網址，應顯示「你好，這是我的第一個 Worker」。
5. 把「你好」改成自己的名字，存檔後重新整理，文字跟著改變。

**先猜，再試**

先寫下你的答案，再動手做。每次試完都改回來：

| 改什麼 | 先猜會怎樣 | 實際結果 |
| --- | --- | --- |
| 在網址後面加上 `/abc` | 會出錯嗎？ | 一樣顯示你好。程式沒有檢查網址，所以每個網址都得到相同的回答 |
| 把 `main` 改成 `indx.js`，按 Ctrl+C 停止，再執行 `npx wrangler dev` | 哪裡會出錯？ | 沒有啟動，顯示 `The entry-point file at "indx.js" was not found.`，意思是找不到程式檔案 |

第二項說明了工作單的作用：檔案還在，但工作單寫錯，Wrangler 就找不到。

✅ **檢查**　改回 `index.js` 後，網頁恢復正常。按 Ctrl+C 停止，再執行 `cd ..` 回到 `catalog/web`。

`hello` 先留著，本章後面會部署它一次。

<a id="area-config"></a>

## 建立網站的設定檔

型錄網站也需要自己的工作單。和 `hello` 不同的是，它現在只有網頁，還沒有 Worker 程式，所以不寫 `main`，改用 `assets` 告訴 Wrangler 網頁放在哪裡。

下圖是整個單元完成後的設定。每一行都指向一樣東西，這一章只會寫前兩項：

![wrangler.jsonc 的四項設定：name 對應網址，assets 對應 public 資料夾，main 對應 src/index.js，d1_databases 對應資料庫](../../共用資源/diagrams/wrangler-config.svg)

`wrangler.jsonc` 可以直接用 `//` 寫註解。原理懂了，接著請 AI 幫你寫。

🎯 **目的**　告訴 Wrangler 網站叫什麼、要公開哪個資料夾。只有放在那裡的檔案會被看到。

**練習提示詞**　像跟同事說話一樣，把需要的設定告訴 AI。

```text
catalog/web 已經裝好 Wrangler 了，
請幫我寫它的設定檔 wrangler.jsonc：
- 網站的名字叫 catalog-web
- 只公開 public 資料夾裡的檔案
- Cloudflare 的規則日期用 2026-10-01
- 用編輯器打開時，要能提示有哪些設定可以用

這次只有網頁，還沒有 Worker 程式和資料庫，
先不要加其他設定。
每一項上面都要用繁體中文註解，
說明它的用途，以及為什麼要這樣設定。

完成後把完整內容列出來給我核對，不要部署。
```

**自己核對**　打開 `catalog/web/wrangler.jsonc`，和下面比對。註解的文字和設定的順序可以不同，設定的名稱和值要相同。

```jsonc
{
  // 讓編輯器提示有哪些設定可以用，打錯字也會提醒
  "$schema": "./node_modules/wrangler/config-schema.json",
  // 網站的名字，會出現在網址裡；改名會部署成另一個網站
  "name": "catalog-web",
  // Cloudflare 依這個日期的規則執行，避免日後更新影響網站
  "compatibility_date": "2026-10-01",
  // 只公開這個資料夾，其他檔案別人看不到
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

**先猜，再試**　把 `./public` 改成 `./publik`，再試跑一次。先猜 Wrangler 會說什麼。

答案：出現 `ERROR`，說明 `assets.directory` 指定的資料夾不存在（`does not exist`）。看到這種訊息，就回工作單核對資料夾名稱。測完改回 `./public`，再試跑一次確認正常。

> 畫面可能出現黃色的 `WARNING`，建議改用另一個工具 `cf`，或提示有新版本。這不是錯誤，課程使用 Wrangler，不用安裝或更新。

結果不一樣時，告訴 AI：「我的 `wrangler.jsonc` 和講義不同」，貼上講義的內容，請它修正。也可以直接把上面的內容貼進檔案，再存檔。

<a id="area-3"></a>

## 動手做｜把規則加進 AGENTS.md

部署後，所有人都會看到新網頁。之後還會建立存放密碼的 `.dev.vars`。這兩件事都要由你自己處理，所以把規則寫進 `AGENTS.md`。

1. 貼上下列提示詞並送出。想自己加入時，把 `##` 開始的文字貼到 `AGENTS.md` 最後，再存檔。

   🎯 **目的**　避免 AI 在網站資料夾用錯工具、打開密碼檔，或自己把網站部署出去。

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

### 先看懂網址裡的名字

部署後會得到一個網址，例如 `https://catalog-web.amy-shop.workers.dev`。它由三段組成：

| 網址的一段 | 是什麼 | 由誰決定 |
| --- | --- | --- |
| `catalog-web` | Worker 的名稱 | `wrangler.jsonc` 的 `name` |
| `amy-shop` | 你帳戶的 **子網域（Subdomain）** | 第一次使用時取名，整個帳戶共用一個 |
| `workers.dev` | Cloudflare 提供的免費網域 | 固定不變 |

Worker 的名稱像門牌上的店名，子網域像整棟樓的名字。之後部署的其他 Worker，都會用同一個子網域，例如 `lunch-bot.amy-shop.workers.dev`。

所以子網域請取代表你或公司的名字，不要取 `catalog-web` 這類單一網站的名字，否則網址會變成 `catalog-web.catalog-web1.workers.dev`，看起來像重複了。

### 登入並部署

1. 按 Ctrl+C 停止本機網站，再登入：

   ```sh
   npx wrangler login
   npx wrangler whoami
   ```

   `login` 會開啟瀏覽器，請確認帳號再按允許。`whoami` 應顯示你的 Cloudflare 帳號。

2. 確認帳號裡沒有另一個叫 `catalog-web` 的 Worker。有的話，先改 `wrangler.jsonc` 的 `name`，避免覆蓋。
3. 自己在終端機部署，不要請 AI 代為執行。AI 執行時，Wrangler 可能不詢問，直接用專案的名字當子網域：

   ```sh
   npm run deploy
   ```

   帳戶還沒有子網域時，畫面會用英文問你幾個問題，請照下表回答。已經有子網域時不會問，直接到下一步。

   | 畫面上的英文 | 意思 | 你要做的事 |
   | --- | --- | --- |
   | `Would you like to register a workers.dev subdomain now?` | 現在要註冊子網域嗎？ | 輸入 `y` |
   | `What would you like your workers.dev subdomain to be?` | 子網域要取什麼名字？ | 輸入名字，例如 `amy-shop`，再按 Enter |
   | `Creating a workers.dev subdomain for your account at … Ok to proceed?` | 要用這個網址建立，可以嗎？ | 核對名字，正確就輸入 `y` |
   | `Subdomain is unavailable, please try a different subdomain` | 名字已經有人用了 | 換一個名字，例如加上數字 |
   | `Success! It may take a few minutes for DNS records to update.` | 成功了，網址要等幾分鐘才會生效 | 不用做事 |

   名字只能用小寫英文字母、數字和連字號 `-`，開頭和結尾不能是 `-`。它會公開在網址裡，不要放電話或 Email。

4. 部署完成後，終端機會列出這些英文：

   | 畫面上的英文 | 意思 |
   | --- | --- |
   | `Success! Uploaded … files` | 網頁檔案上傳完成 |
   | `Uploaded catalog-web` | Worker 上傳完成 |
   | `Deployed catalog-web triggers` | 網址已經設定好，下一行就是你的網址 |
   | `Current Version ID` | 這次部署的版本編號，不用記 |

5. 用手機開啟列出的 `https://catalog-web.你的子網域.workers.dev`。

✅ **檢查**　手機看得到 6 張商品卡片，搜尋「電腦周邊」剩 2 張。

> 第一次部署後，可能會看到「這個網站無法提供安全連線」或 `ERR_SSL_VERSION_OR_CIPHER_MISMATCH`。這是 Cloudflare 還在準備安全憑證，等幾分鐘再重新整理，不用重新部署。

<details>
<summary>子網域取錯了，想換一個名字</summary>

刪除 Worker 不會改變子網域，要到 Cloudflare 後台修改：

1. 登入 Cloudflare 後台，開啟「Workers 和 Pages」（Workers & Pages）。
2. 在右側的「帳戶詳細資料」找到「子網域」，按旁邊的鉛筆圖示。視窗較窄時，這一欄可能會移到其他位置，可以先把視窗放大。
3. 輸入新的名字並儲存。
4. 等幾分鐘，再用新的網址開啟網站。

帳戶裡所有 Worker 的網址都會一起改變，舊網址不能再使用。已經把網址交給客戶或填到 LINE 後台時，也要一起更新，所以最好現在就決定好。

</details>

<a id="area-6"></a>

## 動手做｜改標題，再部署一次

1. 用手機開啟網站，記下目前的標題。
2. 把 `public/index.html` 的標題「商品型錄」改成「春季商品型錄」，存檔。
3. 重新整理手機。標題沒有改變，因為新檔案還在你的電腦。
4. 執行 `npm run deploy`，再重新整理手機。
5. 核對結果：標題變成「春季商品型錄」。

**換你試試**　在網址後面加上 `/wrangler.jsonc`，看得到設定檔嗎？

答案：看不到。設定檔在 `web`，不在 `public`，所以沒有公開。

<a id="area-hello"></a>

## 動手做｜部署 hello，看懂名稱

`catalog-web` 和 `hello-worker` 是兩張不同的工作單。先猜：部署 `hello` 後，型錄網站會被換掉嗎？

1. 在 `catalog/web` 執行：

   ```sh
   cd hello
   npx wrangler deploy
   ```

2. 開啟終端機列出的 `https://hello-worker.你的子網域.workers.dev`，應顯示你好。剛部署時打不開，等幾分鐘再試。
3. 再開啟型錄的網址，6 張卡片都還在。

✅ **檢查**　兩個網址只有第一段不同，因為第一段來自各自的 `name`。`name` 不同就是兩個網站，`name` 相同才會更新原本的網站。

4. 練習完刪除 `hello-worker`。確認終端機還在 `hello`，再執行：

   ```sh
   npx wrangler delete
   ```

   詢問時核對名稱是 `hello-worker`，才輸入 `y`。看到 `catalog-web` 就輸入 `n`，表示位置不對。

5. 執行 `cd ..` 回到 `catalog/web`，再刪除電腦裡的 `hello` 資料夾。

**換你試試**　用自己的話，向同事說明 `wrangler.jsonc` 是做什麼的。

答案：它是 Wrangler 的工作單，寫著網站的名稱，以及網頁和程式放在哪裡。Wrangler 照著它找檔案，再部署到 Cloudflare。

<a id="area-7"></a>

## 動手做｜刪除 Worker，再建立一次

網站放錯帳戶、名字取錯，或練習結束不想留在網路上時，就需要刪除 Worker。現在只有網頁，檔案都在你的電腦，刪掉也能馬上重建，很適合練習。

> 只在這一章練習。〈用 Worker 連接試算表〉起會把商品網址、密碼等機密存進線上的 Worker，之後再刪除，機密要全部重新設定。

1. 在 `catalog/web` 確認目前登入的帳戶：

   ```sh
   npx wrangler whoami
   ```

2. 刪除 Worker：

   ```sh
   npx wrangler delete
   ```

3. 畫面會問 `Are you sure you want to delete catalog-web? This action cannot be undone.`，意思是「確定要刪除 `catalog-web` 嗎？刪除後無法復原」。核對名稱是 `catalog-web`，再輸入 `y`。名稱不同時輸入 `n`。
4. 看到 `Successfully deleted catalog-web`，表示已經刪除。到 Cloudflare 後台的「Workers 和 Pages」重新整理，清單裡沒有 `catalog-web` 了。
5. 打開電腦裡的 `catalog/web/public`，網頁檔案都還在。刪除的只有 Cloudflare 上的那一份。
6. 重新建立。不用在後台按「建立應用程式」，部署時會自動建立：

   ```sh
   npm run deploy
   ```

✅ **檢查**

- [ ] 後台的清單又出現 `catalog-web`
- [ ] 網址和刪除前相同，這次也沒有問子網域的名字，因為子網域屬於帳戶，不會跟著 Worker 刪除
- [ ] 手機看得到 6 張商品卡片。剛建立時打不開，等幾分鐘再試

下一章會繼續使用這個網站，請確認已經重新部署。

---

[⬅️ 上一章](./做出靜態型錄.md) ｜ [下一章 ➔](./用clasp建立商品API.md)
