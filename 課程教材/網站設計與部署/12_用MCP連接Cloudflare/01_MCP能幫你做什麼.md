[課程總覽](../../../README.md) › [單元 12（選修） 用模型情境協定（MCP）連接 Cloudflare](./README.md) › 01 用模型情境協定（MCP）連接 Cloudflare

# 01 用模型情境協定（MCP）連接 Cloudflare

**本章導覽** ｜ [Wrangler 和 MCP 怎麼分工](#area-1) ｜ [哪些手動操作可以交給 AI](#area-2) ｜ [加入伺服器並登入](#login) ｜ [核對帳號](#account)

你要替同事做一個活動報名網站。先確認連到練習帳號，避免把測試網站放到公司帳號。連接 Cloudflare 的 MCP 後，可以用說的請人工智慧（AI）幫你查看，有些操作也能由它代勞。

**模型情境協定（MCP）** 是讓 AI 工具連接外部服務的共同標準。Cloudflare 已經準備好一個官方的 MCP 伺服器（Server），你不用寫程式，只要在 AI 工具加入網址並用開放授權（OAuth）登入。Wrangler 是在終端機（Terminal）輸入指令來操作 Cloudflare 的工具。

<a id="area-1"></a>

## Wrangler 和 MCP 怎麼分工

![AI 工具用 Wrangler 把電腦裡的檔案部署上線，用 MCP 查詢 Cloudflare 線上的 Worker、記錄與 D1](../../共用資源/diagrams/cloudflare-mcp.svg)

| | Wrangler | Cloudflare MCP |
| --- | --- | --- |
| 在哪裡執行 | 你的電腦 | Cloudflare 線上 |
| 看得到 | 專案資料夾裡的檔案 | 帳號裡的 Worker、執行記錄、D1 等 |
| 適合 | 測試、部署、設定機密 | 查詢狀態、找出錯誤 |
| 能不能重做一次 | 可以，設定都寫在檔案裡 | 每次對話的步驟可能不同，要核對 |

AI 工具本來就能執行 `npx wrangler …`。有了 MCP，它不用專案資料夾，也能直接向 Cloudflare 詢問線上的狀況。

<a id="area-2"></a>

## 哪些手動操作可以交給 AI

| 原本手動做的事 | MCP 做得到嗎 | 本單元的做法 |
| --- | :---: | --- |
| 看有哪些 Worker、查執行記錄 | 可以 | 交給 AI，只需要讀取權限 |
| 查 D1 的資料 | 可以 | 只用虛構資料，因為內容會傳給 AI |
| 建立 D1 資料庫和資料表 | 可以 | 第 06 章練習，先看計畫再同意 |
| 部署網站 | 可以，但步驟複雜 | 用 `npm run deploy`，它會依設定檔打包整個專案 |
| 設定密碼等機密 | 可以 | 自己用 `npx wrangler secret put`，否則要把密碼告訴 AI |
| 刪除 Worker 或資料庫 | 可以 | 自己執行，刪錯會影響正在使用的網站 |
| 修改電腦裡的檔案、執行 `npm run dev` | 不行 | MCP 只管線上，這些由 AI 工具在你的電腦上做 |
| `clasp push`、部署 Apps Script | 不行 | 那是 Google 的服務 |

判斷的原則是：**查詢交給 AI，會改變線上的動作先看過再同意，密碼和刪除自己來**。

**替三件工作選擇做法**

**練習提示詞**　這段提示詞（Prompt）請 AI 工具比較做法。只看回答，還不用連接帳號。

```text
我有一個放在 Cloudflare 的網站，
正在學用 Wrangler 部署。
聽說現在可以讓 AI 透過 MCP 連到 Cloudflare。

這三件事，各自適合用 MCP、Wrangler，
還是我自己動手？請告訴我原因：
1. 同事說網站昨天下午打不開，我想知道發生什麼事
2. 我改好了網頁，要讓大家看到新版本
3. 我要更換管理密碼

用說的就好，不要使用工具，
不要連接我的帳號，也不要改檔案。
```

**自己核對**　第 1 件適合 MCP，只要讀取記錄。第 2 件適合 Wrangler，因為檔案在你的電腦。第 3 件自己執行 `npx wrangler secret put`，密碼不要告訴 AI。

1. 先自己選一次，再貼上提示詞比較。
2. 追問：「第 1 件事需要修改權限嗎？」答案是不需要，讀取就夠了。

**換你試試**　AI 說「網站的程式有錯，我直接幫你改好線上的版本」，你會怎麼做？

答案：先不要同意。直接改線上，電腦裡的檔案還是舊的，下次部署就會蓋掉。請它告訴你原因，改電腦裡的檔案，再自己部署。

<a id="login"></a>

## 動手做｜加入伺服器並登入

Cloudflare 官方只要加入一個 MCP 伺服器，就能使用全部功能：

| 項目 | 填入的內容 |
| --- | --- |
| 名稱 | `cloudflare` |
| 網址 | `https://mcp.cloudflare.com/mcp` |
| 傳輸方式 | HTTP，或 Streamable HTTP |

不用建立用戶端，也不用填金鑰。連線時會開啟 Cloudflare 的登入頁，由你授權。

> 網路上的教學可能使用 `observability.mcp.cloudflare.com`、`bindings.mcp.cloudflare.com` 等網址，或以 `/sse` 結尾。這些已經停用或準備停用，請以[官方說明](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/)的網址為準。

**練習提示詞**　每種 AI 工具加入 MCP 的位置不同，先問它怎麼設定。把【】換成你使用的工具名稱。

```text
我想在【你使用的 AI 工具】加入
Cloudflare 官方的遠端 MCP 伺服器：
https://mcp.cloudflare.com/mcp
名稱用 cloudflare，登入方式是 OAuth。

請告訴我要在哪裡設定、填什麼內容，
以及設定好後怎麼登入。
如果這個工具不支援，也請直接告訴我。

請依照官方文件回答，並附上網址。
用說的就好，不要幫我修改設定檔，
我會自己設定。
```

**自己核對**　回答的網址要和上表完全相同，而且沒有請你貼上密碼或金鑰。說明和工具的官方文件不同時，以官方文件為準。

1. 依說明加入伺服器，再按登入或授權。
2. 瀏覽器開啟 Cloudflare，登入你的帳號。
3. 核對畫面上的應用程式是 Cloudflare 的 MCP，並選擇放練習網站的帳號。
4. 在「Additional access」按 `Edit Permissions`，選 **`Read only`**，只給讀取權限。
5. 按 `Authorize`，回到 AI 工具。伺服器應顯示已連線。

| 看到的狀況 | 處理方法 |
| --- | --- |
| 沒有開啟登入頁 | 在 AI 工具的 MCP 設定找登入或重新連線的按鈕 |
| 選不到帳號 | 公司帳號可能限制外部應用程式，請問管理員，或改用自己的帳號 |
| 畫面和步驟不同 | 對照[官方的授權說明](https://developers.cloudflare.com/fundamentals/oauth/authorizing-an-application/)，原則是只選讀取 |

> 讀取權限也看得到 D1 的內容和 Worker 的程式。帳號裡有真實客戶資料時，改用另一個練習帳號。

<a id="account"></a>

## 確認連到自己的帳號

開啟新對話，貼上：

```text
我剛接好 Cloudflare 的 MCP，想確認有沒有連對。
請用 cloudflare 的工具告訴我：
1. 現在登入的是哪一個帳號
2. 你有哪些工具可以用，各用一句話說明
3. 用 whoami 查詢帳號，並用 docs 找到 Pages 部署文件。

只要查詢就好，不要新增、修改或刪除任何東西。
```

✅ **檢查**　對照 Cloudflare 後台的帳號名稱與識別碼，再打開官方文件核對。帳號裡還沒有網站也能完成。

工具通常有四個：

| 工具 | 用途 | 會不會碰到你的帳號 |
| --- | --- | :---: |
| `docs` | 查 Cloudflare 的官方文件 | 不會 |
| `whoami` | 看目前登入的是誰 | 只讀取 |
| `search` | 查有哪些功能可以使用 | 不會 |
| `execute` | 真正向 Cloudflare 送出要求 | **會** |

AI 要做事時，會先用 `search` 找到方法，再用 `execute` 執行。按同意之前，主要看 `execute` 的內容：

| `execute` 裡的文字 | 意思 |
| --- | --- |
| `GET` | 只讀取 |
| `POST`，結尾是 `/telemetry/query` | 查詢記錄，不會修改 |
| `POST`，結尾是 `/query` 或 `/raw`，內容是 `SELECT` | 查詢 D1，不會修改 |
| 其他的 `POST`、`PUT`、`PATCH` | 新增或修改，先停下來看清楚 |
| `DELETE` | 刪除，拒絕 |

看不懂時先不要同意，請 AI 用一句話說明這次會讀取或改變什麼。

**換你試試**　請 AI 只用 `docs` 查詢如何預覽 Pages。核對答案有 `wrangler pages dev`，且沒有執行指令。

---

[下一章 ➔](./02_準備練習用的Worker.md)
