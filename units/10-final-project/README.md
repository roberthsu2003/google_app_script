# 單元 10：綜合專案：活動報名與通知系統

> 完成後，你會從網頁送出一筆報名，並在試算表看到新增的資料。沿用單元 09 的專案，驗收網頁報名後再接 LINE 與提醒。

[← 上一單元](../09-line-ai-chatbot/) ｜ [回課程首頁](../../README.md)

## 學習目標

完成本單元後，你能夠：

- 從需求出發，規劃資料表、API 與系統架構
- 把大問題拆成小功能，分階段請 AI 協助完成
- 整合前面所有單元的程式，重複使用共用函式
- 處理真實系統的問題：多人同時操作、重複送出、身分確認、個資保護
- 完成一套可以展示、可以實際使用的作品，並說明它的設計

## 規劃報名系統

![網頁與 LINE 共用 Apps Script，後端讀寫試算表、呼叫 Gemini，並以 Gmail 或 LINE 發通知。](../../resources/diagrams/course-architecture.svg)

### 功能與單元對照

| 功能 | 入口 | 使用到的單元 |
|------|------|:---:|
| 活動資料、報名資料 | 試算表 | 02 |
| 報名確認信、加入日曆連結 | 自動 | 03 |
| 活動前一天提醒、每日彙整 | 觸發器 | 04 |
| 活動與報名 API | 網頁 | 05 |
| AI 產生活動介紹、AI 客服 | 管理頁、LINE | 06 |
| 報名頁、管理儀表板 | AI Studio | 07 |
| 查詢活動、綁定、我的報名、推播 | LINE | 08 |
| 依據知識庫回答報名問題 | LINE | 09 |

---

先看[專案規劃範本](./planning-template.md)已填好的活動報名範例。做自選題目時，用[規劃提示詞](./prompts/01-plan-with-ai.md)和 AI 確認使用者故事、資料表與測試情境。

> 💡 規劃完成後，之後每一份給 AI 的提示詞都可以附上它。AI 知道全貌，給的程式就更一致。

---

## 準備專案

以單元 09 的專案為起點，加入[本單元程式](./code/)。

| 動作 | 檔案 |
|------|------|
| **取代** | `00-line-setup.gs`、`03-api.gs`、`04-bot-commands.gs` |
| **新增** | `10-registration.gs`、`11-notify.gs`、`12-line-registration.gs` |

<details>
<summary>完整專案應該有的檔案（從頭建立時對照用）</summary>

| 來源 | 檔案 |
|------|------|
| 單元 05 | `00-setup.gs`、`02-events-service.gs` |
| 單元 06 | `01-gemini.gs` |
| 單元 07 | `06-ai-features.gs` |
| 單元 08 | `01-line.gs`、`02-webhook.gs`、`05-flex.gs`、`06-users.gs`、`07-push-notify.gs` |
| 單元 09 | `01-knowledge.gs`、`02-memory.gs`、`03-ai-chat.gs`、`05-chat-log.gs` |
| 單元 10 | `00-line-setup.gs`、`03-api.gs`、`04-bot-commands.gs`、`10-registration.gs`、`11-notify.gs`、`12-line-registration.gs` |

指令碼屬性：活動 API 使用 `COURSE_SPREADSHEET_ID`、`API_KEY`，Gemini 使用 `GEMINI_API_KEY`，LINE 功能使用 `LINE_TOKEN`、`LINE_BOT_USER_ID`、`ADMIN_USER_ID`、`LINE_BASIC_ID`、`SITE_URL`。選填 `ADMIN_EMAIL`、`GEMINI_MODEL`。
</details>

1. 加入、取代檔案後重新整理試算表，確認選單出現「**活動系統**」。
2. 選「**③ 建立報名工作表與設定**」，確認出現「報名」工作表。已有知識庫的專案會補上報名問答，已有 LINE Token 的專案也會設定加好友 ID。
3. 完成授權後，從「管理部署作業 → 編輯 → 新版本」更新部署。用瀏覽器開啟 `你的網址?action=list`，確認可看到 E004，並記下它目前的已報名人數。

---

## 報名頁與管理頁

[`code/10-registration.gs`](./code/10-registration.gs) 和單元 05 的活動服務一樣，**只處理資料，不管請求從哪裡來**。網頁和 LINE 呼叫的是同一組函式。

### 報名的流程

```javascript
function registerForEvent(data) {
  const input = validateRegistration(data);   // ① 驗證：姓名必填、Email 格式
  lock.waitLock(10000);                       // ② 取得鎖：一次只處理一個報名
  try {
    // ③ 檢查：活動存在、還有名額、這個 Email 沒報名過
    // ④ 寫入「報名」工作表、「活動」的已報名 +1
  } finally {
    lock.releaseLock();                       // ⑤ 一定要釋放鎖
  }
  sendConfirmation(reg, event);               // ⑥ 寄確認信（在鎖外面，失敗也不影響報名）
}
```

