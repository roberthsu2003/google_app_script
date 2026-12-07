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

## ⑤ 設定教學用 Webhook URL

這個步驟只適用於專用測試帳號和假資料。正式入口須讀取原始請求與 `X-Line-Signature` 標頭並先驗證簽章。[LINE 官方簽章文件](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/)

1. 確認 Apps Script 已部署**最新版本**（單元 08 的 `03-api.gs`），複製 `/exec` 結尾的網址
2. 在 Apps Script「專案設定 → 指令碼屬性」新增 `LINE_LAB_WEBHOOK_ENABLED`，值填 `true`。
3. 到 Developers Console「Messaging API → Webhook settings」，把網址貼到 **Webhook URL** 後按「Update」，開啟 **Use webhook**。教學練習維持 **Webhook redelivery** 關閉。
4. 點 **Verify** 並查看結果。Apps Script 的文字回應會經過轉址，LINE 可能回報 `302` 或逾時。若出錯，對照 LINE 後台紀錄與 Apps Script「執行項目」。仍無法通過時，可回到 `simulateList` 練習指令和卡片。

## ⑥ 加入好友，開始測試

1. Developers Console 的「Messaging API」分頁上方有 **QR code**，用手機 LINE 掃描加入好友
2. 機器人應該會傳來歡迎訊息
3. 傳「活動」、「查詢 線上」、「訂閱」試試看
4. 回到試算表查看「**LINE紀錄**」與「**使用者**」工作表

練習結束後，關閉 **Use webhook**，並移除 `LINE_LAB_WEBHOOK_ENABLED` 或把值改為 `false`。

---

## 沒有反應時的檢查清單

- [ ] 「回應設定」中 Webhook 已開啟、自動回應已關閉
- [ ] Developers Console 的「Use webhook」已開啟
- [ ] Webhook URL 是 `/exec` 結尾（不是 `/dev`），而且是**最新部署版本**
- [ ] Web App 存取權是「**所有人**」
- [ ] 試算表選單「② 檢查設定」全部打勾
- [ ] 教學專案的 `LINE_LAB_WEBHOOK_ENABLED` 已設為 `true`
- [ ] 「LINE紀錄」工作表有沒有出現紀錄？
  - **沒有紀錄**：先檢查教學直連開關與 Bot ID，再確認 Webhook URL、部署版本、存取權
  - **有紀錄但沒回覆**：程式有收到但回覆失敗 → 看備註欄的錯誤訊息，或 Apps Script「執行項目」
