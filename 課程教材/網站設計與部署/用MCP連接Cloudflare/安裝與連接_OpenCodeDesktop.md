[課程總覽](../../../README.md) › [Cloudflare MCP](./README.md) › 安裝與連接：OpenCode Desktop

# 安裝與連接：OpenCode Desktop

**本章導覽** ｜ [用提示詞建立 opencode.json](#area-1) ｜ [在 OpenCode Desktop 登入並測試](#area-2)

> 本章為 **OpenCode Desktop 2.x** 專用。使用 Antigravity App 只要完成上一章即可，不需要閱讀本章。

Cloudflare 的模型情境協定（MCP）比 Google Workspace 更簡單：官方只需要一個遠端網址 `https://mcp.cloudflare.com/mcp`，直接支援開放授權（OAuth）自動授權，**不需要自建用戶端，也不用放 `.secret` 金鑰檔**。

> 網路上舊教學可能使用 `observability.mcp.cloudflare.com`、`bindings.mcp.cloudflare.com` 或以 `/sse` 結尾的網址，這些已停用或準備停用。請以 [Cloudflare 官方說明](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/) 為準。

<a id="area-1"></a>

## 用提示詞建立 opencode.json

不用自己手打設定檔。直接貼上提示詞，請 OpenCode Desktop 把 `cloudflare` 加進專案等級的 `opencode.json`。

1. 用 OpenCode Desktop 開啟你的專案資料夾（例如 `gas-course` 或 `workspace-mcp`）。
2. 在新對話貼上下方提示詞：

🎯 **目的**　請 AI 寫好連線設定。登入授權後，就能用對話查詢官方文件和你的帳號狀態。

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
我想在這個專案資料夾設定專案等級的 Cloudflare MCP，
讓我可以用對話查詢官方文件、帳號與線上服務狀態。
OpenCode 支援遠端 MCP 的 User OAuth 自動授權，
請直接依 OpenCode 官方寫法設定 opencode.json。

請在專案根目錄的 opencode.json（保留原本既有設定，
沒有檔案就新建）新增一個遠端 MCP 伺服器：
- 名稱：cloudflare
- 我要查詢的範圍（只給讀取權限）：D1、Worker、User、Account

改完後告訴我怎麼用 opencode mcp auth cloudflare 登入。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」，確認網址為 `https://mcp.cloudflare.com/mcp`，且只開放讀取權限。

> **為什麼這樣寫 Prompt**　寫明「保留原本既有設定、依官方 User OAuth 自動授權、只給讀取權限」，能避免 AI 覆蓋掉先前設好的 `sheets`，也能防止一開始就開過大的寫入權限。

### 完成後的設定應該長什麼樣子

若 `opencode.json` 原本沒有其他設定，內容如下（原本已有 `sheets` 等設定時會保留在 `"servers"` 內）：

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
