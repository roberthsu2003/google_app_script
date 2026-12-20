# JavaScript 基本觀念速查

> 目標不是寫出程式，而是看得懂人工智慧（AI）寫的程式。

| 觀念 | 範例 | 白話說明 |
|------|------|---------|
| 變數 | `const total = 100;` `let count = 0;` | `const` 不會再改，`let` 之後可以改 |
| 文字 | `'你好'`、`` `你好，${name}` `` | 反引號可以把變數嵌入文字 |
| 數字與運算 | `price * 1.05` | `+ - * /`、`%` 取餘數 |
| 比較 | `===`、`!==`、`>=` | 結果是 `true` 或 `false` |
| 條件判斷 | `if (score >= 60) { } else { }` | 依條件決定做哪件事 |
| 函式 | `function add(a, b) { return a + b; }` | 有名字、有輸入、有輸出的一段步驟 |
| 箭頭函式 | `(row) => row[0]` | 函式的簡寫，常出現在 `map`、`filter` |
| 陣列 | `const names = ['小明', '小華'];` | 一排資料，`names[0]` 是第一個 |
| 二維陣列 | `values[1][2]` | 試算表資料：第 2 列、第 3 欄（從 0 開始數） |
| 物件 | `const user = { name: '小明', age: 18 };` | 有欄位名稱的資料，`user.name` |
| JavaScript 物件表示法（JSON） | `JSON.stringify(obj)`、`JSON.parse(text)` | 物件與文字互相轉換，用於應用程式介面（API） |
| 迴圈 | `for (const row of rows) { }` | 對每一筆資料做一樣的事 |
| 陣列方法 | `filter`、`map`、`forEach`、`find` | 篩選、轉換、逐一處理、找出第一筆 |
| 錯誤處理 | `try { } catch (err) { }` | 出錯時不要整個停掉，改做其他處理 |
| 註解 | `// 單行`、`/* 多行 */` | 寫給人看的說明 |

讀程式的方法見[單元 01 第 03 章](../units/01-gas-and-ai-coding/03_看懂程式的8個觀念.md)。
