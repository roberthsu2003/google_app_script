[課程總覽](../../../README.md) › [LINE 訂便當](./README.md) › 用 Wrangler 部署 LINE 入口

# 用 Wrangler 部署 LINE 入口

**本章導覽** ｜ [為什麼要多一個 Worker](#area-1) ｜ [建立專案並安裝 Wrangler](#area-2) ｜ [建立設定檔](#area-config) ｜ [動手做｜自己寫最小的入口](#area-mini) ｜ [在電腦測試 Worker](#area-3) ｜ [部署 Apps Script](#area-4) ｜ [部署 Worker 並設定機密](#area-5) ｜ [接上 LINE](#area-6) ｜ [動手做｜弄錯機密，再修好](#area-break) ｜ [用手機訂便當](#area-7) ｜ [動手做｜提醒還沒訂的人](#area-8)

**工作資料夾**　`lunch/worker`　本章會建立它，再把它寫進 `gas-course/AGENTS.md`。

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit08-04.zip)　`src` 和 `test` 的完成檔，只用來對照。這兩個檔案由你請 AI 寫。

模擬都正常後，就能接上真正的 LINE。機器人的網址放在網路上，任何人都能傳假訊息過來，所以先做一個入口，只讓 LINE 送來的訊息通過。

這一章完成後，`lunch` 會長成下圖的樣子。現在不用自己建立這些檔案，照著每一節做就會完成有底色的部分。

![〈用 Wrangler 部署 LINE 入口〉完成後的資料夾：新增 lunch/worker，lunch/gas 不修改，機密存在 Cloudflare 和指令碼屬性](../../共用資源/diagrams/lunch-worker-folders.svg)

<a id="area-1"></a>

## 為什麼要多一個 Worker

![Cloudflare Worker 比對 LINE 簽章，相符才轉給 Apps Script，不符就回傳 401](../../共用資源/diagrams/line-signature.svg)

LINE 送出訊息時，會附上用 Channel secret 計算的簽章。Apps Script 讀不到這個簽章，所以由 Cloudflare Worker 先核對，通過後才轉送。Worker 會再附上一組轉送憑證，讓 Apps Script 知道是它送來的。

想看原理時，可以讀 [LINE 官方簽章文件](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/)。

<a id="area-2"></a>

## 動手做｜建立專案並安裝 Wrangler

Wrangler 是 Cloudflare 提供的 **套件（Package）** ，也就是別人寫好、可以安裝來用的工具。這裡用它把 LINE 入口部署到 Cloudflare。

安裝前要先有 `package.json`，它是這個專案的工具清單。由你自己建立並安裝工具，再請 AI 補上指令的名字和註解。沒有取名字的指令才用 `npx` 執行。

1. **自己建立 Node.js 專案**　開啟終端機（Terminal）並切到 `gas-course`，一次輸入一行：

   ```sh
   cd lunch
   mkdir worker
   cd worker
   npm init -y
   npm install -D -E wrangler@4.176.0
   npm ls --depth=0
   ```

   每個新專案都是同樣的順序：建立資料夾、進入資料夾、建立工具清單、安裝 Wrangler、核對。

   ✅ 游標前面是 `worker`，清單只有 `wrangler@4.176.0`。`npm warn` 開頭的訊息可以略過。`mkdir` 說資料夾已經存在時，先看裡面有什麼，不要繼續。

   **告訴 AI 現在的工作資料夾**　打開 `gas-course/AGENTS.md`，改成下面這一行。存檔後開新對話，AI 才會讀到新的內容。

   ```md
   目前的工作資料夾：lunch/worker
   ```
2. 用 AI 工具開啟 `gas-course`，貼上下方提示詞並送出。

🎯 **目的**　替剛才建立的專案加上指令的名字、註解和不可上傳的清單。這一步還不會放到網路上。

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具整理剛才建立的專案。像跟同事說話一樣，先講想做什麼，再講需要的東西和不要做的事。

