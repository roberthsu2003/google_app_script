[課程總覽](../../../README.md) › [建立型錄網站](./README.md) › 用 Worker 連接試算表

# 用 Worker 連接試算表

**本章導覽** ｜ [Worker 負責什麼](#area-1) ｜ [加入 Worker 與網頁](#area-2) ｜ [設定商品網址](#area-3) ｜ [看懂資料怎麼走](#area-4) ｜ [動手做｜改價格，看網頁更新](#area-5) ｜ [動手做｜弄壞設定，再修好](#area-break) ｜ [部署到 Cloudflare](#area-6)

**工作資料夾**　`catalog/web`　開始前，先確認 `gas-course/AGENTS.md` 寫的是這個資料夾。

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit07-04.zip)　`src/index.js` 和 `public/index.html` 的完成檔，只用來對照。這兩個檔案由你請 AI 寫。

網頁和商品 API 都做好了，這一章把兩邊接起來，先在電腦測試，最後部署到 Cloudflare。中間由 **Worker** 負責傳遞，它是在 Cloudflare 上執行的程式。

這一章完成後，`catalog` 會長成下圖的樣子。現在不用自己建立這些檔案，照著每一節做就會完成有底色的部分。

![〈用 Worker 連接試算表〉完成後的資料夾：catalog/web 新增 src/index.js 和 .dev.vars，修改 index.html 和 wrangler.jsonc，舊網頁備份在 catalog](../../共用資源/diagrams/catalog-worker-folders.svg)

<a id="area-1"></a>

## Worker 負責什麼

網頁可以直接讀取 Apps Script，但後面兩章需要一個能保管密碼、寫入 D1 的地方。網頁的程式任何人都看得到，不能做這些事，所以交給 Worker。

| 網址 | 由誰處理 | 結果 |
| --- | --- | --- |
| `/` | `public/index.html` | 顯示網頁 |
| `/api/products` | `src/index.js` | 向 Apps Script 要商品 |

<a id="area-2"></a>

## 加入 Worker 與網頁

1. 先把 `web/public/index.html` 複製一份到 `catalog` 備份，命名為 `index-static.html`。
2. 請人工智慧（AI）寫 Worker。瀏覽器只會問 `/api/products`，由 Worker 去找 Apps Script，所以 Apps Script 的網址不會出現在網頁裡。貼上下列提示詞（Prompt）：

   📘 **要學的觀念**

   - **中間人**　網頁只問 Worker，Worker 再去問 Apps Script
   - **設定不寫在程式裡**　網址放在 `env.GAS_URL`，看網頁的人看不到
   - **狀態碼**　404 是沒有這個網址，502 是後面的服務沒有回答

   🎯 **目的**　在網頁和試算表之間加上中間人。網頁只向它要商品，看不到 Apps Script 的網址。

   ```text
   我的型錄網站放在 catalog/web，
   商品放在 Google 試算表，由 Apps Script 提供。
   我不想讓客人看到 Apps Script 的網址，
   所以請幫我寫一個 Worker，由它去拿商品給網頁。

   - 網頁打開 /api/products，就能拿到最新的商品
   - 成功時回答 { "ok": true, "data": [ 商品 ] }
   - 失敗時回答 { "ok": false, "error": "原因" }
     - 沒有這個網址：404，「找不到路徑」
     - 讀不到商品：502，
       「請檢查 GAS_URL 與 Apps Script 部署」。
       詳細的原因只留在記錄裡，不要給客人看

   Apps Script 會怎麼回答，
   請先看 catalog/gas/gs/01-catalog-api.gs。
   它的網址我會自己設定，名稱是 GAS_URL，
   不要寫在程式裡，也不要問我網址。

   檔名和名稱請照教材取，後面的章節會再用到：
   - 檔案：catalog/web/src/index.js
   - getProducts：讀取商品
   只新增這個檔案，不要安裝套件，也不要部署。
   請加上繁體中文註解。
   ```

   🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

   🎯 **目的**　看懂網頁的一次請求，怎麼經過 Worker 拿到試算表的商品。

   ```text
   程式寫好了，我想看懂它。
   請在 catalog/web/src/index.js 加上教學用的註解，
   告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
   - 怎麼看出網頁要的是商品
   - 怎麼拿到 Apps Script 的網址
   - 怎麼確認 Apps Script 有成功回答
   - 404 和 502 各在什麼時候出現

   請用打開 /api/products 從頭到尾說明一次。
   只加註解，程式的做法不要改。
   ```

   打開 `src/index.js` 核對：

   - [ ] 搜尋 `env.GAS_URL`，找得到
   - [ ] 搜尋 `script.google.com`，找不到
   - [ ] 找得到 404 和 502 兩個狀態碼

