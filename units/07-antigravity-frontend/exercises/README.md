# 單元 07 練習題

> 先完成本單元實作 A（公開活動網站）。答案在 [answers.md](./answers.md)。
> Antigravity App 每次產生的介面都不同，C 部分沒有標準答案，請依「檢查重點」確認。

## A. 觀念題

**A1.** 在本單元的架構中，下列工作分別由誰負責：網頁前端、Cloudflare Worker、Apps Script、試算表？
(a) 顯示活動卡片　(b) 保存活動資料　(c) 保存 Apps Script 的應用程式介面（API）金鑰並代為送出寫入請求　(d) 呼叫 Gemini 產生活動介紹　(e) 檢查名額是否為正整數

**A2.** 為什麼 Gemini 金鑰和 Apps Script 的 API 金鑰都不能放在前端程式碼中？

**A3.** 網頁顯示「讀取失敗」，但用瀏覽器直接打開 `BASE_URL?action=list` 是正常的 JavaScript 物件表示法（JSON）。問題比較可能在前端還是後端？下一步要檢查什麼？

**A4.** 修改了 Apps Script（新增 `stats` action），網頁呼叫 `stats` 卻得到「不支援的 GET action」。為什麼？

**A5.** 為什麼瀏覽器送提交請求（POST）到 Apps Script 要用 `Content-Type: text/plain`？由 Cloudflare Worker轉送時也有這個限制嗎？

**A6.** 管理者從網站產生活動介紹時，Gemini 用量計入哪個專案？

**A7.** 為什麼建議「一次只要求 AI 改一件事」？

**A8.** 寫給 Antigravity App 的 API 規格中，為什麼要附上 JSON 回應範例？

## B. 讀規格

使用 [提示詞 01](../prompts/01-api-spec.md) 的規格回答：

**B1.** 要顯示「E002」的剩餘名額，前端要呼叫哪個網址？從回應的哪個欄位取得？
**B2.** 寫出把 E004 的名額改成 50 的 POST 內容（另外說明管理標頭）。
**B3.** 前端收到 `{"ok":false,"error":"找不到活動：E099"}`，Worker 轉送 Google Apps Script（GAS）業務錯誤時 HTTP 狀態碼是多少？前端應該怎麼判斷這是失敗？

## C. 實作

**C1.** 外觀：改成你喜歡的品牌色，並加入深色模式切換。

**C2.** 詳細資訊：點擊活動卡片時，用彈出視窗顯示完整資訊（呼叫 `get`）。

**C3.** 儀表板：用 `stats` 做出各活動報名率的長條圖，報名率 90% 以上用紅色。

**C4.** 排序與狀態：依日期、剩餘名額、報名率排序；日期已過的活動顯示「已結束」。

**C5.** 用單元 05 練習 D 中你自己的 API，在 Antigravity App 做出另一個應用程式。

**C6.** 發布：把應用程式發布（或分享），請一位朋友用手機打開並回饋意見。

**C7.（挑戰）** 完成單元 05 練習題 C3 的 `register` API，在 Antigravity App 加上「報名」按鈕。

## D. 自由創作

用本單元的流程（後端 API → 規格 → Antigravity App → 迭代 → 發布），做一個你自己想要的應用程式，例如：
- 社團成員名冊與點名系統
- 小店菜單與每日特餐展示
- 圖書借閱查詢
