[課程總覽](../../../README.md) › [單元 07A 用 Skill 設計活動網站](./README.md) › 03 安裝網頁設計 Skill

單元 07A ｜ [01](./01_看懂活動網站.md) · [02](./02_用DESIGN_md定義風格.md) · **03 安裝網頁設計 Skill** · [04](./04_套用設計並核對功能.md) · [05](./05_部署到Cloudflare_Worker.md) · [06](./06_延伸到報名頁與LINE卡片.md) · [07](./07_課堂練習.md) · [08](./08_常見問題與自我檢核.md)

# 03 安裝網頁設計 Skill

<a id="chapter-nav"></a>

**本章導覽** ｜ [分清楚三份文件](#area-1) ｜ [安裝課程的 Skill](#area-2) ｜ [帶做｜確認 AI 真的讀到規則](#area-3) ｜ [使用其他 Skill 前先檢查](#area-4)

**自學提示詞**　先用對話預演，再對照下方範例。將以下提示詞（Prompt）貼到 Antigravity App。

```text
請用新進設計師的工作手冊比喻 Skill，說明它和一次性的提示詞有什麼不同。
再舉一個適合寫進 Skill 的規則，以及一個只適合寫在提示詞的要求。
先在對話中回答，不改檔、不執行指令。
```

**自己核對**　每次都要遵守的規則放進 Skill，例如不能修改 Worker。只用一次的要求放在提示詞，例如這次把卡片改成兩欄。

<a id="area-1"></a>

## 分清楚三份文件

![AGENTS.md、DESIGN.md 與 SKILL.md 各有分工，AI 依規則修改網頁，核對後再自行部署](../../共用資源/diagrams/design-skill-flow.svg)

技能（Skill）是一個資料夾，必備檔案是 `SKILL.md`。Antigravity 先看 Skill 的名稱與說明，判斷和工作有關時才讀取完整內容。

| 檔案 | 回答的問題 | 例子 |
|---|---|---|
| `AGENTS.md` | 在這個資料夾工作要遵守什麼 | 不自行部署 |
| `DESIGN.md` | 網站應該長什麼樣子 | 主色與字級 |
| `SKILL.md` | 改網站時要怎麼做 | 先列出不能動的程式，再修改外觀 |

[↑ 回到本章導覽](#chapter-nav)

<a id="area-2"></a>

## 安裝課程的 Skill

1. 在 Antigravity 開啟 `gas-course`，建立 `.agents` 資料夾，再於裡面建立 `skills`。
2. 從 `gas-course-教材/skills/` 複製整個 `event-web-design` 資料夾到 `.agents/skills/`。需要產生其他風格時，再複製 `design_md`。
3. 核對路徑是 `gas-course/.agents/skills/event-web-design/SKILL.md`。資料夾不可多包一層。
4. 開啟新對話，輸入 `/`，確認清單出現 `event-web-design`。

> Mac 的 Finder 預設隱藏 `.` 開頭的資料夾，按 `Command + Shift + .` 可切換顯示。介面有變動時，以 [Antigravity Skills 官方文件](https://antigravity.google/docs/skills)為準。

[↑ 回到本章導覽](#chapter-nav)

<a id="area-3"></a>

## 帶做｜確認 AI 真的讀到規則

**老師示範**　打開 [SKILL.md](../../../skills/event-web-design/SKILL.md)，指出名稱、修改範圍與完成後的回報項目。

**學生跟做**　將下方提示詞貼到 Antigravity App。

```text
/event-web-design
先不要修改檔案。請依這個 Skill 說明：
1. 可以改哪些檔案
2. 哪些檔案不能讀或不能改
3. 開始修改前要先列出什麼
```

**讀懂結果**　答案應包含只改 `public` 的網頁、不讀 `.dev.vars`、不執行部署，以及先列出程式使用的 `id`。

**動手修改**　在 `.agents/skills/event-web-design/SKILL.md` 的「外觀規則」加入一條自己的規定，例如「日期寫在活動名稱下方」。開啟新對話，再問一次外觀規則。

**驗收**　AI 的回答包含你新增的規則，`event-web` 的檔案沒有變動。

**換你試試**　把「這次卡片改成綠色」寫進 Skill，以後會造成什麼困擾？

> Skill 是給 AI 的工作說明，不能取代權限設定。終端機指令仍要維持「執行前先詢問」，修改後也要自己看差異。

[↑ 回到本章導覽](#chapter-nav)

<a id="area-4"></a>

## 使用其他 Skill 前先檢查

網路上有許多網頁設計 Skill，例如 [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)。安裝前確認以下事項：

- 讀過 `SKILL.md`，知道它會要求 AI 做什麼
- 看過附帶的程式，確認會不會連線、刪除檔案或安裝其他工具
- 確認授權條款、環境需求與 Antigravity 的安裝方式
- 先用備份頁測試，再決定要不要留下

同時安裝多個設計 Skill，可能讓 AI 收到互相衝突的規則。同一頁先固定使用一個。

[↑ 回到本章導覽](#chapter-nav)

---

[⬅️ 上一章](./02_用DESIGN_md定義風格.md) ｜ [🏠 回總覽](./README.md) ｜ [下一章 ➔](./04_套用設計並核對功能.md)