3. 告訴 Wrangler 有 Worker 了。

   **先懂原理**　程式寫好了，但工作單 `wrangler.jsonc` 還沒提到它，Wrangler 不會自己發現。這次要加兩項：

   | 設定 | 告訴 Wrangler 什麼 | 為什麼需要 |
   | --- | --- | --- |
   | `main` | Worker 程式在 `src/index.js` | 和〈用 Wrangler 部署網頁〉的 `hello` 相同，沒寫就沒有程式可以執行 |
   | `run_worker_first` | `/api/` 開頭的網址直接交給 Worker | 現在有網頁也有程式，要說清楚誰先處理。其他網址照舊先找 `public` 裡的檔案 |

   把下列提示詞貼到 AI 工具：

   🎯 **目的**　告訴 Wrangler 程式放在哪裡，以及哪些網址要交給程式處理，而不是當成一般網頁。

   ```text
   catalog/web/src 裡有剛寫好的 Worker 程式 index.js，
   請幫我更新 wrangler.jsonc，讓 Wrangler 知道它：
   - Worker 程式在 src/index.js
   - 網址是 /api/ 開頭的，都先交給 Worker 處理
   - 其他網址照舊，直接顯示 public 裡的網頁

   原本的設定和註解都要留著，網站的名字也不要改。
   新加的每一項都要用繁體中文註解，
   說明它的用途，以及為什麼要這樣設定。
   還沒有資料庫，先不要加其他設定。

   只改這個檔案，不要部署。
   完成後把完整內容列出來給我核對。
   ```

   打開 `wrangler.jsonc` 和下面比對。註解的文字和順序可以不同，〈用 Wrangler 部署網頁〉改過 `name` 的人保留自己的名稱：

   ```jsonc
   {
     // 讓編輯器提示有哪些設定可以用，打錯字也會提醒
     "$schema": "./node_modules/wrangler/config-schema.json",
     // 網站的名字，會出現在網址裡；改名會部署成另一個網站
     "name": "catalog-web",
     // Cloudflare 依這個日期的規則執行，避免日後更新影響網站
     "compatibility_date": "2026-10-01",
     // Worker 程式的位置，寫錯就找不到程式（本章新增）
     "main": "src/index.js",
     "assets": {
       // 只公開這個資料夾，其他檔案別人看不到
       "directory": "./public",
       // /api/ 開頭先交給 Worker，才不會被當成網頁去找檔案（本章新增）
       "run_worker_first": ["/api/*"]
     }
   }
   ```

   - [ ] `main` 在最外層，不在 `assets` 裡面
   - [ ] `run_worker_first` 在 `assets` 裡面，和 `directory` 同一層
   - [ ] 〈用 Wrangler 部署網頁〉的四項設定都還在

   最後在 `catalog/web` 執行 `npx wrangler deploy --dry-run` 試跑，不會真的部署。看到 `--dry-run: exiting now.` 就是設定正確。黃色的 `WARNING` 可以略過。

4. 請 AI 把寫在網頁裡的商品，換成向 Worker 讀取。

📘 **要學的觀念**

- **向 Worker 要資料**　`fetch` 送出請求，等收到商品再畫出卡片
- **三種狀態**　讀取中、成功、失敗，都要讓客人看得懂

🎯 **目的**　讓網頁改讀試算表的最新商品。同事改了價格，客戶重新整理就看得到，不用再改程式。

