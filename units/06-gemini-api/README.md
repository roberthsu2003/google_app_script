# 單元 06：在 Apps Script 中使用 Gemini AI

> 不只是用 AI 寫程式，而是讓你的程式本身具備 AI 能力：摘要、分類、翻譯、擷取資訊。

[← 上一單元](../05-web-app-and-api/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../07-ai-studio-frontend/)

## 學習目標

- 在 Google AI Studio 取得 Gemini API 金鑰
- 安全地保存金鑰（指令碼屬性，不寫在程式碼裡）
- 用 `UrlFetchApp` 呼叫 Gemini API 並取出回覆文字
- 用「結構化輸出（JSON）」讓 AI 回傳程式好處理的資料
- 了解費用、配額、回應時間等限制

## 核心觀念

- **API 金鑰**：等同密碼，絕不能貼到公開的地方或前端網頁
- `PropertiesService`：把金鑰存在指令碼屬性中
- **Gemini API 請求結構**：模型名稱、`contents`、`generationConfig`
- **系統指示（System Instruction）**：設定 AI 的角色與規則
- **結構化輸出**：指定回傳 JSON 格式與欄位
- **把 AI 包成函式**：寫一個 `askGemini(prompt)`，之後所有單元都能重複使用
- **限制**：執行時間上限、免費額度、模型版本會更新（以 AI Studio 上可用的模型為準）

## 實作：AI 自動摘要與分類意見回饋

**情境：** 表單收到大量意見回饋（文字），希望自動整理。

1. 在 AI Studio 建立 API 金鑰，存入指令碼屬性 `GEMINI_API_KEY`
2. 建立共用函式 `askGemini(prompt)`
3. 對每筆回饋：產生一句話摘要、分類（讚美／建議／抱怨／問題）、情緒分數
4. 使用結構化輸出，結果寫回試算表的對應欄位
5. 建立自訂選單「AI 工具 → 分析回饋」
6. （延伸）接上單元 04：表單送出時自動分析，若為「抱怨」立即寄信通知

## AI 提示詞範例

```
請用 Google Apps Script 寫一個呼叫 Gemini API 的共用函式：
1. 金鑰從指令碼屬性 GEMINI_API_KEY 讀取
2. askGemini(prompt) 回傳文字；askGeminiJson(prompt, schema) 回傳解析好的物件
3. 使用 UrlFetchApp 呼叫 generateContent，模型名稱放在常數方便日後更換
4. 加上錯誤處理：金鑰錯誤、配額用盡、回應格式不正確時給出清楚的中文訊息
接著寫 analyzeFeedback()：讀取試算表「回饋」B 欄每一列，
將摘要、分類、情緒分數寫入 C、D、E 欄，已處理過的列跳過。
請加上繁體中文註解。
```

## 規劃中的教材檔案

- `prompts/`：Gemini API 串接、結構化輸出、系統指示提示詞
- `code/gemini.gs`（共用函式，後續單元沿用）、`code/analyze-feedback.gs`
- `exercises/`：自動翻譯欄位、從自由文字擷取姓名電話、產生信件草稿

## 自我檢核

- [ ] 我知道 API 金鑰該存在哪裡、不能放在哪裡
- [ ] 我能呼叫 Gemini 並把結果寫入試算表
- [ ] 我能說明為什麼要用結構化輸出
- [ ] 我知道 AI 回應可能出錯，程式要怎麼防範
