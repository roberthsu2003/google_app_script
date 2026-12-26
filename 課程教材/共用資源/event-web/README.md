[課程總覽](../../../README.md) › [共用資源](../README.md) › 活動網站與 D1 日報

# 用 Wrangler 建立活動網站與 D1 日報

**本頁導覽** ｜ [更新 Apps Script](#area-0) ｜ [在本機跑起來](#area-1) ｜ [讀懂 D1 日報](#area-2) ｜ [發布到 Cloudflare](#area-3) ｜ [排查問題](#area-4)

**本頁檔案** ｜ [下載 event-web-gas.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/event-web-gas.zip)　3 個 `.gs` 檔 ｜ [下載 event-web.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/event-web.zip)　活動網站

這是單元 08～10 使用的活動報名網站，和單元 07 的型錄是不同的專案。它沿用單元 05 的 `event-system`，再加上放在 `gas-course/event-web` 的網站。Wrangler 的基本用法已在單元 07 學過，這裡直接使用做好的範本。只用測試活動與假資料。

<a id="area-0"></a>

## 更新 Apps Script

1. 在終端機切到 `gas-course/event-system`，執行 `npx clasp pull`。
2. 把 `event-web-gas.zip` 的 3 個檔案放進去：取代 `03-api.gs`，新增 `01-gemini.gs` 與 `06-ai-features.gs`。
3. 執行 `npx clasp push`，重新整理編輯器，確認左側有這 3 個檔案。
4. 在「⚙️ 專案設定 → 指令碼屬性」新增 `GEMINI_API_KEY`，值和單元 06 相同。確認 `API_KEY` 與 `COURSE_SPREADSHEET_ID` 也在清單中。
5. 執行 `testAiFeatures`，執行記錄應印出統計，以及含有「說明」與「標語」的物件。
6. 選「部署 → 管理部署作業」，按鉛筆圖示，版本選「**新版本**」後部署。
7. 開啟 `/exec?action=stats`，應看到 6 個活動、270 個名額、122 人報名與 45%。數字不同時，可執行 `setup05` 重建範例，這會清空「活動」工作表。

已經開始單元 08 以後的內容時，不要用這裡的 `03-api.gs` 取代新版本。

<a id="area-1"></a>

## 1. 在本機跑起來

1. 把 `event-web.zip` 解壓縮，把 `event-web` 資料夾移到 `gas-course` 裡，和 `event-system` 放在同一層。打開它，第一層就要看得到 `package.json`。它和你在 `gas-course` 建立的檔案用途相同，列出要安裝的工具和指令簡稱，例如 `npm run dev`。範本已經寫好，不用修改。
2. 開啟終端機並切到 `gas-course`，執行以下指令。建議 Node.js 24 LTS，若用 22 系列至少需 22.19。`npm ci` 依鎖定檔安裝 Wrangler，不需全域安裝。

```sh
cd event-web
node -v
npm ci
npx wrangler --version
npm test
npm run db:local
```

`npm test` 應顯示 `pass 4` 與 `fail 0`。`npm run db:local` 詢問是否繼續時按 `y`，最後應顯示 `0001_daily_stats.sql` 與 ✅。安裝時出現的 `npm warn` 可以略過。

![金鑰由 Cloudflare Worker 保管，瀏覽器看不到](../diagrams/key-proxy.svg)

3. 自行在 `event-web` 建立 `.dev.vars`。這個檔案以點開頭，用終端機建立最不容易出錯：

| 系統 | 指令 |
| --- | --- |
| Mac | `touch .dev.vars`，再執行 `open -e .dev.vars` |
| Windows 命令提示字元 | `type nul > .dev.vars`，再執行 `notepad .dev.vars` |

貼上下方三行，每行等號後填入實際值，不加引號或空格。`GAS_URL` 填上一節已部署的完整 HTTPS 網址，結尾為 `/exec`。`EVENTS_API_KEY` 複製自 Google Apps Script（GAS）指令碼屬性 `API_KEY`。`ADMIN_PASSWORD` 使用密碼管理工具產生的長隨機英數密碼，與其他金鑰分開，也可以用下方指令產生。不要把檔案放進 `public`、提交 Git 或貼給人工智慧（AI）。

```dotenv
GAS_URL=
EVENTS_API_KEY=
ADMIN_PASSWORD=
```

產生隨機密碼：

```sh
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

4. 執行 `npm run dev`，看到 `Ready on` 後，開啟旁邊的本機網址，通常是 `http://localhost:8787`。單元 05 的範例資料沒有改動時，首頁統計應是 6 個活動、270 個名額、122 人報名、報名率 45%。另開同站 `/api/events?action=list` 應看到 `"ok":true`。若改了設定，用 Ctrl+C 停止後重啟。**本機 Worker 仍會呼叫線上的 GAS**，新增、刪除、寄信都會真的執行。
5. 在「管理」輸入密碼，按「儲存今日統計」兩次，再按「查看最近 30 筆」。今天應只看到一行，內容是日期與「6 場　122/270 人」。改錯密碼後應收到 403。瀏覽器可以看到操作者自己輸入的密碼，不能看到 GAS 金鑰。這是單人教學用法，正式服務須另設身分驗證、權限和請求頻率限制。

<a id="area-2"></a>

## 2. 讀懂 D1 日報

![同一天再次儲存會更新原有紀錄，隔天儲存才新增一列](../diagrams/d1-daily-stats.svg)

試算表是活動、報名、取消與剩餘名額的唯一依據。D1 保存按下按鈕時的全站統計，方便比較不同日期。沒有儲存的日期不會自動補齊。`daily_stats` 的 `day` 是主鍵，台北時間同一天再次寫入時，`ON CONFLICT` 會更新該列。歷史頁只查 D1，沒有報名者個資。查看[建表語法](./migrations/0001_daily_stats.sql)和 [Worker 的 report 函式](./src/index.js)。

在另一個 `event-web` 終端機查詢。`SELECT` 選欄位，`ORDER BY` 決定排序，`LIMIT` 限制筆數。

```sh
npx wrangler d1 execute DB --local --command "SELECT day, events, seats, signups FROM daily_stats ORDER BY day DESC LIMIT 7"
```

結果應有今天的一列，`events` 是 6、`seats` 是 270、`signups` 是 122。這是本機資料，和之後發布的網站分開。

**AI 提示詞**

```text
只修改 event-web/public/index.html。
在「查看最近 30 筆」的每一行後面加上報名率，使用 signups / seats，四捨五入到整數百分比。
名額為零顯示「尚無名額」。
保留管理驗證、查詢與儲存功能，不讀取金鑰檔或部署。
```

**自己核對**　重新整理網頁，按「查看最近 30 筆」。今天的報名率應是 45%（122 ÷ 270 = 45.2%，四捨五入）。原本的日期與數字仍在，密碼錯誤仍顯示需要管理密碼。

<a id="area-3"></a>

## 3. 發布到 Cloudflare

先確認帳號、專案名稱與方案，避免覆蓋既有 Worker。若已有同名網站，先修改 `wrangler.jsonc` 的 `name`。以下遠端操作請自行執行。

```sh
npx wrangler login
npx wrangler whoami
npx wrangler d1 create event-reports
```

| 指令 | 應看到的結果 |
| --- | --- |
| `login` | 瀏覽器要求允許 Wrangler，按允許後可關閉分頁 |
| `whoami` | 自己的 Cloudflare 信箱與帳號名稱 |
| `d1 create` | 一段設定，其中 `database_id` 是一長串英數字 |

1. 在 [wrangler.jsonc](./wrangler.jsonc) 的既有 `d1_databases` 項目，把全零 `database_id` 換成建立結果的 UUID，保留 `binding` 為 `DB`。若詢問是否自動修改設定，選擇手動更新，避免重複綁定。已有資料庫時用 `npx wrangler d1 list` 核對，不必重建。更換 ID 後，本機會使用另一份空的資料庫，請再執行一次 `npm run db:local`。
2. 執行下列指令。`db:remote` 只套用資料表結構，不會上傳本機資料。首次部署尚無設定時應用程式介面（API）會拒絕管理操作。每個 `secret put` 都會提示輸入值，依本機相同名稱填入。不要將值直接打在指令列。輸入時畫面可能不顯示文字，貼上後按 Enter 即可。

```sh
npm run db:remote
npm run deploy
npx wrangler secret put GAS_URL
npx wrangler secret put EVENTS_API_KEY
npx wrangler secret put ADMIN_PASSWORD
```

`db:remote` 應出現 ✅，`deploy` 最後會列出 `https://event-web.你的子網域.workers.dev`，每個 `secret put` 應顯示 `Success`。

3. 用輸出的 HTTPS 網址驗收首頁與管理功能。第一次使用如需設定 workers.dev 子網域，依 Cloudflare 帳號提示操作。遠端重新儲存一次日報，再將上面的查詢改用 `--remote` 對照。日後改前端或 Worker 重新執行 `npm run deploy`。GAS 改版另需 clasp 同步與更新部署。
4. `public` 只放可公開下載的檔案。`src/index.js` 處理 `/api/events` 與單元 08 的 `/api/line`。同一個 Worker 同時提供 Static Assets，不必再建立 Pages 專案。單元 10 才加入報名頁。

<a id="area-4"></a>

## 4. 排查問題

![依序檢查 Apps Script、Worker 與網頁，從第一個不正常的地方開始處理](../diagrams/debug-backend.svg)

| 現象 | 排查方式 |
|---|---|
| `npm ci` 失敗 | 用 `node -v` 核對版本，並確認 `package-lock.json` 有一起複製 |
| 顯示 `no such table: daily_stats` 或儲存日報失敗 | 本機執行 `npm run db:local`，遠端執行 `npm run db:remote` |
| 改了 `.dev.vars` 沒有效果 | 用 Ctrl+C 停止後，重新執行 `npm run dev` |
| 403 | 核對管理密碼，確認本機和遠端設定是否混用 |
| 502 | 先測 GAS 的 `/exec?action=stats`，再核對 `GAS_URL`、D1 綁定與建表環境 |
| 查不到今天的資料 | 核對台北日期、是否按過儲存，以及 `--local` 和 `--remote` |
| 首頁可開但資料空白 | 檢查是否用 Wrangler 開站、API 回應的 `ok` 和 `error` |

官方參考：[Wrangler](https://developers.cloudflare.com/workers/wrangler/) · [靜態資源](https://developers.cloudflare.com/workers/static-assets/) · [D1 遷移](https://developers.cloudflare.com/d1/reference/migrations/) · [機密設定](https://developers.cloudflare.com/workers/configuration/secrets/) · [Workers 費用](https://developers.cloudflare.com/workers/platform/pricing/) · [D1 費用](https://developers.cloudflare.com/d1/platform/pricing/)