**練習提示詞**　把這段提示詞貼到 AI 工具，告訴它現在的狀況、想要的結果，以及不想被改到的地方。

```text
我的型錄網頁 catalog/web/public/index.html，
商品現在是直接寫在程式裡的。
我想改成打開網頁時，自動去讀最新的商品。

請幫我這樣改：
- 拿掉寫在 products 裡的商品
- 網頁一打開，就向 /api/products 要商品。
  它會怎麼回答，請看 catalog/web/src/index.js
- 等資料的時候，顯示「讀取中…」
- 讀不到的時候，顯示「讀取失敗：」和原因，
  不要讓畫面一片空白

我很喜歡現在的外觀，搜尋和篩選也都好用，
請不要改到它們。
只改這個檔案就好，不要把 Apps Script 的網址寫進來，
也不要部署。請加上繁體中文註解。
改完後，用簡單的話告訴我改了哪些地方。
```

**自己核對**　打開 `public/index.html`，用搜尋功能逐項檢查：

> **為什麼這樣寫 Prompt**　明確說出「從寫死改為自動讀取」，並由 Worker 轉送請求，網頁才不會把你的 Apps Script 網址直接暴露在瀏覽器原始碼裡。

- [ ] 搜尋「人體工學椅」，找不到，因為商品不再寫在網頁裡
- [ ] 搜尋 `/api/products`，找得到
- [ ] 搜尋 `script.google.com`，找不到
- [ ] 搜尋「讀取失敗」，找得到

🔍 **請 AI 解說程式**　想懂原理時，把這段貼到同一個對話，再打開程式閱讀。只想先完成的人可以跳過。

🎯 **目的**　看懂網頁打開之後，商品是什麼時候、從哪裡來的。

```text
程式寫好了，我想看懂它。
請在 catalog/web/public/index.html 這次修改的地方 加上教學用的註解，
告訴我下面這些是在哪裡做到的、為什麼要這樣寫：
- 哪一行向 /api/products 要商品
- 等待的時候，畫面怎麼顯示
- 讀不到商品時，會執行哪一段
- 收到商品後，怎麼接上原本的卡片和搜尋

請用「無線滑鼠」當例子。
只加註解，程式的做法不要改。
```

商品要等下一節設定好網址才會出現，現在還看不到是正常的。做不出來時，用本章檔案的 `public/index.html` 取代。

<a id="area-3"></a>

## 設定商品網址

Worker 需要知道 Apps Script 的網址，才能去拿商品。

**先懂原理**　為什麼不把網址直接寫在程式裡？

- 程式常會分享給同事或上傳到 GitHub，寫在裡面的內容也會一起公開。
- 電腦和線上可以使用不同的設定，不用改程式。

所以程式只寫一個名稱 `env.GAS_URL`，像表單上的空格。執行時，Wrangler 才把真正的內容填進去。`env` 是 **環境變數（Environment Variable）** 的縮寫，後面的名稱要和設定檔裡的完全相同。

在電腦測試時，真正的網址放在 `web` 的 `.dev.vars`，只在你的電腦使用。檔案請 AI 建立，網址由你自己填入，因為下一次修改這個檔案時會加入密碼，要養成不讓 AI 讀取它的習慣。

1. 請 AI 建立設定檔。把下列提示詞貼到 AI 工具：

   🎯 **目的**　把商品網址放在只留在這台電腦的設定檔，不寫進程式，避免跟著網站公開。

   ```text
   我想在自己的電腦測試網站，
   Worker 需要知道 Apps Script 的網址。
   請幫我在 catalog/web 準備一個設定檔 .dev.vars，
   裡面只放一項 GAS_URL，等號後面先空著，
   網址我會自己填。

   請在上面用繁體中文註解，
   說明它的用途，以及為什麼要放在這個檔案。

   已經有 .dev.vars 的話，請停下來告訴我，
   不要打開，也不要蓋掉。
   這個檔案不可以上傳到 GitHub，
   請檢查 catalog/web/.gitignore 有沒有擋下它，
   沒有就幫我加上，其他內容不要動。

   建立後不要再讀取 .dev.vars，
   不要跟我要網址，也不要部署。
   最後告訴我檔案放在哪裡。
   ```

