# 專案說明（給 AI 協作者）

本專案收錄「Google Apps Script × AI 自動化實戰」課程教材，供教師授課使用，初學者也能照著步驟操作。

## 課程原則
- 全部使用繁體中文
- 由淺至深：「課前準備」到「設備報修系統」為主線，後面單元會重複使用前面單元的共用函式（`gemini.gs`、`line.gs`）；「Google Workspace MCP」（連接 Google Workspace MCP）放在「開始之前」，「HtmlService 內部工具」（用 HtmlService 做內部小工具）、「型錄網站設計」（用 Skill 設計型錄網站）與「連接 Cloudflare MCP」為選修延伸
- 學生不需要會 JavaScript，但要懂基本觀念；範例程式以「AI 產生 → 學生讀懂、修改」的方式教學，每個實作都附 AI 提示詞
- 每個單元都要有實作成品，步驟完整，讀者可自行完成並核對（附自我檢核）
- 教材同時是**上課講義**，學員多為上班族：範例與練習優先使用職場情境（報表、催款、請假、會議、客服…）
- 每個單元都有「課堂練習（三選一）」：3 題職場情境，學生上課選 1 題做；每題含情境、要做出、AI 提示詞、完成標準；原有 `exercises/` 為課後練習
- 「課前準備」和「Apps Script 入門」用複製貼上；**「試算表自動化」起一律用 AI 工具 + clasp**，見 `課程教材/共用資源/clasp-sync.md`（入口）與 `clasp/` 各章。課程資料夾 `gas-course` 是整個課程的**入口**，AI 工具每次都開啟它，專案等級的 MCP 設定（`.opencode/`、`.secret/`）也放在這裡。最外層另外只放 `AGENTS.md`、`.gitignore` 與 `clasp-creds.json`，**不放 `package.json`**。每個單元在裡面建立自己的次專案，讓學生重複練習建立 Node.js 專案。每個專案資料夾自帶 `package.json`，Apps Script 專案只裝 `@google/clasp` 3.4.1，Cloudflare 專案只裝 Wrangler。`.clasp.json` 固定寫 `scriptId`、`rootDir`（固定是 `gs`）與 `scriptExtensions`（`.gs` 在前），再執行 `npx clasp pull`，程式就會放進 `專案資料夾/gs`，副檔名是 `.gs`。`.gs`、`.html` 與 `appsscript.json` 都在 `gs`，`package.json`、`.clasp.json` 留在專案資料夾，clasp 指令也在專案資料夾執行。兩層的專案同樣處理，例如 `repair/gas/gs`。一個 Apps Script 專案對應一個子資料夾：`unit02`～`unit04`、`unit06`；「Web App 與 API 基礎」用 `event-system`；「LINE 訂便當」、「LINE 智慧客服」共用獨立專案 `lunch`，Apps Script 放 `lunch/gas`（clasp），LINE 入口放 `lunch/worker`（Wrangler）；「建立型錄網站」是獨立專案 `catalog`，Apps Script 放 `catalog/gas`（clasp），網站放 `catalog/web`（Wrangler）；「設備報修系統」是獨立專案 `repair`，Apps Script 放 `repair/gas`（clasp），網站與 LINE 入口放 `repair/web`（Wrangler）；「Web App 與 API 基礎」課堂練習用 `unit05-practice`；「HtmlService 內部工具」用 `unit05A`，課堂練習用 `unit05A-practice`。建立專案的步驟寫成「建立試算表 → 複製指令碼 ID → 學生自己輸入 `mkdir`、`cd`、`npm init -y`、`npm install -D -E 工具@版本`、`npm ls --depth=0` → 修改 `gas-course/AGENTS.md` 的工作資料夾 → 用提示詞整理 `package.json` 並連到線上專案 → `clasp pull` → 請 AI 寫程式 → `clasp push`」，各單元使用相同的指令、提示詞與驗收表，提示詞只說資料夾、指令碼 ID 和 `.gs` 副檔名，不列出設定檔內容；沿用專案時先 `clasp pull` 再請 AI 修改。`gas-course/AGENTS.md` 在〈準備電腦與資料夾〉由學生一次建立，包含工作資料夾和第一批規則，從 `node-practice` 開始練習修改，在〈建立第一個專案並安裝 clasp〉確認 AI 讀得到。第一段固定寫「目前的工作資料夾：unit02」，換專案時由學生修改這一行，再開新對話；同一章要改兩個資料夾時兩個都寫。「試算表自動化」起，每一章的「本章導覽」下方都放一行「**工作資料夾**」。clasp 一律用學生自己建立的用戶端登入（在專案資料夾執行 `npx clasp login --creds ../clasp-creds.json`，兩層的資料夾用 `../../`；「建立型錄網站」例外，把識別證放進 `catalog/gas`，由該資料夾的 `.gitignore` 排除，執行 `npx clasp login --creds clasp-creds.json`），不教內建用戶端的 `npx clasp login`，它在 2027 年 3 月 1 日停用。AI 不可自行 `clasp push`；push 不等於部署
- AI 工具**不指定品牌**：老師上課會使用多種工具（例如 Antigravity、opencode）。教材一律寫「AI 工具」，操作步驟寫成通用做法，工具專屬的設定請學生查該工具的官方文件。「課前準備」和「Apps Script 入門」用對話產生程式；「試算表自動化」起用能直接修改本機檔案的工具；「Google Workspace MCP」與「連接 Cloudflare MCP」使用 Antigravity App（內建外掛程式）或 OpenCode Desktop 2.x（遠端 MCP 與 OAuth 登入）。只有 `共用資源/clasp/安裝clasp.md` 可以舉例工具名稱。「Gemini 回饋分析」起程式呼叫的 Gemini API 是成品功能，不在此限
- 必須整合 Cloudflare（`catalog/web`、`lunch/worker` 與 `repair/web` 各自安裝 Wrangler，Static Assets 搭配 Worker 轉送 GAS；型錄的 D1 儲存詢價單，報修系統的 D1 儲存每日統計）與 LINE（Messaging API，LINE Notify 已停止服務）

