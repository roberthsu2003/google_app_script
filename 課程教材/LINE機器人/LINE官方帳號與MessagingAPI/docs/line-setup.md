# LINE 官方帳號與 Messaging API 設定步驟

〈用 Wrangler 部署 LINE 入口〉部署 Worker 之前，先在這裡建立測試帳號並取得兩項憑證。

> LINE 的後台介面會調整，按鈕名稱或位置可能和本文略有不同，以實際畫面為準。
> 官方說明：[Messaging API 入門](https://developers.line.biz/en/docs/messaging-api/getting-started/)

## 整體流程

![在官方帳號後台建立帳號並啟用服務，到 LINE Developers 取得權杖與設定網址，最後用手機測試](../../../共用資源/diagrams/line-setup.svg)

> 💡 自 2024 年 9 月起，Messaging API 的 Channel 必須**先建立官方帳號**再啟用，不能直接在 Developers Console 建立。

---

## ① 建立 LINE 官方帳號

1. 前往 [LINE Official Account Manager](https://manager.line.biz/)
2. 用你的 LINE 帳號登入（或註冊商用帳號）
3. 點「建立 LINE 官方帳號」，填寫帳號名稱（例如「訂便當小幫手」）、業種等資料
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
| 事件通知（Webhook） | **開啟** | 讓訊息轉送到你的程式 |

## ④ 取得頻道存取權杖（Channel access token）

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)，用同一個 LINE 帳號登入
2. 點選剛才的服務提供者 → 你的 Channel
3. 切到「**Messaging API**」分頁，捲到最下方「**Channel access token (long-lived)**」→「**Issue**」
4. 複製 token
5. 回到試算表，選單「**訂便當 → ② 設定 LINE Token**」貼上
   - 程式會同時取得機器人的 userId，存成 `LINE_BOT_USER_ID`

> ⚠️ 權杖（Token）等同密碼。外洩時到同一個位置按「Reissue」重新發行，舊的就會失效。

## ⑤ 取得頻道金鑰（Channel secret）

1. 在同一個 Channel 切到「**Basic settings**」分頁
2. 找到「**Channel secret**」並複製，下一步部署 Worker 時會用到
   - Channel secret 用來核對訊息來源，Channel access token 用來傳送訊息，兩者不同

接著回到〈用 Wrangler 部署 LINE 入口〉「部署 Worker 並設定機密」的步驟 2。

---

## 沒有反應時的檢查清單

- [ ] 「回應設定」中 Webhook 已開啟、自動回應已關閉
- [ ] Developers Console 的「Use webhook」已開啟
- [ ] Webhook URL 結尾為 `/api/line`，Verify 成功
- [ ] Apps Script 網頁應用程式（Web App）存取權是「**所有人**」
- [ ] 試算表選單「③ 檢查設定」全部打勾
- [ ] Worker 與 GAS 的 `LINE_RELAY_TOKEN` 相同，直連關閉
- [ ] 「LINE紀錄」工作表有沒有出現紀錄？
  - **沒有紀錄**：先檢查 Worker 設定與 Bot ID，再確認 Webhook URL、部署版本、存取權
  - **有紀錄但沒回覆**：程式有收到但回覆失敗 → 看備註欄的錯誤訊息，或 Apps Script「執行項目」
