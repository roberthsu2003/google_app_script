# 單元 07A（選修）：用 Skill 設計活動網站

[課程首頁](../../../README.md) ｜ [教材總覽](../../README.md) ｜ [網站設計與部署](../README.md) ｜ **單元 07A**

活動網站已經可以查詢資料，但同事反映手機上不容易找到還有名額的活動。你會寫一份設計規範，用技能（Skill）讓人工智慧（AI）依規範修改網頁，再部署到 Cloudflare Worker。

- **適用情境**　想改善活動網站的外觀，並讓報名頁與 LINE 卡片使用相同設計。
- **先備知識**　完成[單元 07](../07_用Antigravity建立活動網站/README.md)，活動頁能顯示範例資料。
- **環境需求**　Antigravity App、可執行的 `event-web`，以及自己的 Cloudflare 測試網站。

[快速開始，看懂活動網站](./01_看懂活動網站.md)

> **修改範圍**　本單元修改 `event-web/public` 的網頁。第 06 章另外調整 LINE 卡片的顏色。Worker、D1 與活動資料保持不變。

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [01 看懂活動網站](./01_看懂活動網站.md) | 確認改版前的功能與三個待改善處 |
| [02 用 DESIGN.md 定義風格](./02_用DESIGN_md定義風格.md) | 完成一份活動網站的設計規範 |
| [03 安裝網頁設計 Skill](./03_安裝網頁設計Skill.md) | AI 能說出可以改與不能改的檔案 |
| [04 套用設計並核對功能](./04_套用設計並核對功能.md) | 外觀更新，搜尋與統計結果不變 |
| [05 部署到 Cloudflare Worker](./05_部署到Cloudflare_Worker.md) | 手機可從正式網址開啟新版網站 |
| [06 延伸到報名頁與 LINE 卡片](./06_延伸到報名頁與LINE卡片.md) | 網頁與 LINE 使用相同色碼和狀態文字 |
| [07 課堂練習](./07_課堂練習.md) | 三選一，展示改版前後與功能測試 |
| [08 常見問題與自我檢核](./08_常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |

## 可直接使用的檔案

- [event-web-design Skill](../../../skills/event-web-design/SKILL.md)
- [design_md Skill](../../../skills/design_md/README.md)
- [設計規範範例](./examples/DESIGN.md)
- [活動頁參考成品](./examples/index.html)

[🏠 回課程總覽](../../../README.md)