### 真實系統要處理的問題

| 問題 | 解決方式 | 對應單元 |
|------|---------|:---:|
| 兩個人同時搶最後一個名額 | `LockService` | 04 |
| 使用者連按兩次送出 | 檢查同一個 Email 是否已報名；前端送出時停用按鈕 | 07 |
| 別人亂取消我的報名 | 取消需要報名編號 **和** Email | — |
| 公開 API 洩漏個資 | 回傳資料不含 LINE userId；名單需要金鑰 | 05、07 |
| 寄信失敗 | 不影響報名成功，回傳「確認信：寄送失敗」 | 03 |

### API（[`code/03-api.gs`](./code/03-api.gs)）

| 方法 | action | 需要金鑰 | 說明 |
|------|--------|:---:|------|
| GET | list、get、stats | | 單元 05、07 |
| POST | `register` | | 報名：`{ data: { eventId, name, email } }` |
| POST | `cancel` | | 取消：`{ id: 報名編號, email }` |
| POST | `registrations` | ✅ | 報名名單：`{ key, eventId? }` |
| POST | add、update、delete、ai_describe | ✅ | 單元 05、07 |

```javascript
const PUBLIC_POST = ['register', 'cancel'];   // 不需要金鑰的 POST
if (method === 'POST' && PUBLIC_POST.indexOf(action) === -1) checkApiKey(params.key);
```

> 想自己寫一遍？用 [提示詞 02](./prompts/02-registration-backend.md)，再和參考答案比較。

---

### 送出第一筆網頁報名

先完成**里程碑一：查活動、送報名、試算表新增一列**。使用 [AI Studio 頁面提示詞](./prompts/03-ai-studio-pages.md) 的「報名網頁（公開）」產生公開報名頁，也可以下載[參考報名頁](./code/register-page.html)，將 `BASE_URL` 換成你的 `/exec` 網址後用瀏覽器開啟。

1. 開啟報名頁，選 E004「試算表自動化」。姓名填「測試學員」，Email 填你自己的信箱。
2. 送出後確認網頁顯示報名編號，「報名」工作表新增一列，E004 的已報名人數比剛才多 1。
3. 再送一次相同資料，應看到已報名過的提示，工作表的筆數維持不變。若剛才已用同一封 Email 練過，先用原報名編號與 Email 取消舊的測試報名，再測一次。

讀不到活動時，先在瀏覽器測 `/exec?action=list`。能讀取卻無法報名時，到 Apps Script「執行項目」查看錯誤，並確認部署版本已更新。也可以先檢查確認信和「加入 Google 日曆」連結。寄信失敗時，仍可用報名工作表確認資料是否寫入。

基本報名通過後，再用同一份提示詞的「管理頁」做管理頁。管理頁以伺服器端路由加入金鑰，呼叫 `stats` 和 `registrations`。發布報名頁後，從「**⑤ 設定活動網站網址**」貼上網址，讓 LINE 指令連到對應的報名表。

---

## LINE 綁定、查詢與取消

**里程碑二**。用剛才的報名編號和 Email 測試綁定，再用「我的報名」確認可找到同一筆。可以用僅限教學的 LINE 測試帳號，或把下列函式貼到 Apps Script 的新指令碼檔案，換成自己的測試資料，再執行 `testMyRegistration`：

```javascript
function testMyRegistration() {
  simulateText('綁定 R0001 test@example.com');
  simulateText('我的報名');
}
```

網頁報名的人和 LINE 上的人，程式怎麼知道是同一個人？答案是**綁定**：

```
網頁報名 → 確認信中有報名編號 R0001
          ↓
LINE 傳「綁定 R0001 me@gmail.com」→ 報名編號與 Email 都正確 → LINE userId 寫入這筆報名
          ↓
之後：LINE 收到提醒、傳「我的報名」查詢、傳「取消 R0001」取消
```

[`code/12-line-registration.gs`](./code/12-line-registration.gs) 的指令：

| 指令 | 回應 |
|------|------|
| 報名 E001 | 報名網址（`SITE_URL?event=E001`） |
| 綁定 R0001 Email | 綁定成功 / 編號或 Email 不正確 |
| 我的報名 | 已綁定的報名列表 |
| 取消 R0001 | 「確定要取消嗎？」＋ 快速回覆按鈕 |
| 確定取消 R0001 | 取消，已報名人數 -1 |

其他文字仍然交給單元 09 的 AI 客服。`setup10` 已在知識庫加入報名相關的問答，所以問「怎麼用 LINE 收到提醒？」，AI 會教使用者綁定。

---

## 活動提醒與每日彙整

