# 單元 07：用 Google AI Studio 打造前端介面

> 用一句話描述你想要的畫面，讓 Google AI Studio 生成網頁介面，再接上自己的 Apps Script 後端。

[← 上一單元](../06-gemini-api/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../08-line-messaging-api/)

## 學習目標

- 了解 Google AI Studio 的 Build 模式：用提示詞生成網頁應用程式
- 理解前後端分工：AI Studio 介面負責畫面，Apps Script 負責資料與金鑰
- 讓 AI Studio 產生的介面呼叫單元 05 的 Web App API
- 能用對話方式持續修改介面（版面、欄位、顏色、互動）
- 了解如何分享與部署 AI Studio 產生的應用程式

## 核心觀念

- **前端與後端**：使用者看到的畫面 vs 處理資料的伺服器
- **為什麼不讓前端直接連試算表或 Gemini**：金鑰會外洩；所有機密都留在 Apps Script
- **fetch**：前端呼叫 API 的方式（看得懂即可）
- **跨來源請求（CORS）注意事項**：呼叫 Apps Script Web App 時，POST 請使用 `text/plain` 傳送 JSON 字串，避免瀏覽器的預檢請求失敗
- **API 規格說明**：把「網址、參數、回傳格式」寫清楚交給 AI Studio，它才能正確串接
- **迭代修改**：用對話調整介面，而不是一次要求全部

## 實作：AI 生成網頁介面串接試算表

**情境：** 為單元 05 的活動 API 做一個好看的管理介面。

1. 整理後端 API 規格（網址、action、參數、回傳 JSON 範例）
2. 在 AI Studio Build 模式中，貼上 API 規格與介面需求，生成應用程式
3. 測試：列表載入、搜尋、新增資料，確認試算表同步更新
4. 用對話調整：加入載入中提示、錯誤訊息、手機版排版
5. 分享或部署應用程式，讓別人也能使用
6. （延伸）在後端加入 Gemini 功能（例如「AI 自動產生活動介紹」），前端加一個按鈕呼叫

## AI 提示詞範例（給 AI Studio Build）

```
請建立一個「活動管理」網頁應用程式，使用繁體中文介面。
資料來自我的 Google Apps Script Web App，規格如下：
- 網址：https://script.google.com/macros/s/XXXX/exec
- 取得列表：GET ?action=list（可加 &keyword=關鍵字）
  回傳：{ "ok": true, "data": [ { "編號": "E001", "名稱": "...", "日期": "2027-01-09", "地點": "...", "名額": 30, "已報名": 12, "剩餘名額": 18 } ] }
- 新增活動：POST，body 為 JSON 字串，Content-Type 使用 text/plain
  內容：{ "action": "add", "key": "XXXX", "data": { "名稱": "...", "日期": "2027-04-01", "名額": 30 } }
需求：
1. 卡片式列表顯示所有活動，可依名稱搜尋
2. 有「新增活動」表單，送出後重新載入列表
3. 載入中與錯誤狀態要有清楚提示
4. 手機與電腦都好用
```

## 規劃中的教材檔案

- `prompts/`：API 規格範本、介面需求提示詞、迭代修改提示詞
- `code/backend.gs`：配合前端的 Apps Script 後端
- `exercises/`：改成預約系統介面、加入圖表儀表板、加入 AI 按鈕

## 自我檢核

- [ ] 我能說明前端與後端各自負責什麼
- [ ] 我能寫出一份清楚的 API 規格交給 AI Studio
- [ ] 我知道為什麼金鑰只能放在 Apps Script
- [ ] 前端呼叫失敗時，我能判斷是前端還是後端的問題
