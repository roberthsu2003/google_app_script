[課程總覽](../../../README.md) › [型錄網站設計](./README.md) › 安裝網頁設計 Skill

# 安裝網頁設計 Skill

**本章導覽** ｜ [分清楚三份文件](#area-1) ｜ [安裝課程的 Skill](#area-2) ｜ [把規則加進 AGENTS.md](#area-rule) ｜ [動手做｜確認 AI 真的讀到規則](#area-3) ｜ [使用其他 Skill 前先檢查](#area-4)

**工作資料夾**　`catalog/web`　開始前，先確認 `gas-course/AGENTS.md` 寫的是這個資料夾。

**本章檔案** ｜ [下載本章檔案（ZIP）](https://github.com/roberthsu2003/google_app_script/raw/main/downloads/unit07A-03.zip)　內有 `catalog-web-design` 和 `design_md` 兩個 Skill。

每次請人工智慧（AI）改網頁，都要重複說明「不要動 Worker」「不要部署」。這一章把固定的規則寫成 Skill，讓 AI 每次開始前自己讀取。

<a id="area-1"></a>

## 分清楚三份文件

![AGENTS.md、DESIGN.md 與 SKILL.md 各有分工，AI 依規則修改網頁，核對後再自行部署](../../共用資源/diagrams/design-skill-flow.svg)

技能（Skill）是一個資料夾，必備檔案是 `SKILL.md`。支援 Skill 的 AI 工具會先看 Skill 的名稱與說明，判斷和工作有關時才讀取完整內容。

| 檔案 | 回答的問題 | 例子 |
|---|---|---|
| `AGENTS.md` | 在這個資料夾工作要遵守什麼 | 不自行部署 |
| `DESIGN.md` | 網站應該長什麼樣子 | 主色與字級 |
| `SKILL.md` | 改網站時要怎麼做 | 先列出不能動的程式，再修改外觀 |

**分辨規則該寫在哪裡**

🎯 **目的**　分清楚哪些要求該寫成固定的工作手冊，哪些只要這次告訴 AI 就好。

**練習提示詞**　這段提示詞（Prompt）請 AI 工具用工作手冊說明 Skill。只看回答，不改檔。

```text
我聽說 AI 工具可以裝 Skill，但不懂它是什麼。

請把它想成「給新進設計師的工作手冊」，
用簡單的話告訴我：
1. 它和我每次輸入的提示詞有什麼不同
2. 哪一種規則適合寫進 Skill，舉一個例子
3. 哪一種要求只要寫在提示詞就好，也舉一個例子

在對話裡回答就好，不要改檔案，也不要執行指令。
```

**自己核對**　每次都要遵守的規則放進 Skill，例如不能修改 Worker。只用一次的要求寫在提示詞，例如這次把卡片改成兩欄。

> **為什麼這樣寫 Prompt**　先用「工作手冊」的比喻請 AI 區分 Skill 與單次提示詞，你才會知道該把長期紅線（如不改後端）寫進 Skill，把單次微調留給對話。

1. 複製上方的提示詞，貼到 AI 工具並送出。
2. 找出它舉的兩個例子，判斷哪一個以後每次都用得到。
3. 自己再想一條每次都要遵守的規則。安裝 Skill 後，下方的練習會把它加進去。

<a id="area-2"></a>

## 安裝課程的 Skill

1. 在 AI 工具開啟 `gas-course`，建立 `.agents` 資料夾，再於裡面建立 `skills`。
2. 把本章開頭下載的 `unit07A-03.zip` 解壓縮，將整個 `catalog-web-design` 資料夾放進 `.agents/skills/`。需要產生其他風格時，再放入 `design_md`。
3. 核對路徑是 `gas-course/.agents/skills/catalog-web-design/SKILL.md`。資料夾不可多包一層。
4. 開啟新對話，輸入 `/`，確認清單出現 `catalog-web-design`。沒有這份清單的工具，直接問「你可以使用哪些 Skill？」。

> Mac 的 Finder 預設隱藏 `.` 開頭的資料夾，按 `Command + Shift + .` 可切換顯示。工具讀不到 `.agents/skills/` 時，依該工具的官方文件改放到它指定的 Skill 資料夾。

<a id="area-rule"></a>

## 動手做｜把規則加進 AGENTS.md

有些工具不會自動使用 Skill。在 `AGENTS.md` 寫明要先讀哪兩份文件，就不用每次提醒。把這條規則加進 `gas-course` 的 `AGENTS.md`，以後就不用每次提醒 AI。

1. 用 AI 工具開啟 `gas-course`，貼上下列提示詞並送出。想自己加入時，把 `##` 開始的文字貼到 `AGENTS.md` 最後，再存檔。

   🎯 **目的**　讓 AI 每次改外觀前，都先讀工作手冊和設計規範，不會憑感覺亂改。

   ```text
   請把下列規則加到 gas-course/AGENTS.md 的最後。
   不要修改其他規則，也不要修改其他檔案。
   已經有相同的規則時，不要重複加入。

   ## 網頁外觀

   - 修改 catalog/web 的外觀前，先讀
     .agents/skills/catalog-web-design/SKILL.md
     和 catalog/web/DESIGN.md，並依照內容修改。
   ```

2. 打開 `AGENTS.md`，確認最後多了這條規則，原本的內容沒有改變。
3. 開新對話，問 AI：「我要改型錄的按鈕顏色，你會先讀哪些檔案？」

✅ **檢查**　AI 說出 `SKILL.md` 和 `DESIGN.md`。

<a id="area-3"></a>

## 動手做｜確認 AI 真的讀到規則

1. 打開 [SKILL.md](../../../skills/catalog-web-design/SKILL.md)，找出名稱、修改範圍和完成後的回報項目。
2. 把下方提示詞貼到 AI 工具。

   🎯 **目的**　確認 AI 真的讀到 Skill，知道哪些檔案能改、哪些不能碰，再放心請它動手。

   ```text
   /catalog-web-design

   我剛裝好這個 Skill，想確認你有讀到它的內容。

   請依照 Skill 告訴我：
   1. 你可以改哪些檔案
   2. 哪些檔案你不能讀，或不能改
   3. 開始改之前，你要先列出什麼給我看

   先回答就好，不要修改檔案。
   ```

3. 看懂重點：答案應包含只改 `public` 的網頁、不讀 `.dev.vars`、不執行部署，以及先列出程式使用的 `id`。
4. 在 `.agents/skills/catalog-web-design/SKILL.md` 的「外觀規則」加入一條自己的規定，例如「分類寫在商品名稱下方」。開啟新對話，再問一次外觀規則。
5. 核對結果：AI 的回答包含你新增的規則，`catalog/web` 的檔案沒有變動。

回答沒有提到 Skill 的內容時，先核對檔案路徑，再確認已開啟新對話。仍然讀不到，就在提示詞第一行改寫「請先讀取 `.agents/skills/catalog-web-design/SKILL.md`」。

**換你試試**　把「這次卡片改成綠色」寫進 Skill，以後會造成什麼困擾？

答案：之後每次改版，AI 都會把卡片改成綠色，也可能和 `DESIGN.md` 的顏色衝突。只用一次的要求寫在提示詞；決定長期使用時，才更新 `DESIGN.md`。

> Skill 是給 AI 的工作說明，不能取代權限設定。終端機指令仍要維持「執行前先詢問」，修改後也要自己看差異。

<a id="area-4"></a>

## 使用其他 Skill 前先檢查

網路上有許多網頁設計 Skill，例如 [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)。安裝前確認以下事項：

- 讀過 `SKILL.md`，知道它會要求 AI 做什麼
- 看過附帶的程式，確認會不會連線、刪除檔案或安裝其他工具
- 確認授權條款、環境需求與你的 AI 工具的安裝方式
- 先用備份頁測試，再決定要不要留下

同時安裝多個設計 Skill，可能讓 AI 收到互相衝突的規則。同一頁先固定使用一個。

---

[⬅️ 上一章](./用DESIGN_md定義風格.md) ｜ [下一章 ➔](./套用設計並核對功能.md)