**里程碑三**。用測試報名確認活動提醒與每日彙整。

[`code/11-notify.gs`](./code/11-notify.gs)：

| 函式 | 時間 | 內容 |
|------|------|------|
| `dailySummary` | 每天 8 點 | 寄給管理者：新增報名、取消、LINE 綁定率、各活動報名率 |
| `remindTomorrow` | 每天 9 點 | 明天的活動：有綁定 LINE → LINE 推播，沒有 → Email |

選單「報名與通知 → **安裝報名系統觸發器**」。

**測試提醒**：把試算表中某個活動的日期改成明天，報名後執行「寄出明天的活動提醒」。「已提醒」欄會寫入 LINE 或 Email，再執行一次就不會重複寄送。

---

## 驗收與展示

| # | 情境 | 預期結果 |
|---|------|---------|
| 1 | 網頁報名 | 顯示報名編號、收到確認信、試算表新增一列、已報名 +1 |
| 2 | 同一個 Email 再報名同一個活動 | 「這個 Email 已經報名過」 |
| 3 | 報名已額滿的活動（LINE 機器人開發） | 按鈕停用；直接呼叫 API 回傳「已額滿」 |
| 4 | LINE 綁定（Email 大小寫不同） | 綁定成功 |
| 5 | LINE 取消別人的報名 | 「找不到這筆報名」 |
| 6 | LINE 取消自己的報名 | 先確認，確定後已報名 -1 |
| 7 | 網頁用錯誤的 Email 取消 | 「報名編號或 Email 不正確」 |
| 8 | 管理頁 | 看得到名單；Network 中看不到金鑰 |
| 9 | 提醒執行兩次 | 第二次 0 位 |
| 10 | LINE 問「怎麼取消報名？」 | AI 依知識庫回答 |

### 展示

依 [`presentation-guide.md`](./presentation-guide.md) 準備 5～8 分鐘的展示：問題 → 架構 → **用使用者角度示範** → 技術亮點 → 反思。文件中也有作品集整理清單與評量規準。

---

### 延伸挑戰與自選題目

[`exercises/README.md`](./exercises/README.md)：

- **A. 系統理解**：資料流程、公開與非公開 API、避免超賣、身分綁定、二次確認、狀態欄位、單元對照
- **B. 測試**：補充測試情境、找同學實測
- **C. 延伸挑戰**：候補名單、LINE 簽到、活動後問卷、出席率儀表板、AI 成果報告、防止惡意呼叫
- **D. 自選題目**：教室預約、訂餐通知、作業提醒、設備報修……

---

### 排查常見錯誤

**Q：網頁報名成功，但沒收到確認信？**
A：看回傳的「確認信」欄位。「寄送失敗」時到 Apps Script「執行項目」查看錯誤；也檢查垃圾郵件匣。MailApp 每天有寄送數量限制。

**Q：LINE 傳「報名 E001」沒有網址？**
A：還沒設定 `SITE_URL`。選單「⑤ 設定活動網站網址」。

**Q：選單還是舊的「LINE 機器人」？**
A：確認 `00-line-setup.gs` 已換成本單元的版本，然後重新整理試算表。

**Q：網頁報名出現 CORS 錯誤？**
A：POST 必須使用 `Content-Type: text/plain;charset=utf-8`，網址要是 `/exec` 結尾（單元 05、07）。

**Q：新增的 action 回傳「不支援的 POST action」？**
A：忘記部署新版本。

**Q：可以只做網頁或只做 LINE 嗎？**
A：範例專案的必做功能包含兩者，因為「同一套後端服務多個入口」是本課程的核心。時間有限時，可以先完成網頁報名 + LINE 查詢，再逐步加入其他功能。

---

### 完成檢核

- [ ] 我完成了專案規劃（使用者故事、資料表、API、祕密與權限）
- [ ] 網頁介面可以查詢活動、送出報名與取消
- [ ] 資料正確寫入試算表，不會超賣、不會重複報名
- [ ] 報名後收到確認信，可以加入日曆
- [ ] LINE 可以綁定、查詢我的報名、取消，並與 AI 客服對話
- [ ] 至少一個觸發器自動執行（提醒或彙整）
- [ ] 所有金鑰都存在指令碼屬性或 AI Studio Secrets，沒有出現在程式碼或前端
- [ ] 公開的 API 不會回傳其他人的個資
- [ ] 我能用架構圖向他人說明系統與資料流程
- [ ] 我完成了展示，並把作品整理到作品集

🎉 **恭喜完成整門課程！** 你已經能用 AI 協助，從規劃、後端、前端、通知到 AI 功能，獨立完成一套自動化系統。接下來，挑一個身邊真實的問題，用學到的方法解決它吧。

[回課程首頁](../../README.md)
