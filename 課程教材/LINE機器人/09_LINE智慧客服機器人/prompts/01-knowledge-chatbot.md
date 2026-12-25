# 提示詞 01：依據知識庫回答的人工智慧（AI）客服

> 本單元的程式已完整提供在 `code/`。這些提示詞用來：請 AI 解釋程式、寫出自己的版本，或改成你自己的主題。
> 專案中已有同名函式。寫自己的版本時，請 AI 把函式名稱加上 `09` 結尾並放在新檔案，避免重複定義。

## 第 1 步：讀取知識庫

```
我有一個「知識庫」工作表，欄位是：類別 | 問題 | 答案。
另外已經有 listEvents() 函式，
回傳活動陣列（編號、名稱、日期、地點、剩餘名額、說明）。
請用 Google Apps Script 寫 getKnowledgeText()，
把常見問答整理成「Q：…\nA：…」，
活動整理成一行一個「編號｜名稱｜日期｜地點｜剩餘名額｜說明」，
合併成一段文字回傳。
每次呼叫都重新讀取，讓管理者修改後立即生效。
```

## 第 2 步：AI 客服函式

```
我已經有：
- askGeminiJson(prompt, schema, options)：
  options 支援 system（系統指示）與 history（[{role:'user'|'model', text}]）
- getKnowledgeText()：知識庫文字

請寫 askChatbot(userId, question)：
1. 系統指示：你是「【名稱】」的客服，
   告訴 AI 今天的日期，
   只能根據知識庫回答，找不到就把「需要真人」設為 true；
   繁體中文、不超過 150 字、不使用 Markdown；只回答相關問題
2. 用結構化輸出回傳 { 回答, 意圖, 需要真人 }，意圖從【列出意圖】中選一個
3. 模擬帳號立即記住草稿，實際帳號只在真人回覆送出後記住最終內容。
   用 CacheService 依 userId 保存最近 5 輪對話，30 分鐘後過期，作為 history
請加上繁體中文註解。
```

## 第 3 步：接上 LINE

```
我已經有 lineReply、linePush、lineLoading(userId, 秒數)、
textMessage(text, quickReplies) 與 askChatbot。
請寫 handleAiMessage(event, text)：
1. 只有非 TEST 訊息才呼叫 lineLoading 顯示輸入中動畫
2. 呼叫 askChatbot；發生錯誤時，回覆友善的錯誤訊息，不能沒有反應
3. replyToken 為 TEST 時略過動畫及推播，只記錄並印出草稿。
   實際訊息只回覆固定收件通知，replyToken 失效才改用 push
4. 把時間、userId、問題、意圖、回答、是否需要真人寫入「對話紀錄」工作表
5. 實際訊息一律標成待處理，僅由管理員核對草稿後填寫真人回覆並手動送出。
   推播通知管理員（指令碼屬性 ADMIN_USER_ID）
```

## 改成你自己的主題

```
我要把這個 AI 客服改成【店家 / 班級 / 社團】使用。
情境：【描述，例如：一家早午餐店，提供內用、外帶，週一公休】
請幫我：
1. 寫 15 則「知識庫」的問答（類別 | 問題 | 答案），涵蓋使用者最常問的問題
2. 修改系統指示中的角色、語氣與回答規則
3. 列出適合的意圖分類
```
