# 提示詞 02：寫出應用程式介面（API）規格

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

> 寫好的 API 要給別人（或人工智慧（AI）工具、LINE 機器人）使用，就需要一份「API 規格」。
> 日後可以把這份規格直接交給 AI 工具產生前端介面。

## 請人工智慧（AI）幫你整理規格

```
以下是我的 Google Apps Script Web App 程式。
請幫我整理成一份 API 規格文件（Markdown），包含：
1. 網址格式
2. 每個 action：
   方法（GET/POST）、參數、是否需要金鑰、成功與失敗的回應範例（JSON）
3. 前端呼叫範例（JavaScript fetch），POST 使用 Content-Type: text/plain
4. 錯誤訊息一覽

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
