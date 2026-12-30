# 提示詞 03：呼叫外部應用程式介面（API）

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

## 範本

🎯 **目的**　把「上網查資料再抄到試算表」改成自動執行。換掉【】的內容，就能用在你需要的網站。

```text
我常常要到別的網站查資料，再手動抄到試算表。
我想用 Google Apps Script 的 UrlFetchApp
自動抓回來。

我要用的 API：
- 網址：【API 網址】
- 說明文件：【貼上文件網址或 API 回應範例】

請幫我寫：
1. 一個函式去拿資料。
   使用 muteHttpExceptions，
   狀態碼不是 200 時，給我看得懂的錯誤訊息
2. 用 CacheService 把結果留著【時間】，
   這段時間內不要重複去問
3. 把我需要的這些欄位：【列出欄位】
   寫到試算表的「【工作表名稱】」工作表

請加上繁體中文註解。
```

## 可以練習的公開 API

| API | 是否需要金鑰 | 內容 |
|-----|:---:|------|
| [open.er-api.com](https://www.exchangerate-api.com/docs/free) | 不需要 | 匯率（本單元範例） |
| [中央氣象署開放資料](https://opendata.cwa.gov.tw/) | 需要（免費註冊） | 天氣預報、地震 |
| [政府資料開放平臺](https://data.gov.tw/) | 依資料集而定 | 各類政府開放資料 |

> ⚠️ 需要金鑰的 API，金鑰請存在指令碼屬性，不要寫在程式碼中。

📄 參考答案：[`code/05-fetch-open-data.gs`](../code/05-fetch-open-data.gs)
