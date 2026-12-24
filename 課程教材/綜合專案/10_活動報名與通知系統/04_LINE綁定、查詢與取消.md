[課程總覽](../../../README.md) › [單元 10 綜合專案：活動報名與通知系統](./README.md) › 04 LINE 綁定、查詢與取消

單元 10 ｜ [01](./01_規劃報名系統.md) · [02](./02_準備專案.md) · [03](./03_報名頁與管理頁.md) · **04 LINE 綁定、查詢與取消** · [05](./05_活動提醒與每日彙整.md) · [06](./06_驗收與展示.md) · [07](./07_課堂練習.md) · [08](./08_常見問題與自我檢核.md)

# 04 LINE 綁定、查詢與取消

<a id="chapter-nav"></a>

**本章導覽** ｜ [測試綁定與取消](#area-1) ｜ [核對同一筆報名的身分](#area-2)

**自學提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請寫 bindLine 與 cancelRegistration 的測試流程，使用假編號 R0001、假信箱 test@example.com。先試錯誤信箱，再試正確信箱、查詢、取消和重複取消。
先在對話中給出範例與檢查方式，不改檔、不執行指令。
```

**自己核對**　錯誤信箱不綁定。成功取消後只釋出一席，重複取消不能再增加名額。

<a id="area-1"></a>

## 測試綁定與取消

**里程碑二**。用剛才的報名編號和 Email 測試綁定，再用「我的報名」確認可找到同一筆。可以用僅限教學的 LINE 測試帳號，或請 Antigravity 的人工智慧（AI）把下列函式加進 `event-system` 的新檔案，換成自己的測試資料後 push，再執行 `testMyRegistration`：

```javascript
function testMyRegistration() {
  simulateText('綁定 R0001 test@example.com');
  simulateText('我的報名');
}
```

網頁報名的人和 LINE 上的人，程式怎麼知道是同一個人？答案是**綁定**：

![報名編號與電子郵件都相符時，程式才把 LINE 的 userId 寫入該筆報名](../../共用資源/diagrams/line-bind.svg)

[`code/12-line-registration.gs`](./code/12-line-registration.gs) 的指令（想自己寫一遍，用[提示詞 04](./prompts/04-line-and-automation.md)）：

| 指令 | 回應 |
|------|------|
| 報名 E001 | 報名網址（`SITE_URL?event=E001`） |
| 綁定 R0001 Email | 綁定成功 / 編號或 Email 不正確 |
| 我的報名 | 已綁定的報名列表 |
| 取消 R0001 | 「確定要取消嗎？」＋ 快速回覆按鈕 |
| 確定取消 R0001 | 取消，已報名人數 -1 |

其他文字仍然交給單元 09 的 AI 客服。`setup10` 已在知識庫加入報名相關的問答，所以問「怎麼用 LINE 收到提醒？」，客服可從草稿核對綁定步驟後再回覆。

[↑ 回到本章導覽](#chapter-nav)

<a id="area-2"></a>

## 帶做｜核對同一筆報名的身分

**老師示範**　用遮住電子郵件（Email）的畫面對照網頁編號和 LINE 查詢結果。

**學生跟做**　將下方提示詞貼到 Antigravity App。若有改檔，依[自學步驟](../../共用資源/ai-prompt-guide.md#自學操作)自行檢查、同步並驗證。

```text
閱讀 event-system 的 bindLine、findRegistrationsByLine 和 handleRegistrationCommands，以假資料說明綁定要核對哪些欄位。不要呼叫 LINE，不輸出真實識別碼。
```

**讀懂結果**　報名編號識別紀錄，綁定時還要比對 Email。

**動手修改**　在測試帳號先以錯誤 Email 綁定一筆未綁定的報名，再以正確 Email 測試。

**驗收**　錯誤資料不會建立綁定，成功後「我的報名」能查到該編號。

**換你試試**　取消後應如何核對工作表與 LINE 顯示？

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./03_報名頁與管理頁.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./05_活動提醒與每日彙整.md)
