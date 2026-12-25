# 提示詞 03：呼叫外部應用程式介面（API）

> 日期占位文字請依執行當天推算，換成 `yyyy-MM-dd` 格式後再送出。

## 範本

```
我想用 Google Apps Script 的 UrlFetchApp 呼叫這個 API：
網址：【API 網址】
說明文件：【貼上文件網址或 API 回應範例】

請寫：
1. 一個函式取得資料，使用 muteHttpExceptions，
   檢查狀態碼不是 200 時丟出清楚的錯誤
2. 用 CacheService 快取結果【時間】，避免太頻繁呼叫
3. 把我需要的欄位【列出欄位】整理後寫入試算表「【工作表名稱】」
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