- 教材以「你」為對象，寫成讀者自己照著做的步驟。內文不用「老師示範」「學生跟做」「全班驗收」等分工標籤，也不用「自學」一詞。給老師看的授課安排只放在 `課程教材/共用資源/teaching-guide.md` 與 `teacher-test-checklist.md`

## 教材結構

- 教材採三層結構：`課程教材/<部>/<單元名稱>/`。六個部依序為開始之前、辦公自動化、API與AI、網站設計與部署、LINE機器人、綜合專案。`課程教材/README.md` 與每個部的 `README.md` 是導覽頁，新增或改名單元時要同步更新。學生可能直接跳到某個單元，所以根目錄 `README.md` 的「開始前要有」欄與 `課程教材/README.md` 的「需要：」要列出每個單元用到的工具與前置專案，單元首頁的「環境需求」要一致。
- 單元資料夾與標題直接使用主題名稱，跨單元引用使用主題。篇章不用編號，以首頁導覽表與上下篇連結決定順序。既有實作專案與下載檔名保持相容。
- `課程教材/<部>/<單元名稱>/README.md` 是單元入口，標題下方放一行麵包屑「課程總覽 › 部 › 單元」，只有課程總覽可點選。單元須涵蓋核心觀念、實作、課堂練習、常見問題與自我檢核。課後練習只在自我檢核下方放一行連結。
- 單元資料夾下的 `prompts/`、`code/`、`exercises/` 分別存放提示詞、參考程式碼（`.gs`）與課後練習。
- `課程教材/共用資源/` 存放共用圖解、提示詞指南、JavaScript 觀念速查、除錯指南、名詞解釋與 `clasp-starter` 範本。
- 學生不下載整個 repo。需要檔案的章節，在「本章導覽」下方放一行「**本章檔案**」連結，下載 `downloads/<單元>-<章>.zip`，課後練習用「**練習檔案**」。每個 zip 只放該章要用的檔案，清單在 `scripts/build-downloads.py`。修改 `.gs`、`.html`、範本或 Skill 後執行它重新打包，不要直接編輯 zip。「Apps Script 入門」用複製貼上，不提供 zip。
- `gas-course` 由學生自己建立，不提供 zip。`package.json` 由學生用 `npm init -y` 建立，再請 AI 整理。`.gitignore` 與 `AGENTS.md` 說明每一項的用途，並同時提供「請 AI 建立」的提示詞與手動做法。各實作單元 學到新觀念時，在該章用「動手做｜把規則加進 AGENTS.md」補上規則，每章只加一條、寫成一句話，不加標題分段，先說明原因，再給提示詞、手動做法與核對問題；「設備報修系統」整理一次。`clasp-starter/` 的 `package.json` 與 `AGENTS.md` 是對照用的完成版，修改章節中的規則時要同步更新，`check-course.py` 會比對。
- `skills/` 存放可複製到 `gas-course/.agents/skills/` 的 Skill。`catalog-web-design` 規範型錄網站的修改範圍，`design_md` 協助產生設計規範。

