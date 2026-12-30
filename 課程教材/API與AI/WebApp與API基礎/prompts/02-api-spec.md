# 提示詞 02：寫出應用程式介面（API）規格

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

> 寫好的 API 要給別人（或人工智慧（AI）工具、LINE 機器人）使用，就需要一份「API 規格」。
> 日後可以把這份規格直接交給 AI 工具產生前端介面。

## 請人工智慧（AI）幫你整理規格

🎯 **目的**　把程式整理成一份使用說明。接手的人不用讀程式，也知道要送什麼資料、會收到什麼。

```text
我用 Google Apps Script 做好了一個 Web App，
之後要做網頁，也可能請別人來接。
我想要一份說明，讓人不用看程式也知道怎麼用。

請看下面的程式，
幫我整理成 Markdown 格式的 API 說明文件：
1. 網址的格式
2. 每一個 action 都說明：
   - 用 GET 還是 POST
   - 要給哪些資料
   - 需不需要金鑰
   - 成功和失敗時，各會收到什麼 JSON
3. 網頁要怎麼呼叫，用 JavaScript 的 fetch 示範。
   POST 使用 Content-Type: text/plain
4. 所有的錯誤訊息，和它們的意思

只寫程式裡真的有的功能，不要自己加。
範例裡的金鑰請用假的。

【貼上 03-api.gs 和 02-events-service.gs】
```

## 規格範本（本單元活動 API）

```
網址：https://script.google.com/macros/s/【部署 ID】/exec

GET ?action=list[&keyword=關鍵字]
  → { "ok": true, "data": [
     { "編號": "E001", "名稱": "...", "日期": "{今天加 7 天}",
       "地點": "...", "名額": 30, "已報名": 12,
       "說明": "...", "剩餘名額": 18 } ] }

GET ?action=get&id=E001
  → { "ok": true, "data": { ...單一活動... } }

POST（Content-Type: text/plain，內容為 JSON 字串，需要 key）
  { "action": "add", "key": "金鑰",
    "data": { "名稱": "...", "日期": "{今天加 30 天}", "名額": 10 } }
  { "action": "update", "key": "金鑰", "id": "E001", "data": { "名額": 40 } }
  { "action": "delete", "key": "金鑰", "id": "E001" }

失敗時：{ "ok": false, "error": "錯誤訊息" }
```

> 💡 把你自己的規格存成文字檔，日後做網頁和 LINE 機器人時都會用到。
