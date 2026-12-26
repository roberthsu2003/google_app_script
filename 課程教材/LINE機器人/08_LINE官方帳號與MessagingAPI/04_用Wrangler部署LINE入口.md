[課程總覽](../../../README.md) › [單元 08 LINE 官方帳號與 Messaging API](./README.md) › 04 用 Wrangler 部署 LINE 入口

# 04 用 Wrangler 部署 LINE 入口

**本章導覽** ｜ [為什麼要多一個 Worker](#area-1) ｜ [在電腦測試 Worker](#area-2) ｜ [部署 Apps Script](#area-3) ｜ [部署 Worker 並設定機密](#area-4) ｜ [接上 LINE](#area-5) ｜ [用手機訂便當](#area-6) ｜ [動手做｜提醒還沒訂的人](#area-7)

**本章檔案** ｜ [下載 unit08-04.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit08-04.zip)　內有 `worker` 資料夾，放著 LINE 入口的程式與測試。

模擬都正常後，就能接上真正的 LINE。機器人的網址放在網路上，任何人都能傳假訊息過來，所以先做一個入口，只讓 LINE 送來的訊息通過。

<a id="area-1"></a>

## 為什麼要多一個 Worker

![Cloudflare Worker 比對 LINE 簽章，相符才轉給 Apps Script，不符就回傳 401](../../共用資源/diagrams/line-signature.svg)

LINE 送出訊息時，會附上用 Channel secret 計算的簽章。Apps Script 讀不到這個簽章，所以由 Cloudflare Worker 先核對，通過後才轉送。Worker 會再附上一組轉送憑證，讓 Apps Script 知道是它送來的。

想看原理時，可以讀 [LINE 官方簽章文件](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/)。

<a id="area-2"></a>

## 在電腦測試 Worker

1. 把 `unit08-04.zip` 解壓縮，將 `worker` 資料夾移到 `gas-course/lunch` 裡，和 `gas` 放在同一層。
2. 在終端機（Terminal）切到 `gas-course`，執行：

   ```sh
   cd lunch/worker
   npm ci
   npm test
   ```

✅ **檢查**　最後顯示 `pass 3` 與 `fail 0`。測試使用假機密和模擬回應，不會連到 LINE。

**先預測三種請求的結果**

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具說明測試內容。只看回答，不改檔。

```text
閱讀 lunch/worker/test/worker.test.js 和 src/index.js，
列出第一個測試中三次請求的狀態碼，以及有沒有轉送。
說明 Worker 用什麼判斷訊息來自 LINE。
不要讀取機密、改檔或部署。
```

**自己核對**　對照測試中的 `assert.equal`。

| 請求 | 狀態碼 | 有沒有轉送 |
| --- | :---: | --- |
| 沒有簽章 | 401 | 沒有 |
| 有簽章，但內容被更動 | 401 | 沒有 |
| 簽章與內容相符 | 200 | 轉送 1 次 |

<a id="area-3"></a>

## 部署 Apps Script

1. 在 Apps Script 編輯器點選「部署 → 新增部署作業」，類型選「網頁應用程式」。
2. 「執行身分」選「我」，「誰可以存取」選「所有人」，再按「部署」。
3. 複製結尾是 `/exec` 的網址，用瀏覽器的無痕視窗開啟。

✅ **檢查**　畫面顯示「訂便當機器人運作中」。

> 之後改過程式，要到「部署 → 管理部署作業 → 編輯 → 版本：**新版本** → 部署」，網址不會改變。

<a id="area-4"></a>

## 部署 Worker 並設定機密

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

<a id="area-5"></a>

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

<a id="area-6"></a>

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

<a id="area-7"></a>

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

[⬅️ 上一章](./03_回覆與推播.md) ｜ [下一章 ➔](./05_課堂練習.md)