## 教學文件撰寫與設計規範

新增、改寫或維護教材時，請從初學者的角度安排內容，讓學生看得懂流程、跟得上操作，也能自行核對結果。

### 一、用圖解說明流程與關係

- 系統架構、資料流向、觀念對比、階層關係、服務互動、事件順序或操作步驟若用圖更清楚，就主動在相關段落加入圖解。例如介紹表單提交時，畫出誰觸發程式、資料寫到哪裡，以及誰收到通知。
- 所有圖解一律製作成獨立的可縮放向量圖（SVG）。禁止使用 Mermaid 程式碼區塊或以文字符號拼圖（ASCII Art）。
- 圖解要畫出學生實際會看到的東西，例如試算表儲存格、LINE 對話、瀏覽器、信件與程式碼，並使用教材的範例資料。只把條列文字放進方框的內容改用表格或清單。
- 顏色固定代表角色：藍色為網頁與使用者操作、深藍為 Apps Script、綠色為試算表與成功結果、紫色為 AI、橘色為 Cloudflare、黃色為信件與提醒、紅色為錯誤與風險。
- 共用圖解由 `scripts/diagrams/` 產生。修改 `basics.py`、`concepts.py`（「Apps Script 入門」的 8 個觀念）、`services.py`、`projects.py` 或 `folders.py`（各單元完成後的資料夾，標示建立各檔案的主題）後執行 `python3 scripts/diagrams/build.py`，不要直接編輯輸出的 SVG。新增、改名檔案或調整建立的章節時，要同步修改 `folders.py`。產生時會檢查文字是否超出範圍或重疊，完成後仍要用瀏覽器查看。
- 共用圖解集中存放於 `課程教材/共用資源/diagrams/`。單篇專用的新圖可放在文章同層的 `images/`，既有圖檔沿用原路徑。
- 在 Markdown 中以相對路徑嵌入圖片，替代文字須說明圖意。例如從單元首頁引用共用圖解，可寫成 `![表單提交後的資料處理流程](../../共用資源/diagrams/form-submit-flow.svg)`。

### 二、讓向量圖（SVG）在新分頁清楚顯示

根元素須保留下列範本的命名空間、檢視範圍與縮放屬性。依構圖調整 `viewBox` 的寬高，禁止將根元素的寬高寫成固定像素。學生在新分頁開啟圖片時，圖解應隨視窗等比例放大、置中且完整顯示。

```xml
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 1200 680"
     width="100%" height="100%"
     preserveAspectRatio="xMidYMid meet"
     style="background-color: #fff"
     font-family="system-ui, -apple-system, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif">
  <title>表單提交後的處理流程</title>
  <desc>學生送出表單後，試算表記錄回覆，指令碼再寄出確認信。</desc>
  <rect width="100%" height="100%" fill="#FFFFFF" />
  <!-- 在背景矩形上方繪製圖解 -->
</svg>
```

- 每張圖都要用 `<title>` 命名，並用 `<desc>` 說明關係或流程。兩者都要依實際圖意改寫。
- 最底層必須有不透明的背景矩形。採用支援繁體中文的無襯線字型，確保文字、線條與背景對比清楚。
- 文字與框線之間要留足內距。檢查文章內嵌與獨立分頁兩種顯示方式，確認文字沒有重疊、貼邊或遭裁切，箭頭也沒有遮住標籤。

### 三、依學習步驟拆分長文與安排導覽

短篇教材直接寫在單元首頁。篇幅過長或包含多個可獨立操作的階段時，主動拆成多篇 Markdown 文件，每篇聚焦一個主題。