```text
我要做 LINE 機器人的入口，放在 Cloudflare 上。
我已經在 lunch/worker 建立 Node.js 專案，
也裝好 Wrangler 4.176.0 版，請不要重新安裝。
請幫我整理這個專案。

- 專案名稱改成 lunch-bot
- 整理 package.json，用不到的項目請移除，
  並設定成不會公開到網路上
- 之後我會用 npm run deploy 部署，
  用 npm test 測試程式
- 程式會分成好幾個檔案，要能互相讀取（用 import）
- 套件和存放密碼的檔案，不可以上傳到 GitHub
- package.json 的每一項都要用繁體中文註解，
  說明它的用途，以及為什麼要這樣設定。
  註解寫成 "//" 開頭的欄位，檔案才讀得到

這些情況請先停下來告訴我：
- 找不到 lunch/gas 資料夾
- lunch/worker 裡已經有程式檔，不要蓋掉

這次只要整理專案，不要登入 Cloudflare 或部署。
程式和 Wrangler 的設定檔，後面再請你寫。

完成後請把 package.json 和 .gitignore 的內容
完整列出來給我核對。
```

**核對設定**　打開 `lunch/worker/package.json`，和下面逐項比對。`"//"` 開頭的是註解，npm 不會執行，文字可以和下面不同，但每一項都要說明原因。

```json
{
  "//name": "專案的名稱，才知道這份清單屬於哪個專案",
  "name": "lunch-bot",
  "//private": "設成 true，避免不小心公開到網路上",
  "private": true,
  "//type": "設成 module，程式才能用 import 讀取其他檔案",
  "type": "module",
  "//scripts": [
    "替很長的指令取簡短的名字，用 npm run 加名字執行",
    "deploy：把 LINE 入口部署到 Cloudflare",
    "test：檢查入口會不會擋下假訊息，改完程式就執行"
  ],
  "scripts": {
    "deploy": "wrangler deploy",
    "test": "node --test"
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
| `gas-course` 最外層沒有多出 `package.json` | 「工具只能裝在 lunch/worker 裡，請移除最外層剛才多裝的檔案。」 |

> AI 建議執行 `npm audit fix` 時不要同意，它會改掉課程使用的版本。Windows 的 PowerShell 擋下指令時，請 AI 改用 cmd 執行。

**自己核對**　`lunch/worker` 裡還要有 `package-lock.json` 和 `node_modules`，表示套件裝好了。

> **為什麼這樣寫 Prompt**　動手前先要求檢查 `lunch/gas` 存在，確認 `lunch/gas`（clasp）和 `lunch/worker`（Wrangler）放在同一個專案底下、各管各的工具不混淆。

再檢查套件。回到終端機，在 `lunch/worker` 執行：

```sh
npm ls --depth=0
npx wrangler --version
```

✅ **檢查**　`npm ls` 只列出 `wrangler@4.176.0`，下一個指令顯示 `4.176.0`。

| 看到的狀況 | 處理方法 |
| --- | --- |
| `UNMET DEPENDENCY` 或 `(empty)` | 還沒裝好。確認位置是 `lunch/worker`，再執行 `npm install` |
| 列出 `@google/clasp` | 位置在 `gas-course`，執行 `cd lunch/worker` |
| `EJSONPARSE` | `package.json` 的格式有錯，請 AI 核對逗號和引號 |
| `npm warn` | 可以略過，版本號正確就好 |

<a id="area-config"></a>

## 建立 Wrangler 的設定檔

**先懂原理**　Wrangler 不會猜你想做什麼，它只看 `wrangler.jsonc`。這個檔案像一張**工作單**，Wrangler 照著它找檔案，再執行或部署。這個入口只需要三項：

| 設定 | 告訴 Wrangler 什麼 | 寫錯會怎樣 |
| --- | --- | --- |
| `name` | 入口的名稱，也是網址的第一段 | 部署成另一個 Worker，LINE 填的網址就不對了 |
| `main` | 程式在 `src/index.js` | 找不到程式，無法執行 |
| `compatibility_date` | 依哪一天的規則執行 | 日期太新或太舊，結果可能和教材不同 |

機器人沒有網頁，所以不用指定網頁資料夾。密碼也不寫在這裡，因為這個檔案常會和程式一起分享。

`wrangler.jsonc` 可以直接用 `//` 寫註解。原理懂了，接著請 AI 幫你寫。

🎯 **目的**　告訴 Wrangler 這個專案叫什麼、程式放在哪裡。有了設定檔，它才知道要部署什麼。

**練習提示詞**　像跟同事說話一樣，把需要的設定告訴 AI。

