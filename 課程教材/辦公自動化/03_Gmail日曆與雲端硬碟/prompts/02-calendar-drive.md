# 提示詞 02：日曆與雲端硬碟

> 這兩段提示詞用來在**新專案**做出自己的版本。`unit03` 已有同名函式，在 `unit03` 使用時，請加一句「直接修改原有函式，不要重複定義」。

## 從試算表建立日曆活動

```
我的 Google 試算表有工作表「活動」：
活動名稱 | 開始 | 結束 | 地點 | 說明 | 事件ID
（開始、結束是日期時間格式）

請用 Google Apps Script 寫：
1. createEventsFromSheet()：把每一列建立到我的預設日曆，
   建立後把事件 ID 寫回「事件ID」欄；已經有事件 ID 的列跳過，避免重複建立
2. deleteSheetEvents()：依照「事件ID」欄刪除建立過的活動，並清空該欄
請加上繁體中文註解。
```

📄 參考答案：[`code/04-calendar.gs`](../code/04-calendar.gs)

## 整理雲端硬碟

```
請用 Google Apps Script 寫：
1. getOrCreateFolder(name, parent)：取得資料夾，不存在就建立；
   parent 省略時為根目錄
2. organizeByMonth(folderName)：把指定資料夾中的檔案，依建立年月（yyyy-MM）
   移到對應的子資料夾
請說明為什麼 DriveApp 要用 hasNext() / next() 取出檔案。
```

📄 參考答案：[`code/05-drive.gs`](../code/05-drive.gs)