1. **保留單元入口**。沿用原有的 `README.md` 路徑，維持既有外部連結有效。拆分後的首頁用條列說明適用情境、先備知識與環境需求，提供章節導覽表作為各章的唯一入口。首頁不放要貼上執行的提示詞（此時資料還沒建立，提示詞放在用到的章節）、跳過章節的快走路線、快速開始連結、進度列、頁尾回總覽、「學習目標」或只重述摘要的章節。
2. **用主題命名篇章**。例如 `核心觀念.md`、`建立試算表.md`、`同步指令碼.md`。檔名、標題、導覽和內文引用都不加篇號。
3. **標示閱讀位置**。每篇獨立章節第一行放麵包屑，頁尾只放「⬅️ 上一章」與「下一章 ➔」。首章與末章省略不存在的方向。不放列出全部章節的進度列，也不在頁尾重複放回總覽。
4. **讓必要步驟容易找到**。用編號清單呈現步驟、表格比較差異、引用區塊（`>`）提醒注意事項。進階指令、長程式碼與補充細節可收進 `<details>`，並用 `<summary>` 說明展開後會看到什麼。
5. **寫完整的相對路徑**。連到資料夾首頁時，連結一律以 `README.md` 結尾。例如從單元首頁返回課程總覽，寫成 `[課程總覽](../../../README.md)`。不可只寫資料夾名稱、`..` 或以 `/` 結尾。
6. **驗證所有連結**。拆分或修改後，逐一從來源文件所在位置檢查總覽、章節、前後頁、頁內錨點與圖片路徑。若移動內容，須同步更新引用並確認原有入口仍可使用。

#### 每個目的地只留一個連結

連結太多會讓學生分心。同一頁中，同一個目的地只放一個連結，再次提到時用純文字，例如「依上方的操作指南」。每頁都會用到的共用說明，只在單元首頁放連結。課程首頁的大綱直接連到各單元，部名稱與區塊標題不加連結。`python3 scripts/check-course.py` 會檢查同頁重複的連結。

#### 章節的頁首導覽

- **麵包屑（Breadcrumb）** 放在頁面第一行，依序顯示課程總覽、單元總覽與目前章節。前兩層可點選返回，目前章節用純文字標示。
- **章內區段導覽列（Area Navigation Bar）** 放在章節主標題下方，只用在有兩個以上區段的章節。依正文順序連到本頁主要區段，每個區段只列一次。區段結尾不放「回到本章導覽」。

以「試算表自動化」〈業績自動整理與統計〉為例。

```markdown
[課程總覽](../../../README.md) › [試算表自動化](./README.md) › 業績自動整理與統計

# 業績自動整理與統計

**本章導覽** ｜ [完成後的樣子](#area-1) ｜ [步驟](#area-2) ｜ [預期結果](#area-3)

<a id="area-1"></a>

## 完成後的樣子
```

### 四、不標註預估時間

教材正文、前言、練習與導覽表一律不列授課時數、預估閱讀時間或操作所需時間。以可觀察的結果說明完成標準，例如「試算表新增一筆回覆，且測試信箱收到確認信」。

### 五、確保 GitHub 正確顯示粗體

粗體內容以括號、引號、反引號等標點開頭或結尾，且外側緊鄰中文字時，GitHub 可能直接顯示星號。請在 `**` 外側與中文字之間加半形空白，或將標點移到粗體之外。`**` 內側禁止留白。

| 寫法 | 範例 |
| --- | --- |
| 避免標點緊鄰外側中文字 | `使用**「指令碼屬性」**保存金鑰` |
| 正確，外側加半形空白 | `使用 **「指令碼屬性」** 保存金鑰` |
| 正確，引號移到外側 | `使用「**指令碼屬性**」保存金鑰` |
| 錯誤，內側留白 | `使用 ** 指令碼屬性 ** 保存金鑰` |

#### 程式碼區塊要手動換行

GitHub 的程式碼區塊不會自動換行，過長的行只能左右捲動。提示詞、範例資料與程式碼都要讓學生一眼看到全部內容。

- 每行以 40 個中文字（80 個半形字元）以內為原則，超過就手動換行。
- 提示詞一句一行。單句仍太長時，在逗號、分號或冒號後換行，不要斷在引號、括號或函式名稱中間。
- 清單項目換行後，下一行縮排對齊該項目的文字。
- 過長的 JSON 依欄位分行，串接呼叫的程式碼每個方法一行。
- 拆開會出錯或失真的內容保留一行，例如終端機指令、網址、以定位字元分隔的資料與程式的實際輸出。

### 六、統一台灣繁體中文術語

每篇教學文件與每張向量圖（SVG）各自獨立。技術名詞首次出現時，採用 **繁體中文（英文）** 格式，中文在前，英文原名或縮寫放在全形括號內。同一篇文件或同一張圖再次提及時，可只用中文。換到另一篇章節或另一張圖時，首次出現仍須附上英文，方便學生直接從該處開始閱讀。

除下列兩類例外，技術名詞不得只寫英文或縮寫，也不得顛倒中英文順序。加粗時遵守第五節的空白規則。

