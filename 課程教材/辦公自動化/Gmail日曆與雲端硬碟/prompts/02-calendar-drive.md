# 提示詞 02：日曆與雲端硬碟

> 這兩段提示詞用來在**新專案**做出自己的版本。`unit03` 已有同名函式，在 `unit03` 使用時，請加一句「直接修改原有函式，不要重複定義」。

## 從試算表建立日曆活動

```text
公司的活動都記在試算表，
我還要再一場一場輸入到 Google 日曆，很花時間。

「活動」工作表的欄位是：
活動名稱 | 開始 | 結束 | 地點 | 說明 | 事件ID
開始和結束都有日期和時間。

請用 Google Apps Script 幫我寫兩個函式：
1. createEventsFromSheet()
   把每一列建立到我的預設日曆，
   再把事件的 ID 寫回「事件ID」欄。
   已經有事件 ID 的就跳過，才不會重複建立
2. deleteSheetEvents()
   照「事件ID」刪掉剛才建立的活動，
   再把這一欄清空。
   日曆上的其他活動都不要動到

請加上繁體中文註解。
```

📄 參考答案：[`code/04-calendar.gs`](../code/04-calendar.gs)

## 整理雲端硬碟

```text
我的雲端硬碟有個資料夾，檔案越放越多，
想依建立的月份分開放，比較好找。

請用 Google Apps Script 幫我寫兩個函式：
1. getOrCreateFolder(name, parent)
   找出這個名稱的資料夾，沒有的話就建立一個。
   沒有給 parent 時，放在雲端硬碟的最外層
2. organizeByMonth(folderName)
   把這個資料夾裡的檔案，照建立的年月（yyyy-MM）
   移到對應的子資料夾

只要移動檔案，不要刪除，也不要改分享設定。

也請告訴我，為什麼 DriveApp 要用
hasNext() 和 next() 來拿檔案。
```

📄 參考答案：[`code/05-drive.gs`](../code/05-drive.gs)
