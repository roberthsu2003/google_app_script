[課程總覽](../../../README.md) › [單元 05 Web App 與 API 基礎](./README.md) › 07 UrlFetchApp：主動呼叫其他 API

# 07 UrlFetchApp：主動呼叫其他應用程式介面（API）

**本章導覽** ｜ [延伸實作：匯率](#area-1) ｜ [驗算匯率換算方向](#area-2)

**練習提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到人工智慧（AI）工具。

```text
請用固定的測試匯率示範 fetchRates、快取和 updateRateSheet 的分工。
先寫純計算函式，已知 1 元台幣可換 0.025 單位外幣，
算出 1 單位外幣等於幾元台幣，再處理匯率為零或空白，不向外部服務送請求。
先在對話中給出範例與檢查方式，不改檔、不執行指令。
程式請加繁體中文註解，說明輸入、處理和輸出。
```

**自己核對**　正常結果是 40，無效匯率要顯示提示。改用 0.05 的匯率應得 20。

`doGet` / `doPost` 是「別人呼叫我」；`UrlFetchApp` 是「我呼叫別人」。

```javascript
const res = UrlFetchApp.fetch(網址, {
  method: 'post',
  contentType: 'text/plain;charset=utf-8',
  payload: JSON.stringify(資料),
  muteHttpExceptions: true,   // 錯誤時不要直接中斷，讓我們自己處理
});
res.getResponseCode();         // 狀態碼：200 成功
JSON.parse(res.getContentText()); // 回應內容
```

<a id="area-1"></a>

## 延伸實作：匯率

1. 在編輯器點選 [`05-fetch-open-data.gs`](./code/05-fetch-open-data.gs)，執行 `updateRateSheet`。
2. 執行記錄應顯示「匯率已更新」。
3. 打開「匯率」工作表，應有美元、日圓、歐元、韓元、人民幣、港幣共 6 筆。數字會依當天匯率改變，美元應大於 1，日圓與韓元應小於 1。
4. 再執行一次，執行記錄應多出「使用快取資料」，代表這次沒有連線到外部。

想換一個資料來源時，使用[外部 API 提示詞](./prompts/03-call-external-api.md)。

程式中示範了兩個好習慣：

1. **檢查狀態碼**：不是 200 就丟出清楚的錯誤
2. **快取**：`CacheService` 把結果存 6 小時，重複呼叫不用每次都連外部

> 單元 06 會用同樣的方式呼叫 **Gemini API**，單元 08 用它呼叫 **LINE Messaging API**。

<a id="area-2"></a>

## 動手做｜驗算匯率換算方向

1. 比較「一元台幣可換多少外幣」和報表的欄名，確認兩者的換算方向。
2. 把下方提示詞貼到 AI 工具。改好後檢查差異，自行執行 `npx clasp push`，再到編輯器測試。

   ```text
   閱讀 event-system 的 updateRateSheet。
   新增 rateCheck05，用假設匯率 0.025 測試換算，
   加入零值檢查，不連線、不寫表。
   ```

3. 看懂重點：用 1 除以原匯率取得反向價格，除之前要檢查分母。
4. 執行 `rateCheck05`，依序用 0.025、0、0.05 測試。若程式一次只測一個數字，每次修改後都要重新上傳。
5. 核對結果：輸出依序為 40、無效匯率提示、20。

**換你試試**　報表若要顯示 100 單位外幣等於多少台幣，該改哪一步？

答案：把換算結果乘以 100，也就是 `100 / rate`，並把欄名改成「100 外幣 = ? 新台幣」。用 0.025 驗算，結果應是 4000。

---

[⬅️ 上一章](./06_安全觀念.md) ｜ [下一章 ➔](./08_課堂練習.md)
