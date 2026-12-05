# 單元 02：Google 試算表自動化

> 試算表是本課程的「資料庫」。學會讀、寫、整理試算表，就能做出大部分的辦公自動化。

[← 上一單元](../01-gas-and-ai-coding/) ｜ [回課程首頁](../../README.md) ｜ [下一單元 →](../03-gmail-calendar-drive/)

## 學習目標

完成本單元後，你能夠：

- 說明試算表的階層：試算表 → 工作表 → 範圍 → 儲存格
- 讀取整張表的資料，並知道它是「二維陣列」
- 用批次讀寫的方式寫入、篩選、排序、統計資料
- 把資料列轉成物件，讓程式更好讀
- 建立自訂選單與自訂函式
- 清楚地向 AI 描述自己的試算表，並把範例程式改成適合自己的資料

## 本單元檔案

| 類型 | 檔案 | 說明 |
|------|------|------|
| 程式 | [`code/00-sample-data.gs`](./code/00-sample-data.gs) | 建立範例資料（「成績」、「訂單」） |
| 程式 | [`code/01-sheet-basics.gs`](./code/01-sheet-basics.gs) | 取得工作表、範圍、讀取、寫入、格式 |
| 程式 | [`code/02-rows-to-objects.gs`](./code/02-rows-to-objects.gs) | `getRecords()` 共用函式與 filter/map/sort/reduce |
| 程式 | [`code/03-grade-report.gs`](./code/03-grade-report.gs) | **實作參考答案**：成績報表與自訂選單 |
| 程式 | [`code/04-custom-functions.gs`](./code/04-custom-functions.gs) | 自訂函式 `=GRADE()`、`=WITH_TAX()` |
| 程式 | [`code/05-batch-vs-loop.gs`](./code/05-batch-vs-loop.gs) | 一格一格寫 vs 批次寫的速度比較 |
| 提示詞 | [`prompts/01-describe-sheet.md`](./prompts/01-describe-sheet.md) | **向 AI 描述試算表**（最重要） |
| 提示詞 | [`prompts/02-grade-report.md`](./prompts/02-grade-report.md) | 分三步完成成績報表 |
| 提示詞 | [`prompts/03-custom-function.md`](./prompts/03-custom-function.md) | 自訂函式 |
| 提示詞 | [`prompts/04-adapt-to-my-sheet.md`](./prompts/04-adapt-to-my-sheet.md) | 把範例改成自己的資料 |
| 練習 | [`exercises/README.md`](./exercises/README.md) | 觀念、讀程式、訂單實作、應用 |
| 答案 | [`exercises/answers.md`](./exercises/answers.md)、[`answers-order-report.gs`](./exercises/answers-order-report.gs) | 練習題答案 |

---

## 第 1 節：準備範例資料

1. 建立一份新的試算表，命名為「單元02練習」，開啟 Apps Script
2. 把本單元 `code/` 的每個檔案，各自新增為一個指令碼檔案（左側「檔案 +」→「指令碼」，檔名可用 `00-sample-data` 等）
3. 執行 `createSampleData`，完成授權
4. 回到試算表，會看到「成績」和「訂單」兩張工作表

> 💡 **同一個專案的所有檔案共用同一個空間**：A 檔案定義的函式，B 檔案可以直接呼叫。所以函式名稱不能重複，例如整個專案只能有一個 `onOpen`。

「成績」工作表的內容：

| 座號 | 姓名 | 國文 | 英文 | 數學 |
|:---:|:---:|:---:|:---:|:---:|
| 1 | 小明 | 85 | 92 | 78 |
| 2 | 小華 | 72 | 65 | 58 |
| 3 | 小美 | 95 | 88 | 91 |
| … | … | … | … | … |
| 12 | 家豪 | 50 | 61 | 45 |

---

## 第 2 節：試算表的階層

```
SpreadsheetApp                     ← 服務（入口）
  └─ Spreadsheet（整份試算表）       ← getActiveSpreadsheet()
       └─ Sheet（工作表、分頁）       ← getSheetByName('成績')
            └─ Range（範圍）          ← getRange('B2:E4')
                 └─ 值               ← getValues() / setValues()
```

程式總是一層一層往下找：

```javascript
const ss = SpreadsheetApp.getActiveSpreadsheet();  // 這份試算表
const sheet = ss.getSheetByName('成績');            // 「成績」分頁
const range = sheet.getRange('B2');                 // B2 儲存格
const name = range.getValue();                      // 小明
```

執行 `01-sheet-basics.gs` 的 `demoGetSheet`，看看你的試算表有哪些工作表。

---

## 第 3 節：指定範圍的四種寫法

| 寫法 | 範例 | 代表 |
|------|------|------|
| A1 表示法（一格） | `getRange('B2')` | B2 |
| A1 表示法（一區） | `getRange('B2:E4')` | B2 到 E4 |
| 列、欄 | `getRange(2, 2)` | 第 2 列第 2 欄 = B2 |
| 起始列、起始欄、幾列、幾欄 | `getRange(2, 2, 3, 4)` | 從 B2 開始，3 列 4 欄 = B2:E4 |
| 整張表有資料的範圍 | `getDataRange()` | A1 到最後有資料的格子 |

