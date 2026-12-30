# design_md：產生設計規範

這個技能（Skill）協助人工智慧（AI）產生設計規範 `DESIGN.md`。檔案上層用 YAML 記錄顏色、字型與間距，下層用文字說明使用方式。

## 安裝

把整個 `design_md` 資料夾（含 `references`）複製到 `gas-course/.agents/skills/`，再在 AI 工具開啟新對話。

## 使用

只寫設計風格時，Skill 預設用風格名稱命名檔案。本課程固定使用 `DESIGN.md`，請在提示詞中指定檔名。

🎯 **目的**　替報名網站產生一份設計規範，之後請 AI 修改網頁時，顏色和樣式都能保持一致。

```text
/design_md 請以「公共服務風」為公司內部活動報名網站建立設計規範。
使用者多半在手機上查看活動和報名。
請存成 catalog/web/DESIGN.md，不要修改其他檔案。
```

## 檔案

- [SKILL.md](./SKILL.md)：四種輸入方式的處理規則與檢查清單
- [references/DESIGN_template.md](./references/DESIGN_template.md)：規範檔範本

[🏠 回 Skill 清單](../README.md)