| 採用 | 避免 |
| --- | --- |
| 資料庫（Database） | 數據庫 |
| 伺服器（Server） | 服務器 |
| 中繼資料（Metadata） | 元數據 |
| 代理（Agent） | 智能體 |
| 預設（Default） | 默認 |
| 金鑰（Key） | 密鑰 |
| 專案（Project） | 項目 |

例如，寫成「透過 **應用程式介面（API）** 取得資料」，避免寫成「透過 API 取得資料」或「透過 API（應用程式介面）取得資料」。

以下兩類名稱保留原文，方便學生對照操作畫面。

- **產品與品牌名稱**。例如 Google Apps Script、Gemini、Cloudflare、LINE 與 GitHub。首次介紹時可補充產品用途。
- **操作時需要逐字比對的內容**。介面按鈕、節點名稱、模型代號、指令、程式碼欄位與錯誤訊息保留原文，並在旁加上中文說明。例如「按下 `Get API key` 取得金鑰」或「`400 Bad Request` 表示請求有誤」。

### 七、初學者易讀性與教學節奏

以沒有程式設計經驗、身旁沒有老師可詢問的上班族為讀者。實作章節依下列順序安排，短篇可合併相關段落，純觀念章節可省略不適用的步驟。

1. **從工作情境開始**。先交代誰遇到什麼問題、手上有哪些資料、完成後會看到什麼成品。例如「主管想找出本季月平均業績低於 60 萬元的同事，請用業績表產生一份由低到高排列的名單」。
2. **用白話說明新觀念**。每段聚焦一個觀念，先用具體例子說明用途，再依第六節介紹術語。需要圖解時，依第一、二節製作，放在對應說明旁。
3. **寫成照著做的步驟**。實作段落用「動手做｜主題」當標題，步驟依序是先觀察原本的結果、把提示詞貼到 AI 工具、看懂重點、動手修改、核對結果，最後附一題「換你試試」。列出要開啟的工具、檔案或工作表，標明提示詞要替換的內容。操作用編號清單，每一步只安排一個主要動作。只請 AI 說明的步驟要註明不改檔也不上傳。
4. **帶學生讀懂程式**。在重要程式碼下方，用白話說明讀取哪些資料、如何處理、結果寫到哪裡。指出哪些部分可直接沿用、哪些需要理解或修改。例如工作表改名時，示範如何同步修改 `getSheetByName('業績')` 中的名稱。
5. **先核對，再獨立修改**。每個實作都要說明去哪裡看結果，以及應看到的數值、欄位、畫面或訊息。確認原範例成功後，再請學生自行改一項需求，並說明如何驗證修改結果。

容易出錯的步驟下方就近列出常見現象與排除方法。進階原理、替代寫法或較長的補充說明可放進 `<details>`，用 `<summary>` 標明內容。必要操作、風險提醒與驗收標準保持展開。