```text
lunch/worker 已經裝好 Wrangler 了，
請幫我寫它的設定檔 wrangler.jsonc。

這個專案是 LINE 機器人的入口，只有程式，
沒有網頁，也沒有資料庫：
- 名字叫 lunch-bot
- 程式放在 src/index.js，我等一下會自己寫
- Cloudflare 的規則日期用 2026-10-01
- 用編輯器打開時，要能提示有哪些設定可以用

每一項上面都要用繁體中文註解，
說明它的用途，以及為什麼要這樣設定。
先不要加其他設定，也不要把密碼或金鑰寫進去。

完成後把完整內容列出來給我核對，不要部署。
```

**自己核對**　打開 `lunch/worker/wrangler.jsonc`，和下面比對。註解的文字和設定的順序可以不同，設定的名稱和值要相同。

```jsonc
{
  // 讓編輯器提示有哪些設定可以用，打錯字也會提醒
  "$schema": "./node_modules/wrangler/config-schema.json",
  // 入口的名字，會出現在網址裡；改名後 LINE 填的網址也要改
  "name": "lunch-bot",
  // Cloudflare 依這個日期的規則執行，避免日後更新影響結果
  "compatibility_date": "2026-10-01",
  // Worker 程式的位置，寫錯就找不到程式
  "main": "src/index.js"
}
```

- [ ] 檔案在 `lunch/worker`，和 `package.json` 放在一起
- [ ] `name` 是 `lunch-bot`，`main` 是 `src/index.js`
- [ ] 沒有 `assets` 和 `d1_databases`，也沒有任何密碼

不一樣時，把上面的內容貼給 AI，請它修正。也可以直接貼進檔案，再存檔。

<a id="area-mini"></a>

## 動手做｜自己寫最小的入口

請 AI 寫正式的程式之前，先**不用 AI**，自己輸入一個最小的 Worker，看懂工作單和程式怎麼配合。

1. 在 `lunch/worker` 建立 `src` 資料夾，裡面新增 `index.js`，輸入：

   ```javascript
   export default {
     fetch(request) {
       return new Response('LINE 入口運作中');
     },
   };
   ```

   有人開啟網址時，Cloudflare 就執行 `fetch`，把 `return` 後面的內容送回去。

2. 在 `lunch/worker` 執行：

   ```sh
   npx wrangler dev
   ```

3. 看到 `Ready on` 後，用瀏覽器開啟旁邊的網址，應顯示「LINE 入口運作中」。這只在你的電腦執行，別人打不開。

**先猜，再試**　先寫下答案，再動手做：

| 做什麼 | 先猜會怎樣 | 實際結果 |
| --- | --- | --- |
| 在網址後面加上 `/api/line` | 會出錯嗎？ | 一樣顯示「LINE 入口運作中」。程式沒有檢查，誰來都放行 |
| 把 `wrangler.jsonc` 的 `src/index.js` 改成 `src/indx.js`，按 Ctrl+C 停止，再執行一次 | 哪裡會出錯？ | 沒有啟動，顯示 `The entry-point file at "src/indx.js" was not found.`，意思是找不到程式檔案 |

✅ **檢查**　改回 `src/index.js` 後恢復正常，再按 Ctrl+C 停止。

第一項就是現在的問題：假訊息也會通過。下一節請 AI 加上檢查。

<a id="area-3"></a>

## 在電腦測試 Worker

📘 **要學的觀念**

- **簽章**　LINE 用只有你們知道的密碼替內容蓋章，內容改一個字就對不上
- **先檢查再轉送**　檢查沒通過就停下來，不會交給 Apps Script
- **狀態碼**　401 是來源不對，502 是後面的服務沒有回答，503 是設定還沒完成

