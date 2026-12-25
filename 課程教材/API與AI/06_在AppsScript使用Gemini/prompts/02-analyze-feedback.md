# 提示詞 02：人工智慧（AI）分析回饋（本單元實作）

> 先建立範例回饋資料，並確認 `testGemini()` 可以正常執行。

## 第 1 步：逐筆分析

```
請直接改寫 unit06/03-analyze-feedback.gs，保留原有的常數與函式名稱，
不要另外建立同名函式，不執行上傳。
我已經有一個 Google Apps Script 函式 askGeminiJson(prompt, schema, options)，
會呼叫 Gemini 並依照 JSON Schema 回傳物件，options.system 是系統指示。

工作表「回饋」的欄位：
姓名 | Email | 回饋內容 | AI 摘要 | 分類 | 情緒分數 | 需要回覆 | 分析時間

請寫 analyzeFeedback()：
1. 對每一則「AI 摘要」空白的回饋，呼叫 askGeminiJson 取得：
   摘要（20 字內）、分類（讚美/建議/抱怨/問題，用 enum 限制）、
   情緒分數（1～5 的整數）、需要回覆（布林值）
2. 系統指示說明角色與分類規則，要求只根據回饋內容、不要編造
3. 每分析一筆就寫入試算表（保留進度），
   失敗時寫入「分析失敗：原因」，下次執行會重試
4. 每筆之間等待 4 秒，避免超過免費額度的每分鐘請求數
5. 執行超過 4.5 分鐘就先停止，提示我再執行一次
6. 完成後依分類為「分類」欄上色
請加上繁體中文註解。
```

## 第 2 步：整體報告

```
請新增 generateInsightReport()：把所有回饋編號後一次交給 askGeminiJson，
取得：整體評價、主要優點（陣列）、主要問題（陣列）、
改善建議（陣列）、需優先處理的回饋編號（陣列），
寫入「AI 報告」工作表。
```

📄 參考答案：[`code/03-analyze-feedback.gs`](../code/03-analyze-feedback.gs)