## 程式碼慣例
- 學生只有基本觀念，寫不出技術規格。提示詞只寫三件事：現在要做什麼、完成後要看到什麼、哪些事不能發生，做法交給 AI 決定，再由學生驗收。不要在提示詞寫設定檔內容、函式參數、回傳型別、例外處理或 API 方法名稱（例如寫「兩個人同時送出也不能算錯」，不寫「用 LockService」）。後面章節會用到的檔名、函式名稱、設定名稱與指令碼屬性仍要保留，並用白話說明用途。技術上一定要正確的部分，放在提示詞後面的「驗收」或「找找看」，並附上不對時要對 AI 說的話
- 設定檔（`package.json`、`.clasp.json`、`wrangler.jsonc` 等）的提示詞後面，一定要列出完成後的完整內容讓學生逐項核對，每一項都有繁體中文註解，說明用途和為什麼要這樣設定。JSON 不能寫一般註解，用 `"//名稱"` 開頭的欄位代替（npm 與 clasp 3.4.1 實測可讀取），`scripts` 的說明集中寫在外層的 `"//scripts"`，寫在 `scripts` 裡面會被當成指令。`.gitignore` 與 `.dev.vars` 用 `#` 註解。`.gs` 不用列出完整程式核對，出錯時由學生把錯誤訊息貼給 AI，但提示詞一定要有「請加上繁體中文註解」
- 提示詞一律用口語寫法（要逐字加入 `AGENTS.md` 的規則除外）：先講工作情境與想要的結果，再講不要動的地方。網址、欄位、版本等要精確的內容照寫。核對改成學生能自己勾選的項目
- 每段提示詞上方都要有一行 `🎯 **目的**　`，用一到兩句白話告訴學生「為什麼要問」和「送出後會得到什麼、怎麼用」，不要只重述提示詞的內容。有「**練習提示詞**」或「**除錯提示詞**」時，放在那一行的上方；課堂練習放在 `<summary>` 下方。`check-course.py` 會檢查。執行結果、範例資料與課後練習不用加
- 章節的程式由學生用提示詞請 AI 寫出來，順序是：說明為什麼需要 → 提示詞 → 上傳前看懂重點 → 上傳並驗證。zip 裡的程式是完成檔，只用來對照或補救，不可當成必要步驟。提示詞要寫明後面章節會用到的檔名、函式名稱、欄位與回應格式，不寫參數與實作方法。「試算表自動化」起都照這個方式；「Apps Script 入門」用對話產生程式並複製貼上。「型錄網站設計」的 `DESIGN.md` 與 Skill 是要直接使用的範本，可以從 zip 放入
- 共用模組的提示詞只放一份，各單元以【專案資料夾】代換：Gemini 在「Gemini 回饋分析」 `prompts/01-gemini-module.md`，LINE 在「LINE 訂便當」 `prompts/01-line-webhook.md`，對話記憶與紀錄在「LINE 智慧客服」 `prompts/03-memory-and-log.md`。修改共用程式時要同步更新提示詞
- 建立 Node.js 專案與安裝套件一律由學生自己輸入指令，每個新專案都重做一次，不請 AI 代做，也不可要求學生下載 zip 才能安裝；zip 只放教材的程式碼。安裝前說明套件的功能，安裝後用 `npm ls --depth=0` 檢查，再用提示詞請 AI 整理 `package.json`、加上 `scripts` 與註解。`package.json` 用 `"//名稱"` 欄位，在每一項上方寫繁體中文註解
- 整理 `package.json` 與建立 `wrangler.jsonc` 都用口語化的提示詞，像跟同事說明需求，寫明已安裝的版本、指令的簡短名稱和專案名稱仍要寫清楚，不寫設定檔的欄位名稱，並請 AI 每項加上繁體中文註解，完成後列出完整內容。提示詞後列出完整內容與逐項檢查，再用 `npx wrangler deploy --dry-run` 試跑
- Worker 機密使用 Secrets，本機 .dev.vars 不入版控。Apps Script 金鑰一律存在指令碼屬性（`PropertiesService`），不可寫在程式碼或前端
- 程式碼附繁體中文註解；試算表採批次讀寫
- 範例資料中「會過期」的日期（活動日期、觸發時間）一律依執行當天推算，不寫死特定日期
- 前端呼叫 GAS Web App 的 POST 使用 `text/plain` 傳送 JSON 字串

## HtmlService 慣例（「HtmlService 內部工具」）
- HtmlService 給人直接操作，用於個人與內部工具；ContentService 給程式讀取，用於對外網站與 LINE 的資料來源。主線單元只用 ContentService
- 誰能打開由部署的「誰可以存取」決定。個人 Gmail 沒有限組織內部的選項，不可寫成「用 HtmlService 就只有內部能開」
- 網頁用 `google.script.run` 呼叫函式，成功與失敗都要處理；日期先轉成文字再回傳；資料用 `textContent` 顯示
- 能打開網頁的人可以呼叫名稱沒有底線結尾的函式。內部函式以底線結尾，建立工作表的函式遇到已有資料要停止

## Gemini 慣例（「Gemini 回饋分析」起）
- 一律使用 `課程教材/API與AI/在AppsScript使用Gemini/code/01-gemini.gs` 共用模組（`askGemini`、`askGeminiJson`，options 支援 `system`、`history`）
- REST `generateContent`；模型預設 `gemini-flash-latest`，可用指令碼屬性 `GEMINI_MODEL` 覆寫；不寫死特定版本名稱
- 結構化輸出用 `responseMimeType` + `responseJsonSchema`；不使用 `temperature` 等取樣參數（新模型已棄用）
- 提醒免費方案資料可能被用於改善產品；對外發送的 AI 內容遵守「人在迴圈中」