> ⚠️ **兩種「從幾開始數」不一樣！**
> - `getRange` 的列、欄從 **1** 開始（和試算表一樣）
> - 陣列索引從 **0** 開始：`values[0]` 是試算表的第 1 列
>
> 這是初學者（和 AI）最常犯錯的地方。

執行 `demoGetRange` 驗證。

---

## 第 4 節：讀取與寫入

### 讀取：試算表資料 = 二維陣列

```javascript
const values = sheet.getDataRange().getValues();
```

```
試算表                              values（二維陣列）
     A     B     C    D    E
1  座號  姓名  國文 英文 數學     →  values[0] = ['座號','姓名','國文','英文','數學']
2   1   小明   85   92   78     →  values[1] = [1, '小明', 85, 92, 78]
3   2   小華   72   65   58     →  values[2] = [2, '小華', 72, 65, 58]
```

`values[2][3]` 就是第 3 列、第 4 欄 → 小華的英文 65。

### 寫入

| 方法 | 用途 | 資料格式 |
|------|------|---------|
| `setValue(值)` | 寫一格 | `'文字'` 或數字 |
| `setValues(二維陣列)` | 寫一區 | `[['a', 1], ['b', 2]]`，**大小必須和範圍一致** |
| `appendRow(一維陣列)` | 加在最後一列的下一列 | `['芭樂', 20]` |

最安全的寫法是讓範圍自動配合資料大小：

```javascript
sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
```

執行 `demoRead`、`demoWrite`、`demoFormat`，觀察「練習區」工作表。

### 為什麼要批次讀寫？

執行 `05-batch-vs-loop.gs` 的 `slowWrite` 和 `fastWrite`，比較執行記錄中的時間。

```
❌ 在迴圈中 setValue：每一格都和 Google 伺服器溝通一次  → 很慢，資料多會超時
✅ 先組好陣列再 setValues：只溝通一次                   → 快數十倍
```

**原則：一次讀進來 → 在程式裡處理 → 一次寫回去。** 請 AI 寫程式時，記得要求它這樣做。

---

## 第 5 節：把資料列轉成物件

用陣列索引讀資料，程式不好讀，欄位一變就出錯：

```javascript
if (row[4] >= 90)          // 第 4 欄是什麼？要回去看試算表
```

轉成物件後：

```javascript
if (s['數學'] >= 90)        // 一看就懂
```

[`code/02-rows-to-objects.gs`](./code/02-rows-to-objects.gs) 中的 `getRecords('成績')` 會把整張表轉成：

```javascript
[
  { 座號: 1, 姓名: '小明', 國文: 85, 英文: 92, 數學: 78 },
  { 座號: 2, 姓名: '小華', 國文: 72, 英文: 65, 數學: 58 },
  ...
]
```

這是本課程會一直重複使用的共用函式，之後的 API、LINE 機器人都會用到。

### 四個常用的陣列方法

| 方法 | 用途 | 範例 | 函式 |
|------|------|------|------|
| `filter` | 篩選出符合條件的 | 數學 90 分以上 | `demoFilter` |
| `map` | 每一筆轉換成新的樣子 | 只取出姓名 | `demoMap` |
| `sort` | 排序 | 依國文由高到低 | `demoSort` |
| `reduce` | 累加成一個值 | 英文總分 → 平均 | `demoReduce` |

> 程式中常見兩種寫法，意思相同：
> `function (s) { return s['數學'] >= 90; }` 和 `s => s['數學'] >= 90`（箭頭函式）

---

## 第 6 節：實作：成績自動整理與統計

**目標：** 一鍵完成成績計算、標示、統計與名單。

### 完成後的樣子

- 「成績」工作表多了 **總分、平均、等第** 三欄，不及格的整列是淡紅色
- 「統計」工作表：各科平均、最高、最低、及格人數，以及各等第人數
- 「需輔導名單」工作表：平均不及格的學生，由低到高排序
- 選單列出現「**自動化工具**」選單

### 步驟

1. 開啟 [提示詞 02](./prompts/02-grade-report.md)，**分三步**請 AI 完成（一次一個功能）
2. 每完成一步就執行測試，確認結果再進行下一步
3. 重新整理試算表，確認「自動化工具」選單出現
4. 對照下方「預期結果」檢查你的輸出

### 預期結果（用來檢查你的程式）

| 項目 | 正確答案 |
|------|---------|
| 小明 | 總分 255、平均 85、B |
| 小美 | 總分 274、平均 91.3、A |
| 國文 | 平均 72.3、最高 95、最低 45、及格 9 人 |
| 等第人數 | A 2 人、B 3 人、C 2 人、D 1 人、F 4 人 |
| 需輔導名單 | 家豪 52 → 阿傑 52.3 → 建宏 55 → 志豪 57.7 |