1. 請 AI 寫出入口的程式。它像公司的警衛，只放行 LINE 送來的訊息。貼上下列提示詞：

   🎯 **目的**　寫出真正的入口程式。它會核對訊息是否來自 LINE，只把通過檢查的內容轉給 Apps Script。

   ```text
   我要寫 LINE 機器人的入口，放在 Cloudflare Worker。
   它要確認訊息真的來自 LINE，才轉給 Apps Script。
   確認的方法請先看 LINE 官方文件：
   https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/

   lunch/worker/src/index.js 現在只有我練習的幾行，
   請整個換成正式的程式：
   - 打開首頁，顯示「LINE 入口運作中」
   - LINE 會用 POST 把訊息送到 /api/line。
     用瀏覽器直接打開這個網址，回答 405
   - 其他網址都回答 404

   收到 LINE 的訊息時：
   1. 先檢查簽章。沒有簽章，或內容被改過一個字，
      都回答 401，不可以轉送
   2. 簽章正確，但內容不是 LINE 的格式，回答 400
   3. 都正確才轉給 Apps Script，
      原本的 destination 和 events 照樣送過去，
      再加上 relayToken，讓它知道是我的入口送的
   4. Apps Script 回答 OK，才算成功，回答 200。
      它回答別的內容，或連不上時，回答 502

   這三個設定我會自己填，名稱請照著用：
   - GAS_URL：Apps Script 的網址
   - LINE_CHANNEL_SECRET：檢查簽章用
   - LINE_RELAY_TOKEN：轉送時附上的憑證
   少了任何一個，回答 503。
   GAS_URL 不是 Apps Script 的 /exec 網址時，
   回答 502，不可以把訊息送到別的地方。

   這些值不要寫在程式裡，也不要印出來。
   不要安裝套件，也不要部署。
   請加上繁體中文註解。
   ```

   🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

   🎯 **目的**　看懂一則 LINE 訊息進來之後，經過哪些檢查才會轉給 Apps Script。

   ```text
   程式寫好了，我想看懂它。
   請在 lunch/worker/src/index.js 加上教學用的註解，
   告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
   - 怎麼算出簽章，怎麼和 LINE 給的比對
   - 為什麼要先檢查簽章，才讀內容
   - 轉送時多加了什麼，用途是什麼
   - 401、502 和 503 各在哪裡回答

   請用內容正確和被改過一個字的兩則訊息說明。
   不要讀取或印出密碼。
   只加註解，程式的做法不要改。
   ```

   打開 `src/index.js`，確認核對簽章的程式在 `JSON.parse` 和 `fetch` **之前**。

   再請 AI 寫測試，用假的訊息試試看警衛有沒有認真檢查：

   📘 **要學的觀念**

   - **用假的密碼測試**　自己蓋章、自己檢查，不用真的連到 LINE
   - **測試不該成功的情況**　偽造的訊息要被擋下，這比成功更重要

   🎯 **目的**　用假訊息測試入口會不會擋下偽造的請求。以後改程式時，再執行一次就知道有沒有改壞。

   ```text
   我想用程式檢查 LINE 入口會不會擋下假訊息。

   請先看 lunch/worker/src/index.js，
   再新增 lunch/worker/test/worker.test.js，
   讓我執行 npm test 就能測試。
   密碼用假的，也不可以真的連到 LINE 或 Google。

   請寫剛好三個測試：
   1. 只有簽章正確的事件會轉送，依序送三次：
      - 沒有簽章：401，沒有轉送
      - 有簽章，但內容被更動：401，沒有轉送
      - 簽章和內容相符：200，轉送 1 次，
        內容有正確的 relayToken
   2. 這三種情況不可以回報成功：
      - Apps Script 回傳 ignored：502
      - 沒有設定機密：503
      - GAS_URL 是別的網站：502
   3. 首頁是 200，用瀏覽器打開 /api/line 是 405，
      其他網址是 404

   沒有通過時，先告訴我是哪一條規則，
   不要直接改測試的答案。
   只新增這個檔案，不要安裝套件，也不要部署。
   請加上繁體中文註解。
   ```

   🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

   🎯 **目的**　看懂測試怎麼做出一則假訊息，以及怎麼確認它真的被擋下。

   ```text
   程式寫好了，我想看懂它。
   請在 lunch/worker/test/worker.test.js 加上教學用的註解，
   告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
   - 假的簽章是怎麼做出來的
   - 怎麼知道訊息有沒有被轉送
   - 哪一行核對狀態碼

   請用「有簽章，但內容被更動」這個測試當例子。
   只加註解，程式的做法不要改。
   ```

2. 在 `lunch/worker` 執行：

   ```sh
   npm test
   ```

   應顯示 `pass 3` 和 `fail 0`。測試使用假機密和模擬回應，不會連到 LINE。這個檔案負責安全，所以再解壓縮 `unit08-04.zip`，用裡面的 `test/worker.test.js` 取代後測一次，也應該全部通過。

3. 請 Wrangler 檢查設定檔。`--dry-run` 是試跑，不會真的部署：

   ```sh
   npx wrangler deploy --dry-run
   ```

   最後一行應是 `--dry-run: exiting now.`。出現黃色的 `WARNING`，建議改用 `cf` 或更新版本時，可以略過。找不到 `src/index.js` 時，確認資料夾的位置。

