[課程總覽](../../../README.md) › [單元 07 用 clasp 與 Wrangler 建立商品型錄網站](./README.md) › 04 用Worker連接試算表

# 04 用 Worker 連接試算表

**本章導覽** ｜ [Worker 負責什麼](#area-1) ｜ [加入 Worker 與網頁](#area-2) ｜ [設定商品網址](#area-3) ｜ [看懂資料怎麼走](#area-4) ｜ [動手做｜改價格，看網頁更新](#area-5)

**本章檔案** ｜ [下載 unit07-04.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit07-04.zip)　`src/index.js` 和 `public/index.html` 的完成檔，只用來對照。這兩個檔案由你請 AI 寫。

網頁和商品 API 都做好了，這一章把兩邊接起來。中間由 **Worker** 負責傳遞，它是在 Cloudflare 上執行的程式。

這一章完成後，`catalog` 會長成下圖的樣子。現在不用自己建立這些檔案，照著每一節做就會完成有底色的部分。

![第 04 章完成後的資料夾：catalog/web 新增 src/index.js 和 .dev.vars，修改 index.html 和 wrangler.jsonc，舊網頁備份在 catalog](../../共用資源/diagrams/catalog-worker-folders.svg)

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

   ```text
   我的型錄網站放在 catalog/web，
   商品放在 Google 試算表，由 Apps Script 提供。
   我想寫一個 Worker，幫網頁去拿商品。

   請新增 catalog/web/src/index.js：
   1. 收到 GET /api/products 時，
      用 fetch 讀取 env.GAS_URL 加上 ?action=list
   2. Apps Script 會回傳：
      成功 { "ok": true, "data": [ 商品 ] }
      失敗 { "ok": false, "error": "原因" }
      失敗時就用 throw 停下來
   3. Worker 也用同樣的格式回傳 JSON：
      - 成功：狀態碼 200
      - 其他路徑：狀態碼 404，
        error 是「找不到路徑」
      - 讀不到商品：狀態碼 502，error 是
        「請檢查 GAS_URL 與 Apps Script 部署」。
        詳細原因用 console.error 記錄，
        不要顯示給客人

   把讀取商品寫成單獨的函式 getProducts(env)，
   後面的章節還會用到。
   GAS_URL 我等一下會自己設定，
   不要把網址寫在程式裡，也不要問我網址。

   只新增這個檔案，不要安裝套件，也不要部署。
   請加上繁體中文註解，讓初學者看得懂。
   ```

   打開 `src/index.js` 核對：

   - [ ] 搜尋 `env.GAS_URL`，找得到
   - [ ] 搜尋 `script.google.com`，找不到
   - [ ] 找得到 404 和 502 兩個狀態碼

3. 告訴 Wrangler 有 Worker 了。把下列提示詞貼到 AI 工具：

   ```text
   catalog/web/src 裡有剛寫好的 Worker 程式 index.js，
   請幫我更新 wrangler.jsonc，讓 Wrangler 知道它。

   我的需求是：
   - 用 main 指定 Worker 程式在 src/index.js
   - 網址是 /api/ 開頭的，都先交給 Worker 處理，
     請在 assets 裡用 run_worker_first 設定 "/api/*"
   - 其他網址照舊，直接顯示 public 裡的網頁

   原本的設定和註解都要留著，網站的名字也不要改。
   新加的兩項，請各寫一句繁體中文註解。
   還沒有資料庫，先不要加其他設定。
   只改這個檔案，不要部署。
   ```

   打開 `wrangler.jsonc` 和下面比對。註解的文字和順序可以不同，第 02 章改過 `name` 的人保留自己的名稱：

   ```jsonc
   {
     // 讓編輯器提示有哪些設定可以用
     "$schema": "./node_modules/wrangler/config-schema.json",
     // 網站的名字，會出現在網址裡
     "name": "catalog-web",
     // Cloudflare 依這個日期的規則執行
     "compatibility_date": "2026-10-01",
     // Worker 程式的位置（本章新增）
     "main": "src/index.js",
     "assets": {
       // 要公開的資料夾
       "directory": "./public",
       // /api/ 開頭的網址先交給 Worker（本章新增）
       "run_worker_first": ["/api/*"]
     }
   }
   ```

   - [ ] `main` 在最外層，不在 `assets` 裡面
   - [ ] `run_worker_first` 在 `assets` 裡面，和 `directory` 同一層
   - [ ] 第 02 章的四項設定都還在

   最後在 `catalog/web` 執行 `npx wrangler deploy --dry-run` 試跑，不會真的部署。看到 `--dry-run: exiting now.` 就是設定正確。黃色的 `WARNING` 可以略過。

4. 請 AI 把寫在網頁裡的商品，換成向 Worker 讀取。

**練習提示詞**　把這段提示詞貼到 AI 工具，告訴它現在的狀況、想要的結果，以及不想被改到的地方。

```text
我的型錄網頁 catalog/web/public/index.html，
商品現在是直接寫在程式裡的。
我想改成打開網頁時，自動去讀最新的商品。

請幫我這樣改：
- 把 products 裡寫好的商品清空，改成空陣列
- 網頁一打開，就用 fetch 向 /api/products 要商品
- 等資料的時候，顯示「讀取中…」
- 讀不到的時候，顯示「讀取失敗：」和原因，
  不要讓畫面一片空白

/api/products 會這樣回答：
- 成功：{ "ok": true, "data": [ 商品 ] }
- 失敗：{ "ok": false, "error": "原因" }
每項商品有編號、名稱、分類、價格、庫存、說明。

我很喜歡現在的外觀，搜尋和篩選也都好用，
請不要改到它們。
只改這個檔案就好，不要把 Apps Script 的網址寫進來，
也不要部署。
改完後，用簡單的話告訴我改了哪些地方。
```

**自己核對**　打開 `public/index.html`，用搜尋功能逐項檢查：

- [ ] 搜尋「人體工學椅」，找不到，因為商品不再寫在網頁裡
- [ ] 搜尋 `/api/products`，找得到
- [ ] 搜尋 `script.google.com`，找不到
- [ ] 搜尋「讀取失敗」，找得到

商品要等下一節設定好網址才會出現，現在還看不到是正常的。做不出來時，用本章檔案的 `public/index.html` 取代。

<a id="area-3"></a>

## 設定商品網址

Worker 需要知道 Apps Script 的網址。這個設定放在 `web` 的 `.dev.vars`，只在你的電腦使用。

1. 在 `catalog/web` 建立檔案。檔名以點開頭，用終端機建立最不容易出錯：

   | 系統 | 指令 |
   | --- | --- |
   | Mac | `touch .dev.vars`，再執行 `open -e .dev.vars` |
   | Windows 命令提示字元 | `type nul > .dev.vars`，再執行 `notepad .dev.vars` |

2. 貼上這一行，等號後面填入上一章的 `/exec` 網址，不加引號、空格和 `?action=list`：

   ```dotenv
   GAS_URL=
   ```

3. 存檔後執行 `npm run dev`。原本已經在執行時，先按 Ctrl+C 停止。
4. 開啟 `http://localhost:8787/api/products`，應看到 `"ok":true` 和 6 筆商品。
5. 開啟 `http://localhost:8787`，應看到 6 張商品卡片。

| 看到的狀況 | 處理方法 |
| --- | --- |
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

**換你試試**　現在用手機開啟第 02 章的網址，會看到試算表的價格嗎？

答案：不會。線上仍是第 02 章部署的靜態網頁。Worker 和新網頁還在你的電腦，第 07 章才一起部署。

---

[⬅️ 上一章](./03_用clasp建立商品API.md) ｜ [下一章 ➔](./05_用D1儲存詢價單.md)
