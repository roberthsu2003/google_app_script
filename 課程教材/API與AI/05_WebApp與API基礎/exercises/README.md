# 單元 05 練習題

**練習檔案** ｜ [下載 unit05-exercise.zip](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit05-exercise.zip)　內有答案程式和還原用的 `03-api.gs`，答案寫完再打開。

> 先完成本單元實作（部署活動應用程式介面（API））。答案在 [answers.md](./answers.md)，C 部分完整程式在 [answers-unit05.gs](./answers-unit05.gs)。

## A. 觀念題

**A1.** 下列操作應該用讀取請求（GET）還是提交請求（POST）？
(a) 查詢活動列表　(b) 新增活動　(c) 搜尋關鍵字　(d) 刪除活動

**A2.** API 回傳下列文字，用 `const res = JSON.parse(text)` 解析後，`res.data[1]['剩餘名額']` 是多少？
```json
{
  "ok": true,
  "data": [
    { "編號": "E001", "名額": 30, "已報名": 12, "剩餘名額": 18 },
    { "編號": "E002", "名額": 50, "已報名": 48, "剩餘名額": 2 }
  ]
}
```

**A3.** 為什麼 API 回傳日期前，要先轉成 `yyyy-MM-dd` 的文字？

**A4.** 修改了程式並儲存，但用瀏覽器打開網址，結果還是舊的。為什麼？要怎麼做？

**A5.** 部署時「誰可以存取」選擇「所有人」代表什麼？本單元的 API 為什麼讀取公開、寫入卻要金鑰？

**A6.** 網址 `.../exec?action=get&id=E002` 在 `doGet(e)` 中，`e.parameter` 是什麼？

**A7.** 為什麼要把程式分成 `02-events-service.gs`（資料層）和 `03-api.gs`（入口）兩個檔案？

**A8.** 瀏覽器用 `fetch` 送 POST 給 Apps Script 時，為什麼要用 `Content-Type: text/plain`？

## B. 讀程式

閱讀 [`code/03-api.gs`](../code/03-api.gs) 和 [`code/02-events-service.gs`](../code/02-events-service.gs)：

**B1.** 想新增一個 `GET ?action=stats`，要在哪裡加什麼？
**B2.** `update` 時如果送來 `{ "已報名": 999 }`，會發生什麼事？為什麼？
**B3.** 呼叫 `?action=get`（沒有帶 id）會得到什麼回應？

## C. 實作

操作步驟：

1. 請人工智慧（AI）把新函式寫在 `event-system` 的新檔案，並依題目修改 `03-api.gs`，不執行上傳。
2. 自己執行 `npx clasp push`，再依第 05 章的方法**部署新版本**，用瀏覽器或 [`code/api-tester.html`](../code/api-tester.html) 測試。
3. 對答案前，先刪除自己的練習檔，再複製答案檔到 `event-system`，並依註解修改 `03-api.gs`。
4. 做完全部練習後，用練習檔案的 `03-api.gs` 還原原本的檔案，刪除 `event-system` 中的練習檔與答案檔，再上傳並部署新版本。執行 `setup05` 恢復 6 筆活動。單元 07 會用新的 `03-api.gs` 取代現有檔案，自己的修改不會保留。

**C1.** 新增 `GET ?action=stats`，回傳活動數、總名額、總報名人數、額滿活動的編號。

**C2.** 讓 `list` 支援 `available=true` 參數：只列出還有名額的活動。

**C3.（挑戰）** 新增 `POST` 的 `register` action：指定活動的「已報名」加 1，額滿時回傳錯誤。這個 action **不需要金鑰**（一般人也能報名），其他 POST 仍然需要。

**C4.** `get` 沒有帶 `id` 時，回傳「缺少 id 參數」的錯誤。

**C5.** 新增 `GET ?action=convert&amount=1000&to=USD`：用 `05-fetch-open-data.gs` 的匯率資料，把新台幣換算成外幣。

**C6.** 用 `api-tester.html` 在瀏覽器中完成一次新增 → 修改 → 刪除，並觀察試算表的變化。

## D. 應用

把你自己的一份試算表（通訊錄、庫存、書單……）變成 API：
1. 用 [提示詞 01](../prompts/01-sheet-api.md) 改成你的欄位
2. 部署並用 `api-tester.html` 測試
3. 用 [提示詞 02](../prompts/02-api-spec.md) 整理成 API 規格，**存起來，單元 07 會用到**