4. 執行 `npx wrangler dev`，再開啟一次 `/api/line`。先猜：結果和剛才一樣嗎？

   答案：不一樣，不再顯示「LINE 入口運作中」。瀏覽器用 `GET` 開啟網址，正式的程式只接受 LINE 使用的 `POST`，所以回傳 405。看完按 Ctrl+C 停止。

**先預測三種請求的結果**

🎯 **目的**　看懂測試在檢查什麼。知道「通過」代表哪些事沒問題，才不會只看到綠燈就放心。

**練習提示詞**　這段提示詞請 AI 工具說明測試內容。只看回答，不改檔。

```text
我想知道 Worker 怎麼擋下假的 LINE 訊息。
請看 lunch/worker 裡的 test/worker.test.js
和 src/index.js，用簡單的話告訴我：

1. 第一個測試送了三次請求，
   每次的狀態碼是多少？有沒有轉送出去？
2. Worker 是看什麼，知道訊息真的來自 LINE？

只要說明就好，不要打開存放密碼的檔案，
也不要改檔案或部署。
```

**自己核對**　對照測試中的 `assert`。

| 請求 | 狀態碼 | 有沒有轉送 |
| --- | :---: | --- |
| 沒有簽章 | 401 | 沒有 |
| 有簽章，但內容被更動 | 401 | 沒有 |
| 簽章與內容相符 | 200 | 轉送 1 次 |

<a id="area-4"></a>

## 部署 Apps Script

1. 在 Apps Script 編輯器點選「部署 → 新增部署作業」，類型選「網頁應用程式」。
2. 「執行身分」選「我」，「誰可以存取」選「所有人」，再按「部署」。
3. 複製結尾是 `/exec` 的網址，用瀏覽器的無痕視窗開啟。

✅ **檢查**　畫面顯示「訂便當機器人運作中」。

> 之後改過程式，要到「部署 → 管理部署作業 → 編輯 → 版本：**新版本** → 部署」，網址不會改變。

<a id="area-5"></a>

## 部署 Worker 並設定機密

**先懂原理**　程式裡只寫 `env.LINE_CHANNEL_SECRET` 這樣的名稱，像表單上的空格。真正的值用 `wrangler secret put` 存在 Cloudflare，執行時才填進去。名稱要完全相同，程式才找得到。

這裡有兩道檢查，各用一個機密：

| 檢查 | 誰在檢查 | 使用的機密 |
| --- | --- | --- |
| 訊息真的來自 LINE 嗎？ | Worker | `LINE_CHANNEL_SECRET` |
| 訊息真的由 Worker 轉送嗎？ | Apps Script | `LINE_RELAY_TOKEN`，兩邊要相同 |

1. 依[LINE 測試帳號設定](./docs/line-setup.md)完成步驟 ①～⑤，再回到這裡。完成後你會有 Channel secret，選單的 LINE Token 也已設定好。
2. 產生一組轉送憑證並複製：

   ```sh
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

3. 到 Apps Script「⚙️ 專案設定 → 指令碼屬性」，新增 `LINE_RELAY_TOKEN`，貼上剛才的值。
4. 在 `lunch/worker` 確認登入帳號並部署：

   ```sh
   npx wrangler whoami
   npm run deploy
   ```

   還沒登入時，先執行 `npx wrangler login`。帳號裡已經有 `lunch-bot` 時，先改 `wrangler.jsonc` 的 `name`，避免覆蓋。

5. 用瀏覽器開啟終端機列出的 `https://lunch-bot.你的子網域.workers.dev`，應顯示「LINE 入口運作中」。
6. 逐一設定三個機密，看到提示後貼上值，再按 Enter：

   ```sh
   npx wrangler secret put GAS_URL
   npx wrangler secret put LINE_CHANNEL_SECRET
   npx wrangler secret put LINE_RELAY_TOKEN
   ```

| 名稱 | 填入的值 | 放在哪裡 |
| --- | --- | --- |
| `GAS_URL` | 上一節的 `/exec` 網址 | Worker |
| `LINE_CHANNEL_SECRET` | LINE 後台的 Channel secret | Worker |
| `LINE_RELAY_TOKEN` | 步驟 2 產生的值 | Worker 和指令碼屬性，兩邊相同 |
| `LINE_TOKEN` | LINE 後台的 Channel access token | 指令碼屬性，從選單設定 |

