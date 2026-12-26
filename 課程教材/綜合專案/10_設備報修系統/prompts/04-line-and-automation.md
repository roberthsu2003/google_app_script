# 提示詞 04：LINE 指令、AI 分類與知識庫

> 參考答案：[`15-bot-commands.gs`](../code/15-bot-commands.gs)、[`14-ai-classify.gs`](../code/14-ai-classify.gs)、[`16-knowledge.gs`](../code/16-knowledge.gs)
>
> 專案中已有同名函式。寫自己的版本時，請人工智慧（AI）把函式名稱加上 `10x` 結尾並放在新檔案，避免重複定義。

## LINE 指令

```text
我的 LINE 機器人（Google Apps Script）已經有
textMessage(text, quickReplies)，以及報修服務
listEquipment()、createTicket(input)、listMyTickets(userId)、
bindTicket(編號, email, userId)、cancelTicket(編號, { userId })。

請寫 runCommand10x(userId, text)，
是指令就回傳訊息，不是指令就回傳 null：
1. 「設備」：列出編號、名稱、地點
2. 「報修 EQ01 沒有畫面」：新增報修並回覆編號。
   少了問題描述時，提示正確的寫法
3. 「綁定 F001 me@example.com」：綁定網頁的報修
4. 「我的報修」：列出這個帳號還沒結案的報修
5. 「取消 F001」：先用快速回覆確認，
   傳「確定取消 F001」才真的取消
違反規則時函式會 throw，把原因回覆給使用者。
請加上繁體中文註解。
```

## 用 AI 分類

```text
我的專案有 Gemini 共用模組 askGeminiJson(提示詞, schema)。
請寫 classifyTickets10x()：
1. 找出未結案、「AI類別」空白的報修，一次最多 20 筆，
   放在同一個請求
2. 只送出編號、設備名稱、地點、問題，
   不要送出姓名、Email 和 LINE userId
3. 類別只能是：需要維修、需要耗材、操作問題、其他
   急迫性只能是：高、中、低
4. 寫入「AI類別」「AI急迫性」「AI建議」三欄。
   編號對不上或選項不在清單裡時，不要寫入
5. 不修改狀態，也不通知報修人
```

## 知識庫問答

```text
我的 LINE AI 客服依「知識庫」工作表（類別 | 問題 | 答案）回答。
請幫我寫 5 則辦公室設備的自行排除方法，
每則答案 60 字以內，只寫一般同事能安全操作的步驟，
不要拆開設備或碰觸電路，做不到時請他報修。
```