📄 參考答案：[`code/03-grade-report.gs`](./code/03-grade-report.gs)

### 讀懂參考答案中的三個好習慣

1. **設定區**：工作表名稱、科目、及格分數放在最上方的 `REPORT_CONFIG`，要改只改一個地方
2. **不寫死欄位**：用 `header.indexOf('數學')` 找欄位位置，欄位順序變了也能用
3. **防呆**：找不到工作表時用 `throw new Error(...)` 給出清楚的錯誤訊息

這三個習慣也可以寫進提示詞，要求 AI 照做。

---

## 第 7 節：自訂選單與自訂函式

### 自訂選單：讓不懂程式的人也能用

```javascript
function onOpen() {                       // 試算表開啟時自動執行
  SpreadsheetApp.getUi()
    .createMenu('自動化工具')              // 選單名稱
    .addItem('產生成績報表', 'generateReport')  // ('顯示文字', '要執行的函式名稱')
    .addToUi();
}
```

- `onOpen` 是**簡單觸發器**：名稱固定，試算表開啟時自動執行（單元 04 會深入介紹觸發器）
- 整個專案只能有**一個** `onOpen`，要加功能就加 `addItem`
- 第一次從選單執行時，可能會要求授權

### 自訂函式：在儲存格中使用自己的函式

儲存 [`code/04-custom-functions.gs`](./code/04-custom-functions.gs) 後，在「成績」的 I2 輸入 `=GRADE(G2)`，或在 I2 輸入 `=GRADE(G2:G13)` 一次算整欄。

| | 自訂選單 + 一般函式 | 自訂函式 |
|---|---|---|
| 使用方式 | 點選單執行 | 在儲存格輸入公式 |
| 能做的事 | 什麼都可以（寫入、寄信、建立工作表） | **只能回傳值**，不能修改其他儲存格 |
| 何時執行 | 按下時 | 參照的資料改變時自動重算 |

---

## 第 8 節：把範例改成自己的資料

AI 看不到你的試算表。程式寫錯欄位，八成是因為沒說清楚資料長什麼樣子。

### 描述試算表的四件事

1. **工作表名稱**（一字不差）
2. **欄位**：每一欄的標題，以及標題在第幾列
3. **範例資料**：直接從試算表複製 2～3 列貼給 AI
4. **資料特性**：會不會有空白列、日期格式、數字是否帶單位

範本見 [提示詞 01](./prompts/01-describe-sheet.md)；要改寫現成程式，用 [提示詞 04](./prompts/04-adapt-to-my-sheet.md)。

> ⚠️ **安全守則**：在**複製的試算表**上測試，不要直接在正式資料上執行。程式中有 `clear()`、`deleteSheet()` 的地方要特別注意。

---

## 第 9 節：練習題

完成 [`exercises/README.md`](./exercises/README.md)：

- **A. 觀念題**：範圍、二維陣列索引、資料大小不符、`onOpen` 衝突
- **B. 讀程式**：修改成績報表的設定
- **C. 實作**：用「訂單」工作表計算金額、未付款清單、商品統計、前三名、折扣自訂函式
- **D. 應用**：把自動化套用到你自己的試算表

---

## 常見問題

**Q：`TypeError: Cannot read properties of null (reading 'getRange')`**
A：`getSheetByName` 找不到工作表。檢查名稱是否一字不差（包含前後空白）。

**Q：`The number of rows/columns in the data does not match ...`**
A：`setValues` 的資料大小和範圍不一致。改用 `getRange(列, 欄, data.length, data[0].length)`。

**Q：重新整理後沒有看到自訂選單？**
A：確認程式已儲存，且專案中只有一個 `onOpen`。也可以在編輯器中手動執行一次 `onOpen`。

**Q：讀出來的日期變成很長的英文？**
A：試算表的日期讀出來是 `Date` 物件。用 `Utilities.formatDate(日期, Session.getScriptTimeZone(), 'yyyy-MM-dd')` 轉成文字。

**Q：自訂函式顯示 `#NAME?` 或一直「載入中」？**
A：確認程式已儲存、函式名稱拼寫正確。自訂函式不能呼叫需要授權的服務（例如寄信）。

---

## 自我檢核

- [ ] 我能說明試算表 → 工作表 → 範圍的階層
- [ ] 我知道 `getRange` 從 1 開始數、陣列從 0 開始數
- [ ] 我能說明 `getValues()` 回傳的資料結構
- [ ] 我知道為什麼要批次讀寫
- [ ] 我能用 `filter`、`sort` 的觀念描述需求給 AI
- [ ] 我能建立自訂選單，也知道一個專案只能有一個 `onOpen`
- [ ] 我能清楚描述自己的試算表結構，請 AI 依照它修改程式
- [ ] 我完成了成績報表實作，結果和預期一致

全部打勾後，前往 [單元 03：Gmail、日曆與雲端硬碟 →](../03-gmail-calendar-drive/)
