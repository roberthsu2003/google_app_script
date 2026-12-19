# LINE 官方帳號與 Messaging API 設定步驟

> LINE 的後台介面會調整，按鈕名稱或位置可能和本文略有不同，以實際畫面為準。
> 官方說明：[Messaging API 入門](https://developers.line.biz/en/docs/messaging-api/getting-started/)

## 整體流程

```
① 建立 LINE 官方帳號        （LINE Official Account Manager）
        ↓
② 啟用 Messaging API        （LINE Official Account Manager → 設定）
        ↓
③ 調整回應設定              （關閉自動回應、開啟 Webhook）
        ↓
④ 取得 Channel access token （LINE Developers Console → Messaging API 分頁）
        ↓
⑤ 設定教學用 Webhook URL      （專用測試帳號與練習試算表）
        ↓
⑥ 加入好友，開始測試
```

> 💡 自 2024 年 9 月起，Messaging API 的 Channel 必須**先建立官方帳號**再啟用，不能直接在 Developers Console 建立。

---

## ① 建立 LINE 官方帳號

1. 前往 [LINE Official Account Manager](https://manager.line.biz/)
2. 用你的 LINE 帳號登入（或註冊商用帳號）
3. 點「建立 LINE 官方帳號」，填寫帳號名稱（例如「活動小幫手」）、業種等資料
4. 完成後進入官方帳號的管理畫面

## ② 啟用 Messaging API

1. 在官方帳號管理畫面，點右上角「**設定**」
2. 左側選單「**Messaging API**」→「**啟用 Messaging API**」
3. 選擇或建立一個「**服務提供者（Provider）**」，例如用你的名字
   - ⚠️ 服務提供者**選定後無法更改**
4. 完成後，這個官方帳號就有了一個 Messaging API Channel

## ③ 調整回應設定

在官方帳號管理畫面的「**設定 → 回應設定**」：

| 項目 | 設定 | 原因 |
|------|------|------|
| 聊天 | 依需求 | 開啟時可以在後台手動回覆 |
| 加入好友的歡迎訊息 | **關閉** | 程式會自己傳歡迎訊息，避免重複 |
| 自動回應訊息 | **關閉** | 否則每則訊息都會多一則預設回覆 |
| Webhook | **開啟** | 讓訊息轉送到你的程式 |

## ④ 取得 Channel access token

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)，用同一個 LINE 帳號登入
2. 點選剛才的服務提供者 → 你的 Channel
3. 切到「**Messaging API**」分頁，捲到最下方「**Channel access token (long-lived)**」→「**Issue**」
4. 複製 token
5. 回到試算表，選單「**LINE 機器人 → ① 設定 LINE Token**」貼上
   - 程式會同時取得機器人的 userId，存成 `LINE_BOT_USER_ID`

> ⚠️ Token 等同密碼。外洩時到同一個位置按「Reissue」重新發行，舊的就會失效。

## ⑤ 用 Cloudflare Worker 驗證 LINE 簽章

1. 沿用單元 07 的 Worker。確認 GAS 已更新 `02-webhook.gs`、`03-api.gs` 並部署新版本。移除舊的 `LINE_LAB_WEBHOOK_ENABLED` 直連開關。
2. 自行產生一組獨立的長隨機密碼，存入 GAS 指令碼屬性 `LINE_RELAY_TOKEN`。在 `event-web` 執行 `npx wrangler secret put LINE_RELAY_TOKEN`，提示時貼入相同值。GAS 會拒絕缺少此憑證的 Webhook。
3. 在 LINE Developers 的 Channel 基本設定取得 Channel secret，執行 `npx wrangler secret put LINE_CHANNEL_SECRET` 並自行輸入。Channel access token 仍只放在 GAS 的 `LINE_TOKEN`，兩者用途不同。
4. 在 LINE Developers 的 Messaging API 設定 Webhook URL 為網站 HTTPS 網址加 `/api/line`。開啟 Use webhook，課堂測試先關閉重送。按 Verify，應成功。若遇到 401 檢查 Channel secret，502 檢查轉送憑證、Bot ID、GAS 網址與版本。
5. Worker 依[官方驗簽方法](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/)先核對原始內容和簽章，再轉送。Verify 的空事件不會新增訊息紀錄。真人測試需另傳「活動」。正式服務還需處理重送去重與回應逾時。

## ⑥ 加入好友，開始測試

1. Developers Console 的「Messaging API」分頁上方有 **QR code**，用手機 LINE 掃描加入好友
2. 機器人應該會傳來歡迎訊息
3. 傳「活動」、「查詢 線上」、「訂閱」試試看
4. 回到試算表查看「**LINE紀錄**」與「**使用者**」工作表

練習結束後若暫停使用，關閉 Use webhook。

---

## 沒有反應時的檢查清單

- [ ] 「回應設定」中 Webhook 已開啟、自動回應已關閉
- [ ] Developers Console 的「Use webhook」已開啟
- [ ] Webhook URL 結尾為 `/api/line`，Verify 成功
- [ ] Web App 存取權是「**所有人**」
- [ ] 試算表選單「② 檢查設定」全部打勾
- [ ] Worker 與 GAS 的 `LINE_RELAY_TOKEN` 相同，直連關閉
- [ ] 「LINE紀錄」工作表有沒有出現紀錄？
  - **沒有紀錄**：先檢查Worker 設定與 Bot ID，再確認 Webhook URL、部署版本、存取權
  - **有紀錄但沒回覆**：程式有收到但回覆失敗 → 看備註欄的錯誤訊息，或 Apps Script「執行項目」