2. 在 AI 工具的檔案清單打開 `catalog/web/.dev.vars`，在 `GAS_URL=` 後面貼上〈用 clasp 建立商品 API〉記下的 `/exec` 網址，然後存檔。完成後像這樣：

   ```dotenv
   # Worker 用它向 Apps Script 讀取商品。
   # 放在這裡，不寫在程式裡，才不會跟著程式公開
   GAS_URL=https://script.google.com/macros/s/你的部署編號/exec
   ```

   > 檔案清單看不到 `.dev.vars` 時，在 `catalog/web` 用終端機打開它。Mac 執行 `open -e .dev.vars`，Windows 執行 `notepad .dev.vars`。

**自己核對**　看著檔案逐項檢查：

- [ ] `.dev.vars` 在 `catalog/web` 裡，和 `wrangler.jsonc` 放在一起，不在 `public` 裡
- [ ] 檔名是 `.dev.vars`，後面沒有 `.txt`
- [ ] 網址以 `https://script.google.com/` 開頭，以 `/exec` 結尾，沒有 `?action=list`
- [ ] 等號前後沒有空格，網址沒有加引號
- [ ] `.gitignore` 裡有 `.dev.vars*`

**啟動網站驗證**

1. 在 `catalog/web` 執行 `npm run dev`。原本已經在執行時，先按 Ctrl+C 停止。
2. 在終端機找到這兩行，表示 Worker 讀到設定檔了。網址會顯示成 `(hidden)`，這是正常的：

   ```text
   Using secrets defined in .dev.vars
   env.GAS_URL ("(hidden)")      Secret        local
   ```

3. 開啟 `http://localhost:8787/api/products`，應看到 `"ok":true` 和 6 筆商品。這一步才能確認網址正確，因為網址空白或貼錯時，上一步仍會顯示 `env.GAS_URL`。
4. 開啟 `http://localhost:8787`，應看到 6 張商品卡片。

| 看到的狀況 | 處理方法 |
| --- | --- |
| 終端機沒有出現 `env.GAS_URL` | 檢查 `.dev.vars` 的檔名和位置，再重新啟動 |
| 請檢查 GAS_URL 與 Apps Script 部署 | 核對 `.dev.vars` 的網址，改完要重新啟動 |
| 找不到路徑 | 核對網址是 `/api/products` |
| `/api/products` 正常，網頁沒有卡片 | 請 AI 核對欄位名稱，或改用參考網頁 |

<a id="area-4"></a>

## 看懂資料怎麼走

打開 `src/index.js`，找到讀取商品的那一段。你的寫法可能不同，做的事會像這樣：

```javascript
async function getProducts(env) {
  const res = await fetch(env.GAS_URL + '?action=list');
  const result = await res.json();
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
```

- `env.GAS_URL` 讀取剛才的設定，程式裡看不到網址。
- `fetch` 向 Apps Script 要資料，`await` 表示等資料回來再繼續。
- Apps Script 回報失敗時，`throw` 會停止處理，由下方的 `catch` 回傳錯誤訊息。

所以資料的路線是：試算表 → Apps Script → Worker → 網頁。

<a id="area-5"></a>

## 動手做｜改價格，看網頁更新

1. 在試算表把 P004 無線滑鼠的價格從 690 改成 590。
2. 等一下，再重新整理 `http://localhost:8787`。
3. 核對結果：網頁顯示 NT$ 590。你沒有改程式，也沒有上傳任何檔案。
4. 把 P003 的庫存改成 5，重新整理，「缺貨」應變成庫存 5。
5. 測完改回 690 和 0。

<a id="area-break"></a>

## 動手做｜弄壞設定，再修好

網站正常時，看不出每項設定的作用。這一節故意弄壞，看哪裡會停下來。先蓋住「實際結果」，寫下自己的猜測。

每次只改一項，按 Ctrl+C 停止，再執行 `npm run dev`。看完就改回來，再做下一項。