## 型錄網站慣例（「建立型錄網站」）
- 各部可以使用自己的範例。「建立型錄網站」使用新的試算表，不依賴「Web App 與 API 基礎」、「Gemini 回饋分析」的檔案
- `npm install`、`npx` 與 `npm run` 的差別在 clasp 教學〈認識 Node.js 專案〉用 `gas-course/node-practice` 示範，也在這一章教「入口與次專案」和建立專案的四個步驟，練習後可刪除。判斷方法一致寫成「`scripts` 有名字用 `npm run`，沒有就用 `npx`」
- 「Web App 與 API 基礎」也依同樣的方式教：API 是服務櫃台，部署是出版一本書，改資料不用部署、改程式才要。`readEvents()` 要先記列號再略過空白列
- 「Gemini 回饋分析」也依同樣的方式教：Gemini 是外部顧問，每次呼叫都是新的一封信，不會記得上一次；金鑰是儲值卡；Schema 是固定的表格；「AI 摘要」欄是判斷要不要重做的登記表
- 「LINE 智慧客服」也依同樣的方式教：每次提問都是一封新的信，裡面有規則、資料、之前的對話和問題；指令是櫃台，Gemini 是顧問；知識庫是開書考試；記憶是附上之前的信；「對話紀錄」是簽核單，先送出成功才改狀態。〈知識庫：讓人工智慧（AI）依據你的資料回答〉的 `showLetter09` 印出信的內容，後面各章用它找原因
- 「設備報修系統」也依同樣的方式教：網頁、LINE 和選單是窗口，`11-repair-service.gs` 是唯一的作業手冊，試算表是登記簿；鎖是登記室的鑰匙；AI 只能貼便條，不能蓋章；提醒是巡邏員，先寄信再留記號。〈驗收與展示〉用「哪一項抓得到」檢查驗收清單的漏洞
- clasp 教學也依同樣的方式教：`.clasp.json` 是地址條，〈第一次下載與上傳〉用 `sayHello.gs` 實驗 `pull` 與 `push` 會蓋掉什麼。只刪除本機檔案時 `push` 不會上傳，下次有其他修改才一起從線上消失
- 每項 Wrangler 設定依「先懂原理 → 請 AI 做 → 核對 → 先猜再弄壞、修好」教。「LINE 訂便當」、「設備報修系統」也用同樣的方式。〈用 Wrangler 部署網頁〉的 `hello` 與「LINE 訂便當」最小的入口由學生自己輸入，不用 AI。弄壞的結果與錯誤訊息都要實測，更新 Wrangler 版本時重測
- `package.json` 的指令在用到的章節才加入（儲存詢價單時加 `db:*`，設定管理密碼時加 `test`）
- 每章只加入一樣新東西：靜態網頁 → 部署 → 商品 API → Worker（本機完成後部署，設定線上的 `GAS_URL`）→ D1 → 管理密碼 → 完整部署。〈用 D1 儲存詢價單〉、〈用密碼保護詢價單〉只在本機操作
- 商品只放試算表，詢價單只放 D1。API 以 `PUBLIC_FIELDS` 列出可公開的欄位，不回傳成本
- 完成版在 `建立型錄網站/code/web`，階段版本在 `code/steps`，修改時兩邊一起更新

## 網頁設計與 Skill 慣例（「型錄網站設計」）
- 設計規範存成 `catalog/web/DESIGN.md`，不可放進 `public/`。網頁以 CSS 變數對應規範中的顏色，查詢頁與列印版沿用同一組設定
- Skill 只處理外觀，修改範圍限於 `catalog/web/public/`。不改 Worker、GAS、D1 與金鑰，也不執行部署
- 改外觀後一律重測「建立型錄網站」的範例數字。`npm test` 只檢查 Worker，不能代替畫面驗收
- 引用第三方 Skill 前先讀內容、確認授權並實測，不以網路排名當作選用依據

