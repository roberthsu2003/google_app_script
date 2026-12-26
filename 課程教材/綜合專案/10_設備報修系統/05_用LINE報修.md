[課程總覽](../../../README.md) › [單元 10 綜合專案：設備報修系統](./README.md) › 05 用 LINE 報修

# 05 用 LINE 報修

**本章導覽** ｜ [接上 LINE 帳號](#area-1) ｜ [用手機報修](#area-2) ｜ [綁定網頁的報修](#area-3) ｜ [動手做｜核對綁定的條件](#area-4)

同事站在壞掉的印表機前面，拿出手機傳一句話就能報修，修好了也會收到通知。這一章把 LINE 接到同一套報修規則。

沒有 LINE 測試帳號時，可以用「模擬測試 → 自己輸入訊息」完成大部分的練習。

<a id="area-1"></a>

## 接上 LINE 帳號

一個官方帳號同一時間只能接一個網址。沿用單元 08 的帳號時，訂便當機器人會停止回覆。想兩個都保留，就另外建立一個官方帳號。

1. 依[LINE 測試帳號設定](../../LINE機器人/08_LINE官方帳號與MessagingAPI/docs/line-setup.md)完成步驟 ①～⑤。貼上權杖（Token）時，改選「**報修系統 → ② 設定 LINE Token**」，應顯示機器人的名稱。
2. 打開 Apps Script「⚙️ 專案設定 → 指令碼屬性」，複製 `LINE_RELAY_TOKEN` 的值。它在建立範例資料時已經自動產生。
3. 在 `repair/web` 設定兩個機密：

   ```sh
   npx wrangler secret put LINE_CHANNEL_SECRET
   npx wrangler secret put LINE_RELAY_TOKEN
   ```

   | 名稱 | 填入的值 |
   | --- | --- |
   | `LINE_CHANNEL_SECRET` | LINE 後台「Basic settings」的 Channel secret |
   | `LINE_RELAY_TOKEN` | 步驟 2 複製的值 |

4. 在 LINE Developers 的「Messaging API」分頁，把 Webhook URL 設成 `https://repair-web.你的子網域.workers.dev/api/line`。
5. 按「Verify」，應顯示成功，再開啟「Use webhook」。

| Verify 的結果 | 檢查項目 |
| --- | --- |
| 401 | `LINE_CHANNEL_SECRET` 是否貼錯 |
| 404 | 網址結尾是否為 `/api/line` |
| 502 | `LINE_RELAY_TOKEN` 是否和指令碼屬性相同，`GAS_URL` 是否正確，是否完成步驟 1 |
| 503 | Worker 少了其中一個機密 |

LINE 的訊息先由 Worker 核對簽章，確認真的來自 LINE，才轉給 Apps Script。

<a id="area-2"></a>

## 用手機報修

1. 把機器人加為好友，應收到歡迎訊息。
2. 依序傳送：

   | 傳送 | 應該收到 |
   | --- | --- |
   | `設備` | 5 項設備和編號 |
   | `報修 EQ01 沒有畫面` | 已報修和編號 |
   | `我的報修` | 剛才那一筆，狀態是待處理 |

3. 到管理頁按「讀取報修」，這筆的報修人下方顯示「LINE 通知」。
4. 處理說明填「10 分鐘後到」，按「處理中」。手機應收到進度通知，管理頁顯示「通知方式：LINE」。
5. 用手機傳「取消」加上這筆的編號，再按「確定取消」。應顯示「這筆報修處理中，不能取消」。

> 主動通知使用推播，會用掉每月的訊息額度。回覆同事的訊息不計入額度。

投影機已經有人報修時，換成其他設備，或先到管理頁結案。

<a id="area-3"></a>

## 綁定網頁的報修

在網頁報修的人，LINE 不知道是誰。所以要傳一次「綁定」，用確認信裡的編號和電子郵件（Email）核對。

![編號和 Email 都相符，才把 LINE 帳號寫入那筆報修](../../共用資源/diagrams/line-bind.svg)

1. 用網頁報修一筆飲水機，記下編號。
2. 用手機傳「綁定 編號 wrong@example.com」，應顯示「報修編號或 Email 不正確」。
3. 改成報修時填的 Email，應顯示「綁定成功」。
4. 傳「我的報修」，應列出這一筆。
5. 到管理頁更新狀態，這次改用 LINE 通知，不再寄 Email。

<a id="area-4"></a>

## 動手做｜核對綁定的條件

**練習提示詞**　這段提示詞（Prompt）請人工智慧（AI）工具從程式找答案。只看回答，不改檔。

```text
閱讀 repair/gas 的 bindTicket 和 findOwnTicket_，
用假編號 F009、假信箱 test@example.com 說明：
1. 哪些條件都符合才能綁定
2. 編號對、Email 錯時，會不會告訴使用者是哪一項錯
3. 已完成的報修能不能綁定
只說明，不改檔、不執行指令。
```

**自己核對**　編號和 Email 都要正確，而且還沒結案。錯誤訊息不會說是哪一項錯，避免別人一個一個猜編號。

1. 先自己回答三個問題，再和 AI 的說明比較。
2. 用「模擬測試 → 自己輸入訊息」綁定一筆已完成的報修，應顯示「不用綁定」。

想自己寫 LINE 指令時，用[提示詞 04](./prompts/04-line-and-automation.md)。

**換你試試**　只核對報修編號，不核對 Email，會有什麼問題？

答案：編號是照順序的，別人傳「綁定 F001」「綁定 F002」就能一筆一筆試，看到別人的報修，還能替他取消。

---

[⬅️ 上一章](./04_管理頁與每日統計.md) ｜ [下一章 ➔](./06_用AI分類與回答.md)
