[課程總覽](../../../README.md) › [Cloudflare MCP](./README.md) › 安裝與連接：OpenCode Desktop

# 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [用提示詞建立連線設定](#area-1) ｜ [在 OpenCode Desktop 登入並測試](#area-2)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 只要完成上一章即可，不需要閱讀本章。

Cloudflare 的模型情境協定（MCP）比 Google Workspace 更簡單：官方只需要一個遠端網址 `https://mcp.cloudflare.com/mcp`，而且會自動完成用戶端註冊（Client Registration）。你只要在瀏覽器完成開放授權（OAuth），**不用自己註冊用戶端，也不用放 `.secret` 金鑰檔**。

> 網路上舊教學可能使用 `observability.mcp.cloudflare.com`、`bindings.mcp.cloudflare.com` 或以 `/sse` 結尾的網址，這些已停用或準備停用。請以 [Cloudflare 官方說明](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/) 為準。

<a id="area-1"></a>

## 用提示詞建立連線設定

不用自己手打設定檔，也不用背設定的寫法。只要告訴 AI 三件事，它就會把設定寫進專案的 `.opencode/opencode.jsonc`：

1. **你用什麼工具**　OpenCode Desktop 2.x。每個工具的設定寫法不同，要先說清楚。
2. **要連什麼**　Cloudflare 官方的 MCP，只在這個專案使用。
3. **可以做什麼**　只能讀取，不能修改或刪除。

以後在家裡連線，記得這三件事就能自己寫提示詞。

1. 用 OpenCode Desktop 開啟你的專案資料夾（例如 `gas-course` 或 `workspace-mcp`）。
2. 在新對話貼上下方提示詞：

🎯 **目的**　請 AI 寫好連線設定。登入授權後，就能用對話查詢官方文件和你的帳號狀態。

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
我用的是 OpenCode Desktop 2.x。
幫我連上 Cloudflare 官方的 MCP，名稱叫 cloudflare，
只在這個專案使用，原本的設定不要動。

我要用對話查詢官方文件、帳號、Worker 和 D1，
只要能讀取，不要給修改或刪除的權限。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」。

- [ ] 名稱是 `cloudflare`，`url` 是 `https://mcp.cloudflare.com/mcp`。
- [ ] `scope` 裡只有讀取（`read`）權限，沒有 `write`。
- [ ] 原本的設定（例如 `google-sheets`）還在。

`scope` 的項目多幾個或少幾個沒有關係，登入時還能調整。上面三項有不一樣的，就把下方的參考內容貼給 AI，請它照著修正。

> **為什麼這樣寫提示詞（Prompt）**　先說「原本的設定不要動」，AI 就不會改掉先前設好的 `google-sheets`。寫明只要讀取，可以避免一開始就開放修改權限。名稱固定用 `cloudflare`，因為下一段的登入指令會用到。

### 完成後的設定應該長什麼樣子

![專案資料夾的 .opencode/opencode.jsonc 新增 cloudflare 一段，原本的 google-sheets 維持不變，不需要 .secret 資料夾](./images/01-project-files.svg)

若 `opencode.jsonc` 原本沒有其他設定，參考內容如下（原本已有 `google-sheets` 等設定時會保留在 `"servers"` 內）：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "cloudflare": {
        "type": "remote",
        "url": "https://mcp.cloudflare.com/mcp",
        "oauth": {
          "scope": "user:read account:read workers-scripts.read"
        }
      }
    }
  }
}
```

> 實際的權限名稱若隨 Cloudflare 更新而不同，或需要補上 D1 的讀取權限，也可以在授權畫面直接勾選。

### 權限範圍（`scope`）的四種選擇方式

| 選項 | 說明 | 適合誰 |
| --- | --- | --- |
| `Minimal` | 最小權限，只看基本帳號資訊 | 只想確認帳號連線 |
| `Read only` | 唯讀，可查詢服務但不能修改 | 本課程建議 |
| `Full access` | 完整權限，可修改與刪除 | 不建議初學者使用 |
| 自行選擇 | 在 `oauth.scope` 指定項目，或在授權畫面點 `Edit Permissions` 勾選 | 只想開放 D1、Worker、User、Account 等指定項目 |

<a id="area-2"></a>

## 在 OpenCode Desktop 登入並測試

1. 在專案資料夾打開終端機（Terminal），執行以下指令開啟授權流程：

```sh
opencode mcp auth cloudflare
```

2. 瀏覽器開啟 Cloudflare 授權頁後，登入 Cloudflare 練習帳號。
3. 在授權畫面核對權限範圍（可選 `Minimal`、`Read only`、`Full access`，或點 `Edit Permissions` 自行勾選需要的讀取項目），確認只開放查詢權限後按 `Authorize`。
4. 回到 OpenCode Desktop，點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**，確認 `cloudflare` 左側亮起 **綠燈**。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。即使只開讀取權限，也看得到 Worker 程式與 D1 資料，請使用練習帳號。

**換你試試**　開啟新對話，請 OpenCode Desktop 用 `whoami` 查出目前登入的 Cloudflare 帳號，再用 `docs` 查詢如何在本機預覽 Pages（回覆應包含 `wrangler pages dev`）。

[⬅️ 上一章](./安裝與連接_Antigravity外掛程式.md)