## LINE 與整合專案慣例（「LINE 訂便當」起）
- 「Web App 與 API 基礎」起，Web App 的資料層使用 `getCourseSpreadsheet()`，依指令碼屬性 `COURSE_SPREADSHEET_ID` 開啟試算表。更新既有專案可執行 `saveCourseSpreadsheetId` 保留資料
- 一律使用 `課程教材/LINE機器人/LINE官方帳號與MessagingAPI/code/01-line.gs` 共用模組（`lineReply`、`linePush`、`lineLoading`、`textMessage`…），Token 存指令碼屬性 `LINE_TOKEN`
- `repair/gas` 的同一個 `doPost` 以 `destination` + `events` 分辨 LINE Webhook 與網頁 API；Apps Script 讀不到標頭，教學直連需手動設 `LINE_LAB_WEBHOOK_ENABLED=true`，`LINE_BOT_USER_ID` 只核對收件帳號。主線透過 Worker 驗證 LINE 簽章，GAS 核對 LINE_RELAY_TOKEN，保持直連關閉
- LINE 機器人部的範例是「訂便當」，使用新的試算表，不依賴其他單元的專案。菜單與訂單只放試算表，每人每天一筆，由程式的指令寫入，AI 只回答文字
- 訂便當的統計與提醒只看當天，測試前先執行 `createSampleOrders08`。截止時間範例用 `23:59`，讓學生整天都能練習
- `01-line.gs`、`02-webhook.gs`、`06-users.gs`（「LINE 訂便當」）與 `02-memory.gs`、`05-chat-log.gs`（「LINE 智慧客服」）由 `lunch` 與 `repair` 共用，不可寫入菜單或設備的內容。「設備報修系統」自己的程式從 `10-` 開始編號
- 同一個 Apps Script 專案的檔案（`lunch/gas` 為「LINE 訂便當」、「LINE 智慧客服」；`repair/gas` 為「設備報修系統」與共用模組）：**檔名與全域函式／常數名稱不可重複**；後面單元要改前面的檔案時，提供同名「取代」版本並在 README 標明
- `replyToken` 為 `'TEST'` 時只印出不送出，用於模擬測試

## 報修系統慣例（「設備報修系統」）
- 使用新的試算表與 `repair` 專案，不依賴前面單元的專案。學生只要會用 clasp 就能從這裡開始
- 規則只寫在 `11-repair-service.gs`，網頁、LINE、選單與觸發器都呼叫同一組函式。同一台設備只能有一筆未結案的報修，在鎖裡面重新檢查
- 設備清單的 GET 公開，以 `PUBLIC_EQUIPMENT` 限制欄位；其他操作都要 `API_KEY`，由 Worker 加上，瀏覽器拿不到。查詢與取消要核對編號和 Email，或綁定的 LINE 帳號
- 設備與報修只放試算表，D1 只存每日統計，同一天只有一列
- AI 只填「AI類別」「AI急迫性」「AI建議」，不改狀態、不通知；送給 AI 的資料不含姓名、Email 與 LINE userId
- 完成版網站在 `設備報修系統/code/web`。`check-examples.mjs` 會模擬報修規則、通知與課堂練習，修改後要一起更新

## Workspace MCP 慣例（「Google Workspace MCP」）
- 「Google Workspace MCP」放在 `課程教材/開始之前/連接GoogleWorkspaceMCP/`，設定放在課程的入口 `gas-course`，不另外建立練習資料夾
- Antigravity App 直接安裝官方 Google Workspace 外掛程式（`Google Sheets`、`Google Drive`、`Gmail`、`Google Calendar`）並登入練習帳號，不需自建 Google Cloud 專案
- OpenCode Desktop 2.x 使用 Google 官方 Workspace MCP 伺服器（`https://<產品>mcp.googleapis.com/mcp/v1`），以官方設定指南為準：https://developers.google.com/workspace/guides/configure-mcp-servers；用戶端金鑰只由學生自己貼進本機設定檔，不可出現在對話、程式碼或教材範例
- Gmail 使用 `https://gmailmcp.googleapis.com/mcp/v1self`，`v1self` 仍有 `trash_message` 與 `create_filter`，要在工具設定關閉；`gmail.compose` 權限包含寄信，不可寫成「只給草稿權限就寄不出去」
- 練習一律用沒有公司或客戶資料的練習帳號與空白測試資料；Antigravity 外掛具備讀寫與寄信權限，務必搭配操作確認，防範提示詞注入
- 本單元**不修改**其他單元的 Apps Script 專案；設定畫面與配額變動快，教材不寫死畫面細節與價格，提醒以官方文件為準

## Cloudflare MCP 慣例（「連接 Cloudflare MCP」）
- 單元放在 `課程教材/網站設計與部署/用MCP連接Cloudflare/`，比照「連接 Google Workspace MCP」只保留兩章（Antigravity 外掛程式 + OpenCode Desktop），連線完直接測試
- Antigravity App 從市集安裝官方合作夥伴 `Cloudflare` 外掛程式並登入；OpenCode Desktop 2.x 直接使用官方的 `https://mcp.cloudflare.com/mcp` 遠端 OAuth 自動授權，不需自建用戶端或 `.secret` 金鑰檔
- `observability`、`bindings` 等專用伺服器已被官方標示為停用，`/sse` 網址也不能使用。以官方說明為準：https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/
- 授權選擇 `Read only`，用 `whoami` 與 `docs` 查詢核對連線成功；部署、刪除與設定機密仍由學生自己執行
