# 提示詞 04：LINE 報名指令與自動化

> 參考答案：[`code/12-line-registration.gs`](../code/12-line-registration.gs)、[`code/11-notify.gs`](../code/11-notify.gs)
>
> 專案中已有同名函式。寫自己的版本時，請 AI 把函式名稱加上 `10x` 結尾並放在新檔案，避免重複定義。

## LINE 指令

```
我的 LINE 機器人（Google Apps Script）已經有 lineReply、
textMessage(text, quickReplies)、listEvents，
以及報名服務 bindLine(報名編號, email, userId)、
findRegistrationsByLine(userId)、cancelRegistration(報名編號, email)。

請寫 handleRegistrationCommands(event, text)，
處理以下指令，處理了回傳 true，不是這些指令回傳 false：
1. 「報名 E001」：活動還有名額時，
   回覆報名網址（指令碼屬性 SITE_URL 加上 ?event=E001）
2. 「綁定 R0001 me@gmail.com」：報名編號與 Email 都正確才綁定，
   已取消的報名不能綁定
3. 「我的報名」：列出綁定在這個 LINE 帳號、狀態為已報名的報名
4. 「取消 R0001」：先用快速回覆確認（確定取消 R0001 / 不用了），
   按「確定取消」才真的取消；
   只能取消綁定在自己 LINE 帳號的報名
請加上繁體中文註解。
```

## 每日彙整

```
請寫 dailySummary()：統計過去 24 小時新增的報名與取消數、LINE 綁定率，
以及每個活動的報名率（我已經有 getDashboardStats()，
回傳 { 總名額, 總報名人數, 整體報名率,
  各活動: [{編號, 名稱, 日期, 報名率}] }），
寄 Email 給指令碼屬性 ADMIN_EMAIL（沒有設定時寄給自己）。
```

## 讓人工智慧（AI）客服認識報名系統

```
我的 LINE AI 客服依據「知識庫」工作表（類別 | 問題 | 答案）回答。
我新增了 LINE 指令：報名 E001、綁定 R0001 Email、我的報名、取消 R0001。
請幫我寫 5 則知識庫問答，讓 AI 客服能教使用者怎麼使用這些指令。
```
