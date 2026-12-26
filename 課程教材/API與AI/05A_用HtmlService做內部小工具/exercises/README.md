# 單元 05A 練習題

**練習檔案** ｜ [下載 unit05A-exercise.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit05A-exercise.zip)　答案程式，寫完再打開。

> 先完成本單元實作。答案在 [answers.md](./answers.md)，C2、C3 的完整程式在 [answers-unit05A.gs](./answers-unit05A.gs)。

## A. 觀念題

**A1.** 下列需求適合 HtmlService 還是 ContentService？
(a) 主管用網頁簽核請假　(b) 對外網站讀取產品清單　(c) 自己記錄每日支出

**A2.** 用 HtmlService 做的網頁，一定只有公司內部的人能打開嗎？

**A3.** `/dev` 和 `/exec` 網址有什麼不同？

**A4.** 網頁已經限制數量最少是 1，為什麼 `takeSupply` 還要再檢查一次？

**A5.** 為什麼 `getSheet_` 的名稱要用底線結尾？

## B. 讀程式

閱讀[用品服務程式](../code/01-supply-service.gs)和[完整網頁](../code/index.html)：

**B1.** 庫存剩 1 個，兩個人同時送出，會發生什麼事？

**B2.** 登記失敗時，領用人欄位已經填的文字會不見嗎？

**B3.** 拿掉 `withFailureHandler`，庫存不足時會看到什麼？

## C. 實作

在 `unit05A` 操作。請人工智慧（AI）工具修改後，自己執行 `npx clasp push`，用 `/dev` 網址測試。

**C1.** 庫存低於安全庫存的用品，在網頁的庫存旁顯示紅字「需補貨」。範例資料中應有資料夾和膠帶。

**C2.** 新增 `returnSupply(data)` 歸還用品，把庫存加回去，並在「領用紀錄」留下負數的數量。

**C3.（挑戰）** 不用部署，在試算表的選單加上「用品管理 → 開啟領用登記」，用對話框開啟同一個網頁。

## D. 應用

挑一件部門裡還在用紙本或口頭登記的工作，用[內部小工具提示詞](../prompts/01-internal-tool.md)做成網頁，並說明你選擇的存取範圍。
