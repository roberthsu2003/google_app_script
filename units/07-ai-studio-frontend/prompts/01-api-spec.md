# 提示詞 01：給 AI Studio 的 API 規格

> AI Studio 看不到你的 Apps Script，它只知道你告訴它的事。
> 規格寫得越清楚，產生的介面就越能正確串接。把下面的規格**換成你自己的網址**，存成文字檔，後面每個提示詞都會用到。

## 活動 API 規格（請替換網址）

```
【後端 API 規格】
網址（BASE_URL）：https://script.google.com/macros/s/你的部署ID/exec
這是 Google Apps Script Web App，所有回應都是 JSON：
  成功：{ "ok": true, "data": ... }
  失敗：{ "ok": false, "error": "錯誤訊息" }（HTTP 狀態碼一律是 200，要檢查 ok 欄位）

1) 活動列表（公開）
GET BASE_URL?action=list            可加 &keyword=關鍵字
data 範例：
[
  { "編號": "E001", "名稱": "Apps Script 入門工作坊", "日期": "2027-01-09",
    "地點": "台北教室A", "名額": 30, "已報名": 12, "說明": "從零開始認識 Google Apps Script",
    "剩餘名額": 18 }
]

2) 單一活動（公開）
GET BASE_URL?action=get&id=E001     data 為單一活動物件

3) 儀表板統計（公開）
GET BASE_URL?action=stats
data 範例：
{ "活動數": 6, "總名額": 270, "總報名人數": 122, "整體報名率": 45, "額滿活動數": 1,
  "各活動": [ { "編號": "E001", "名稱": "...", "日期": "2027-01-09", "報名率": 40 } ] }

4) 寫入操作（需要 API 金鑰 key）
POST BASE_URL
Content-Type 必須是 text/plain;charset=utf-8（內容是 JSON 字串），否則瀏覽器會因 CORS 預檢而失敗
- 新增：{ "action": "add", "key": "金鑰", "data": { "名稱": "...", "日期": "2027-04-01", "地點": "...", "名額": 30, "說明": "..." } }
- 修改：{ "action": "update", "key": "金鑰", "id": "E001", "data": { "名額": 40 } }
- 刪除：{ "action": "delete", "key": "金鑰", "id": "E001" }
- AI 產生介紹：{ "action": "ai_describe", "key": "金鑰", "data": { "名稱": "...", "日期": "...", "地點": "..." } }
  → data：{ "說明": "...", "標語": "..." }
```

> ⚠️ 規格中**不要**寫上真正的 API 金鑰。金鑰的放法見 [提示詞 04](./04-admin-secure.md)。