| 改什麼 | 先猜 | 實際結果 |
| --- | --- | --- |
| `wrangler.jsonc` 的 `src/index.js` 改成 `src/indx.js` | 首頁打得開嗎？ | 網站沒有啟動，顯示 `The entry-point file at "src/indx.js" was not found.` |
| `.dev.vars` 的 `GAS_URL` 改成 `GAS_URLX` | 首頁打得開嗎？商品呢？ | 首頁打得開，但沒有商品，顯示「讀取失敗：請檢查 GAS_URL 與 Apps Script 部署」 |

**為什麼結果不同？**

- `main` 寫錯，Wrangler 找不到程式，還沒啟動就停了。
- `GAS_URL` 的名稱不同，網站照常啟動。Worker 執行到 `env.GAS_URL` 時是空的，才出錯。首頁由 `public` 提供，不經過 Worker，所以不受影響。

✅ **檢查**　兩項都改回來，網頁又有 6 張商品卡片。

**換你試試**　首頁打得開，但商品讀不到。要先檢查 `index.html` 還是 Worker 的設定？

答案：先檢查 Worker 的設定。畫面打得開，表示 `public` 正常，問題在 `/api/products` 這一段。

<a id="area-6"></a>

## 部署到 Cloudflare

電腦上都正常了，但用手機開啟〈用 Wrangler 部署網頁〉的網址，看到的還是舊網頁。Worker 和新網頁要部署後，別人才能使用。

部署不會上傳 `.dev.vars`，所以線上的商品網址要另外設定，存在 Cloudflare 的 **機密設定（Secrets）** 。部署會更新公開的網站，這些指令請自己執行，不要交給 AI。

1. 部署前先核對：

   - [ ] 本機網站有 6 張商品卡片
   - [ ] `public` 裡沒有 `.dev.vars` 或 `index-static.html`

2. 按 Ctrl+C 停止本機網站。在 `catalog/web` 確認登入的是自己的帳號，再部署：

   ```sh
   npx wrangler whoami
   npm run deploy
   ```

   還沒登入時，先執行 `npx wrangler login`。

3. 開啟終端機列出的 `https://catalog-web.你的子網域.workers.dev`。畫面應顯示「讀取失敗：請檢查 GAS_URL 與 Apps Script 部署」。這是正常的，因為線上還不知道商品的網址。
4. 設定線上的商品網址：

   ```sh
   npx wrangler secret put GAS_URL
   ```

   看到提示後，貼上和 `.dev.vars` 相同的 `/exec` 網址，再按 Enter。只貼網址，不要貼 `GAS_URL=`。輸入時畫面可能不顯示文字。

✅ **檢查**　終端機顯示 `Success`。設定完馬上生效，不用再部署一次。

**用手機驗證**

| 操作 | 預期結果 |
| --- | --- |
| 開啟首頁 | 6 張商品卡片，價格和試算表相同 |
| 網址加上 `/api/products` | `"ok":true` 和 6 筆商品，沒有成本 |
| 把試算表的 P004 改成 590，再重新整理 | 無線滑鼠變成 NT$ 590，測完改回 690 |

| 看到的狀況 | 處理方法 |
| --- | --- |
| 仍顯示「請檢查 GAS_URL 與 Apps Script 部署」 | 重新執行步驟 4，核對網址以 `/exec` 結尾 |
| 還是〈用 Wrangler 部署網頁〉的舊網頁 | 確認位置是 `catalog/web`，重新部署後再整理網頁 |

〈用 D1 儲存詢價單〉、〈用密碼保護詢價單〉會加入詢價單和管理密碼，先在電腦完成就好，不用部署。〈部署完整網站〉建立線上的資料庫後，再一起更新。

**換你試試**　改了試算表的價格，和改了 `index.html` 的標題，哪一個要重新部署？

答案：改標題才要。商品是打開網頁時才去試算表讀取，網頁檔案則要執行 `npm run deploy`，線上才會更新。

---

[⬅️ 上一章](./用clasp建立商品API.md) ｜ [下一章 ➔](./用D1儲存詢價單.md)
