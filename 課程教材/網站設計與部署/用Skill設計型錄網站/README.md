# 用 Skill 設計型錄網站

[課程總覽](../../../README.md) › 網站設計與部署 › 型錄網站設計

型錄網站已經可以查詢和詢價，但業務反映客戶用手機看，不容易分辨哪些商品有庫存。你會寫一份設計規範，用技能（Skill）讓人工智慧（AI）依規範修改網頁，再部署到 Cloudflare Worker。

- **適用情境**　想改善型錄網站的外觀，並讓詢價單查詢頁與列印的型錄使用相同設計。
- **先備知識**　完成[建立型錄網站](../建立型錄網站/README.md)，型錄能顯示 6 項商品，並已部署到 Cloudflare。
- **環境需求**　AI 工具、可執行的 `catalog/web`，以及自己的 Cloudflare 帳號。

> **修改範圍**　本單元只修改 `catalog/web/public` 的網頁。Worker、D1、Apps Script 與商品資料保持不變。

## 章節導覽

| 章節 | 完成後可以核對的結果 |
| --- | --- |
| [看懂型錄網站](./看懂型錄網站.md) | 確認改版前的功能與三個待改善處 |
| [用 DESIGN.md 定義風格](./用DESIGN_md定義風格.md) | 完成一份型錄網站的設計規範 |
| [安裝網頁設計 Skill](./安裝網頁設計Skill.md) | AI 能說出可以改與不能改的檔案 |
| [套用設計並核對功能](./套用設計並核對功能.md) | 外觀更新，搜尋與詢價功能不變 |
| [部署到 Cloudflare Worker](./部署到Cloudflare_Worker.md) | 手機可從正式網址開啟新版網站 |
| [延伸到詢價單頁與列印型錄](./延伸到詢價單頁與列印型錄.md) | 查詢頁外觀一致，型錄可以存成 PDF |
| [課堂練習](./課堂練習.md) | 三選一，展示改版前後與功能測試 |
| [常見問題與自我檢核](./常見問題與自我檢核.md) | 核對成品並排除常見錯誤 |

## 可直接使用的檔案

- [catalog-web-design Skill](../../../skills/catalog-web-design/SKILL.md)
- [design_md Skill](../../../skills/design_md/README.md)
- [設計規範範例](./examples/DESIGN.md)
- [型錄參考成品](./examples/index.html)
- 課堂練習 B、C 的參考成品，連結放在〈課堂練習〉
