# 單元 05：Web App 與 API 基礎

> 把 Apps Script 部署成網址，讓網頁、LINE、其他程式都能跟它溝通。這是後面串接 AI Studio 與 LINE 的關鍵。

[← 上一單元](../04-triggers-and-forms/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../06-gemini-api/)

## 學習目標

- 理解「前端、後端、API、請求、回應」的基本觀念
- 能將 Apps Script 部署為 Web App，取得網址
- 能用 `doGet` / `doPost` 接收請求、回傳 JSON
- 能用 `UrlFetchApp` 呼叫外部 API
- 理解部署版本與「網址不變的更新方式」

## 核心觀念

- **請求與回應**：瀏覽器／程式送出請求，伺服器回傳資料
- **GET 與 POST**：取資料 vs 送資料
- **JSON**：程式之間交換資料的共通格式，長得像物件
- `doGet(e)` / `doPost(e)`：Web App 的入口函式，`e.parameter`、`e.postData.contents`
- `ContentService`：回傳 JSON
- **部署設定**：執行身分、存取權（誰可以呼叫）
- **管理部署**：修改程式後要「建立新版本」，網址才會更新為新程式
- `UrlFetchApp`：主動呼叫外部 API（例如公開資料、天氣）
- **安全觀念**：網址公開等於任何人都能呼叫；用簡單的密鑰參數保護

## 實作：把試算表變成一個網路 API

**情境：** 有一份商品／活動資料表，希望其他程式可以查詢與新增資料。

1. `doGet`：依參數回傳資料，例如 `?action=list`、`?action=search&keyword=...`
2. `doPost`：接收 JSON，新增一筆資料到試算表
3. 部署為 Web App，用瀏覽器測試 GET
4. 用另一支 Apps Script（或線上工具）測試 POST
5. 加上簡單的 API 金鑰檢查
6. （延伸）用 `UrlFetchApp` 呼叫政府開放資料 API，把結果寫入試算表

## AI 提示詞範例

```
請用 Google Apps Script 把試算表「商品」（欄位：編號 | 名稱 | 價格 | 庫存）做成 Web App API：
1. doGet：action=list 回傳全部商品；action=get&id=xxx 回傳單一商品
2. doPost：接收 JSON {名稱, 價格, 庫存}，自動產生編號並新增
3. 所有回應都是 JSON 格式：{ ok: true/false, data: ..., message: ... }
4. 要求參數 key 必須等於指令碼屬性中的 API_KEY，否則回傳錯誤
5. 說明部署步驟，以及修改程式後如何更新版本但保持網址不變
請加上繁體中文註解。
```

## 規劃中的教材檔案

- `prompts/`：Web App、JSON、UrlFetchApp 提示詞
- `code/sheet-api.gs`、`code/fetch-open-data.gs`
- `exercises/`：新增「修改」與「刪除」功能、串接另一個公開 API

## 自我檢核

- [ ] 我能說明 GET 與 POST 的差別
- [ ] 我看得懂一段 JSON 資料
- [ ] 我能部署 Web App 並在修改後更新版本
- [ ] 我知道 Web App 存取權設定的意義與風險
