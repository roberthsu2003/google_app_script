# 課程資料夾範本

依照[同步指南](../clasp-sync.md)複製範本到 `gas-course`，包含隱藏檔 `.gitignore`。在該資料夾執行 `npm install`，每個 Apps Script 專案使用獨立子資料夾。

| 檔案 | 用途 |
| --- | --- |
| `package.json` | 固定 clasp 版本，並提供 `npm run new` |
| `scripts/new-project.js` | 建立子資料夾、下載專案，並設定使用 `.gs` 副檔名 |
| `AGENTS.md` | AI 工具在這個資料夾要遵守的規則 |
| `.gitignore` | 避免把安裝檔與登入資訊加入版本控制 |

完成後，`gas-course` 應直接看到這些檔案，不能多一層 `clasp-starter` 資料夾。
