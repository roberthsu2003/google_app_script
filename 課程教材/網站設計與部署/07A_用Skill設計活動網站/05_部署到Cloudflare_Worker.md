[課程總覽](../../../README.md) › [單元 07A 用 Skill 設計活動網站](./README.md) › 05 部署到 Cloudflare Worker

# 05 部署到 Cloudflare Worker

**本章導覽** ｜ [部署前檢查](#area-1) ｜ [部署並用手機核對](#area-2) ｜ [動手做｜確認正式網站沒有公開規範檔](#area-3)

**練習提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到人工智慧（AI）工具。

```text
網站的本機版本已改好。
請說明只修改 public/index.html 時，
部署到 Cloudflare Worker 前後各要檢查什麼。
說明 clasp push 與 wrangler deploy 分別更新哪個服務。
先在對話中回答，不改檔、不執行指令。
```

**自己核對**　clasp 同步 Apps Script，Wrangler 部署網站與 Worker。這次只改網頁，不需要執行 clasp。

<a id="area-1"></a>

## 部署前檢查

- [ ] 第 04 章的七項檢查與 `npm test` 都通過
- [ ] `public` 中沒有 `DESIGN.md`、備份檔、截圖或金鑰
- [ ] `BASE_URL` 已改回 `/api/events`
- [ ] 已完成單元 07 的遠端 D1 與 Secrets 設定

第一次部署時，先完成[網站操作指南](../../共用資源/event-web/README.md)第 3 節。

<a id="area-2"></a>

## 部署並用手機核對

1. 在 `event-web` 的終端機確認登入帳號。

```sh
npx wrangler whoami
```

2. 核對帳號與 `wrangler.jsonc` 的 `name`，確認會更新自己的測試網站。
3. 執行部署。Worker 程式與 `public` 的檔案會一起更新，已設定的 Secrets 會保留。

```sh
npm run deploy
```

4. 用手機開啟終端機顯示的 HTTPS 網址，重做搜尋、額滿與錯誤密碼測試。
   手機上的搜尋、額滿標示與「需要管理密碼」都應和本機相同。

5. 若仍看到舊畫面，先確認部署網址，再用無痕視窗重新開啟。

<a id="area-3"></a>

## 動手做｜確認正式網站沒有公開規範檔

1. 比較 `event-web` 和 `event-web/public`，判斷哪個資料夾會公開。
2. 在正式網址後面分別加上 `/DESIGN.md` 與 `/api/events?action=list`。
3. 看懂重點：第一個網址應顯示「找不到路徑」，第二個網址應回傳活動資料。看得到設計規範時，把檔案移出 `public`，再部署一次。
4. 將改版前後的手機截圖放進[實作紀錄表](../../共用資源/practice-record.md)，寫下一項有改善的地方。
5. 核對結果：手機能搜尋活動，額滿標示正確，正式網站沒有公開規範檔或備份檔。

**換你試試**　若本機是新版，正式網站仍是舊版，你會先查哪一個指令的結果？

答案：先查 `npm run deploy`。確認它沒有顯示錯誤，而且輸出的網址和你開啟的網址相同。`clasp push` 不會更新網頁。

---

[⬅️ 上一章](./04_套用設計並核對功能.md) ｜ [下一章 ➔](./06_延伸到報名頁與LINE卡片.md)
