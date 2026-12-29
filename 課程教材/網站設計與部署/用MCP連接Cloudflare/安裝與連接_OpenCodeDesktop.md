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

**練習提示詞**　在 OpenCode Desktop 工具的新對話中使用。

```text
我想在這個專案資料夾設定專案等級的 Cloudflare MCP，
讓我可以用對話查詢官方文件、帳號與線上服務狀態。
OpenCode 支援遠端 MCP 的 User OAuth 自動授權，
請直接依 OpenCode 官方寫法設定 opencode.json，
不要另外寫登入腳本，也不要跟我索取金鑰。

請在專案根目錄的 opencode.json（保留原本既有設定，
沒有檔案就新建）新增一個遠端 MCP 伺服器：
- 名稱：cloudflare
- 網址：https://mcp.cloudflare.com/mcp
- 不需要填金鑰或用戶端 ID，直接使用自動授權

改完後告訴我要去哪裡登入。
```

**自己核對**　對照下方「完成後的設定應該長什麼樣子」，確認網址為 `https://mcp.cloudflare.com/mcp`，且沒有要求填寫金鑰。

### 完成後的設定應該長什麼樣子

若 `opencode.json` 原本沒有其他設定，內容如下（原本已有 `sheets` 等設定時會保留在 `"servers"` 內）：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "cloudflare": {
        "type": "remote",
        "url": "https://mcp.cloudflare.com/mcp"
      }
    }
  }
}
```

<a id="area-2"></a>

## 在 OpenCode Desktop 登入並測試

1. 在 OpenCode Desktop 點右上角 **「擴充功能」** → **「MCP」** → **「管理 MCP 伺服器」**。
2. 開啟 `cloudflare` 的開關，瀏覽器會開啟 Cloudflare 授權頁。
3. 登入 Cloudflare 練習帳號，在「Additional access」按 `Edit Permissions` 選擇 **`Read only`**（只給讀取權限），再按 `Authorize`。
4. 回到清單確認 `cloudflare` 左側亮起 **綠燈**。點右側 `...` 若看到 `Sign out`，就代表已登入成功。

> 不同版本的介面或欄位若有調整，以 [OpenCode 官方設定說明](https://opencode.ai/docs/mcp-servers/) 為準。即使只開讀取權限，也看得到 Worker 程式與 D1 資料，請使用練習帳號。

**換你試試**　開啟新對話，請 OpenCode Desktop 用 `whoami` 查出目前登入的 Cloudflare 帳號，再用 `docs` 查詢如何在本機預覽 Pages（回覆應包含 `wrangler pages dev`）。

[⬅️ 上一章](./安裝與連接_Antigravity外掛程式.md)
