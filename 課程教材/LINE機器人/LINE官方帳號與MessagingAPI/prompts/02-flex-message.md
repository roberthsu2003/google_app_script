# 提示詞 02：設計卡片訊息（Flex Message）

## 方法 1：用官方模擬器設計

1. 打開 [Flex Message Simulator](https://developers.line.biz/flex-simulator/)
2. 從範本開始，拖拉調整版面
3. 右上角「View as JSON」複製 JavaScript 物件表示法（JSON）
4. 請人工智慧（AI）改成函式：

🎯 **目的**　把設計好的卡片變成函式。給它不同的便當，就會產生不同內容的卡片。

```text
我在 LINE 的 Flex Message Simulator
設計好一張便當卡片，JSON 貼在最下面。

請幫我改成 Google Apps Script 的函式
menuBubble(m)，m 是一個便當，
欄位有代號、品名、說明、價格。
卡片上的文字，請換成這個便當的資料。

有些便當沒有寫說明，請顯示「（尚無說明）」，
因為 LINE 不允許空白的文字。

【貼上 JSON】
```

## 方法 2：直接描述

🎯 **目的**　不會用設計工具時，直接描述想要的樣子，請 AI 產生 LINE 可以使用的卡片。

```text
我想做一張 LINE 卡片（Flex Message），
用來【用途，例如：通知同事訂餐成功】。

我想像的樣子是：
- 最上面是【顏色】底色，白字寫「【標題】」
- 中間顯示【要顯示的欄位】
- 最下面有一個按鈕「【按鈕文字】」，
  按下去會【傳出文字／開啟網址】

請幫我寫成 Google Apps Script 的物件，
並注意 LINE 的規定：
- 按鈕文字最多 20 個字
- 每個文字都不能是空白
- altText 要寫有意義的話，
  通知列和聊天列表會顯示它
```

> 💡 Flex Message 出錯時，LINE 會回傳 400 錯誤，訊息中會指出哪個欄位有問題。把錯誤訊息貼給 AI 修正。