> 這些值都等同密碼，不要貼進程式碼、截圖或 AI 對話。

<a id="area-6"></a>

## 接上 LINE

1. 在 [LINE Developers Console](https://developers.line.biz/console/) 開啟你的 Channel，切到「Messaging API」分頁。
2. 在「Webhook URL」填入 Worker 的網址加上 `/api/line`，例如 `https://lunch-bot.你的子網域.workers.dev/api/line`。
3. 按「Verify」，應顯示成功。
4. 開啟「Use webhook」。
5. 回到試算表，選「③ 檢查設定」，每一項都應是 ✅。

| Verify 的結果 | 檢查項目 |
| --- | --- |
| 401 | `LINE_CHANNEL_SECRET` 是否貼錯，有沒有多餘的空格 |
| 404 | 網址結尾是否為 `/api/line` |
| 502 | 兩邊的 `LINE_RELAY_TOKEN` 是否相同，`GAS_URL` 是否為 `/exec` 網址，「誰可以存取」是否為「所有人」 |
| 503 | Worker 少了其中一個機密 |

<a id="area-break"></a>

## 動手做｜弄錯機密，再修好

一切正常時，看不出兩個機密的差別。趁還沒有同事使用，故意弄錯，看哪一道檢查會擋下來。先蓋住「實際結果」，寫下自己的猜測。

每次只改一個。在 `lunch/worker` 執行指令，輸入 `wrong` 再按 Enter，等幾秒後到 LINE 後台按「Verify」：

| 執行的指令 | 先猜哪裡擋下 | 實際結果 |
| --- | --- | --- |
| `npx wrangler secret put LINE_CHANNEL_SECRET` | Worker 還是 Apps Script？ | 401，Worker 算出的簽章不符，沒有轉送 |
| `npx wrangler secret put LINE_RELAY_TOKEN` | Worker 還是 Apps Script？ | 502，Worker 放行並轉送，Apps Script 核對憑證時不接受 |

看完第一項，先用同一個指令填回正確的值，Verify 成功後再做第二項。兩項都不用重新部署，機密設定完就會生效。

✅ **檢查**　兩個機密都填回正確的值，Verify 顯示成功。

**換你試試**　Verify 出現 401，重新部署 Apps Script 有用嗎？

答案：沒有用。401 表示停在 Worker，訊息還沒送到 Apps Script。要檢查的是 `LINE_CHANNEL_SECRET`。

<a id="area-7"></a>

## 用手機訂便當

1. 用手機掃描「Messaging API」分頁的 QR code，加機器人為好友。應收到歡迎訊息。
2. 依序傳送下列文字：

   | 傳送 | 應該收到 |
   | --- | --- |
   | 菜單 | 5 張便當卡片，可以左右滑動 |
   | 訂 A 2 | 雞腿便當 × 2，共 220 元 |
   | 訂 E 1 | 今天沒有供應滷肉飯 |
   | 訂閱 | 早上還沒訂便當時會提醒你 |

3. 在卡片上按「訂 1 份」，應回覆「已改成」你按的那一種。
4. 打開試算表，「訂單」有你的名字，「LINE紀錄」有剛才傳的每一句話。

<a id="area-8"></a>

## 動手做｜提醒還沒訂的人

這裡會**真的推播**，每提醒一個人用掉 1 則額度。

1. 用手機傳「取消訂單」，讓自己變成還沒訂的人。
2. 選「預覽提醒名單（不推播）」，應列出你的名字。出現不認識的名稱時，先檢查「使用者」工作表。
3. 選「**提醒還沒訂的人**」，手機應收到「你今天還沒訂便當」。
4. 再選一次，應顯示「沒有需要提醒的人」。今天已經提醒過，不會重複傳送。
5. 選「查詢本月推播額度」，用量應多 1。LINE 的統計可能稍晚更新。

需要每天自動提醒時，才選「安裝『平日早上提醒』觸發器」。練習結束後，到 Apps Script 左側的「觸發條件」刪除它，並在 LINE 後台關閉「Use webhook」。

**換你試試**　想改成截止前半小時提醒，要改哪裡？

答案：改 `setupReminderTrigger` 的 `atHour(9)`，上傳後再安裝一次。這種觸發器只能指定小時，會在那一小時內執行，所以截止時間要晚於執行的那一小時。

---

[⬅️ 上一章](./回覆與推播.md) ｜ [下一章 ➔](./課堂練習.md)
