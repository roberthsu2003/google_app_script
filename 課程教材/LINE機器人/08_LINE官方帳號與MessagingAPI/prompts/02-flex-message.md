# 提示詞 02：設計卡片訊息（Flex Message）

## 方法 1：用官方模擬器設計

1. 打開 [Flex Message Simulator](https://developers.line.biz/flex-simulator/)
2. 從範本開始，拖拉調整版面
3. 右上角「View as JSON」複製 JavaScript 物件表示法（JSON）
4. 請人工智慧（AI）改成函式：

```
下面是我在 LINE Flex Message Simulator 設計的卡片 JSON。
請把它改成 Google Apps Script 函式 eventBubble(e)，
其中的文字改用活動物件 e 的欄位（名稱、日期、地點、說明、剩餘名額），
說明是空的時候顯示「（尚無說明）」，避免出現空字串（LINE 不允許空的 text）。

【貼上 JSON】
```

## 方法 2：直接描述

```
請用 LINE Flex Message 設計一張【用途，例如：報名成功通知】卡片，
回傳 Google Apps Script 的物件：
- 頂部：【顏色】底色、白字標題「【標題】」
- 內容：【列出要顯示的欄位】
- 底部：一個按鈕「【文字】」，按下後【傳出文字 / 開啟網址】
altText 要有意義的文字。
請遵守 Flex Message 的規則（按鈕文字最多 20 字、text 不能是空字串）。
```

> 💡 Flex Message 出錯時，LINE 會回傳 400 錯誤，訊息中會指出哪個欄位有問題。把錯誤訊息貼給 AI 修正。
