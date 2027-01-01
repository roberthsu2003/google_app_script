# 「LINE 訂便當」參考程式

[回單元總覽](../README.md)

這些是完成檔。程式由你依各章的提示詞請 AI 寫，做不出來或想比較寫法時再打開。同一個函式只能有一份，使用完成檔時，先刪除自己的同名程式，再放進專案的 `gs` 資料夾。

放在 `lunch/gas/gs`，在 `lunch/gas` 用 clasp 上傳：

- [`00-line-setup.gs`](./00-line-setup.gs)
- [`01-line.gs`](./01-line.gs)
- [`02-webhook.gs`](./02-webhook.gs)
- [`03-web-app.gs`](./03-web-app.gs)
- [`04-bot-commands.gs`](./04-bot-commands.gs)
- [`05-flex.gs`](./05-flex.gs)
- [`06-users.gs`](./06-users.gs)
- [`07-lunch-remind.gs`](./07-lunch-remind.gs)
- [`08-lunch-service.gs`](./08-lunch-service.gs)

〈用 Wrangler 部署 LINE 入口〉放在 `lunch/worker`，用 Wrangler 部署：

- [LINE 入口：`src/index.js`](./worker/src/index.js)
- [測試：`test/worker.test.js`](./worker/test/worker.test.js)

下列是課堂練習的參考程式，做到〈課堂練習〉再複製需要的檔案。

- [練習 A：`21-announcement.gs`](./practice/21-announcement.gs)
- [練習 B：`22-extension.gs`](./practice/22-extension.gs)
- [練習 C：`23-morning.gs`](./practice/23-morning.gs)
