"""各單元專案完成後的資料夾。每個檔案標示用途與建立的章節。"""
from kit import D, C, MUTE, width

ALL = []
def fig(f): ALL.append(f); return f


def folder(d, x, y, w, label, sub, c, rows, now, hc=None, rh=42, icon='folder'):
    """資料夾面板，回傳底部座標。rows 為 (層級, 圖示, 檔名, 顏色, 用途, 章)，章以 now 開頭時加底色，now 可以是多個文字的 tuple。"""
    hc = hc or c
    h = 70 + rh * len(rows)
    d.r(x, y, w, h, 16, '#FFFFFF', C[c][2], 2); d.icon(icon, x + 34, y + 31, 28, C[c][0], 2)
    d.t(x + 58, y + 38, label, 21, 700, C[c][0], mono=True); d.t(x + w - 20, y + 38, sub, 18, fill=MUTE, a='end')
    tx, tw, last = x + 24, w - 48, {}
    for i, (dep, ic, s, k, m, ch) in enumerate(rows):
        yy = y + 86 + i * rh; on = ch.startswith(now)
        if on: d.r(tx - 10, yy - 7 - (rh - 4) / 2, tw + 20, rh - 4, 8, C[hc][1], None)
        if dep: d.raw(f'<path d="M{tx + dep * 32 - 22} {last[dep - 1] + 8}V{yy - 7}h16" fill="none" stroke="#9FB0C0" stroke-width="1.5"/>')
        last[dep] = yy
        d.icon(ic, tx + dep * 32 + 10, yy - 7, 23, C[k][0], 1.9)
        d.t(tx + dep * 32 + 30, yy, s, 18, 700 if ic == 'folder' else 400, mono=True)
        d.pill(tx + tw, yy - 22, ch, hc if on else 'none', 15, on, 'end')
        d.t(tx + tw - width(ch, 15, bold=True) - 36, yy, m, 17, fill=MUTE, a='end')
    return y + h


def outside(d, x, y, w, items, title='不在這個資料夾裡'):
    """資料夾下方的補充，items 為 (圖示, 顏色, 名稱, 放在哪裡)。"""
    h = 54 + 78 * len(items)
    d.r(x, y, w, h, 16, C['sheet'][1], C['sheet'][2]); d.t(x + 24, y + 35, title, 20, 700, C['sheet'][0])
    for i, (ic, c, a, b) in enumerate(items):
        yy = y + 52 + i * 78; d.tile(ic, x + 24, yy, c); d.t(x + 88, yy + 20, a, 19, 700); d.t(x + 88, yy + 47, b, 17, fill=MUTE, box=(x, x + w - 8))
    return y + h


def new(name, folder_name, ch, desc):
    return D(name, 1200, 2000, f'{folder_name} 專案完成後的資料夾', desc + f'每個檔案都標示在哪一章建立，第 {ch} 章的檔案加上底色。',
             f'{folder_name} 專案完成後的資料夾', f'右邊的數字是第幾章建立，有底色的是第 {ch} 章會完成的檔案')


def finish(d, bottom, text, c='mail', icon='bell'):
    d.h = bottom + 66
    d.note(48, bottom + 38, text, c, icon)
    return d


def tools(ch):
    """用 clasp 準備專案時產生的檔案。"""
    return [(0, 'code', '程式碼.gs', 'none', '下載時附的檔案', ch),
            (0, 'doc', 'appsscript.json', 'gas', '專案設定', ch),
            (0, 'doc', '.clasp.json', 'gas', '連到哪個專案', ch),
            (0, 'doc', 'package.json', 'none', '工具清單', ch),
            (0, 'doc', 'package-lock.json', 'none', '自動產生', ch),
            (0, 'folder', 'node_modules', 'none', '安裝好的套件', ch)]


PRACTICE = '課堂練習和「換你試試」新增的檔案，沒有畫在圖裡'


def gas_unit(name, unit, ch, desc, rows, items):
    """只有一個 Apps Script 資料夾的單元：左邊是程式，右邊是準備專案時產生的檔案。"""
    d = new(name, unit, ch, desc)
    a = folder(d, 48, 122, 612, unit, '請 AI 寫的程式', 'gas', [(0, 'browser' if s.endswith('.html') else 'code', s, 'web' if s.endswith('.html') else 'gas', m, c) for s, m, c in rows], ch)
    b = folder(d, 684, 122, 468, unit, '準備專案時產生', 'none', tools(ch), ch, 'gas')
    b = outside(d, 684, b + 18, 468, items)
    return finish(d, max(a, b), PRACTICE)


@fig
def unit00_files():
    d = D('unit00-files', 1200, 2000, '單元 00 完成後的兩份試算表', '完成後有兩份試算表。「單元01練習」有空白工作表、文具採購和還沒寫程式的 Apps Script 專案，單元 01 會繼續使用。另一份是課堂練習三選一的假資料，留著日後改成自己的工作。', '單元 00 完成後，會有兩份試算表', '都放在 Google 雲端硬碟，右邊標示在哪一步建立')
    a = folder(d, 48, 122, 540, '單元01練習', '所有人都要做', 'sheet', [
        (0, 'sheet', '第一張工作表', 'sheet', '保持空白', '步驟 2'),
        (0, 'sheet', '文具採購', 'sheet', '自動算出小計', '步驟 3'),
        (0, 'code', '程式碼.gs', 'gas', '打開看看，還不用寫', '步驟 2')], '無', icon='sheet')
    b = folder(d, 612, 122, 540, '你的工作資料', '三題選一題', 'mail', [
        (0, 'sheet', '訂單', 'mail', '業務的客戶訂單', '練習 A'),
        (0, 'sheet', '請假紀錄', 'mail', '人資的請假單', '練習 B'),
        (0, 'sheet', '報名', 'mail', '教育訓練的名單', '練習 C')], '無', icon='sheet')
    y = max(a, b)
    for x, c, ic, h, t in [(48, 'sheet', 'play', '下一個單元繼續使用', '在同一份試算表寫第一支程式'), (612, 'mail', 'clock', '先留著，之後再用', '想把程式改成自己的工作時使用')]:
        d.arrow([(x + 270, y + 6), (x + 270, y + 44)], c=c)
        d.card(x, y + 50, 540, 92, h, [t], c, ic, 20, 17)
    return finish(d, y + 142, '只放假資料，不要放真實的客戶或同事資料', 'bad', 'lock')


@fig
def unit01_files():
    d = D('unit01-files', 1200, 2000, '單元 01 完成後的專案與試算表', '「單元01」專案有六個程式檔，都放在 Google 線上。「單元01練習」試算表有六張工作表。每個檔案與工作表都標示在哪一章建立。電腦裡還沒有檔案，完成單元 01 後才用 clasp 下載。', '單元 01 完成後，會有哪些檔案？', '右邊的數字是第幾章建立或使用，程式和資料都放在 Google 線上')
    a = folder(d, 48, 122, 560, '單元01', 'Apps Script 專案', 'gas', [
        (0, 'code', '程式碼.gs', 'gas', '第一支程式', '02'),
        (0, 'code', '02-concepts-tour.gs', 'gas', '8 個觀念的範例', '03'),
        (0, 'code', 'quote-practice.gs', 'gas', '小報價表', '04'),
        (0, 'code', '03-quote-table.gs', 'gas', '報價速查表', '05'),
        (0, 'code', '04-todo-template.gs', 'gas', '今日待辦清單', '06'),
        (0, 'code', '05-buggy.gs', 'bad', '有錯誤的練習程式', '07')], '無', icon='code')
    b = folder(d, 632, 122, 520, '單元01練習', 'Google 試算表', 'sheet', [
        (0, 'sheet', '第一張工作表', 'sheet', '寫入第一筆資料', '02'),
        (0, 'sheet', '文具採購', 'sheet', '之前練習的資料', '單元 00'),
        (0, 'sheet', '小報價', 'sheet', '第一份報價', '04'),
        (0, 'sheet', '報價表', 'sheet', '含折扣的報價', '05'),
        (0, 'sheet', '今天的日期', 'sheet', '由程式建立', '06'),
        (0, 'sheet', '除錯練習', 'sheet', '測試修好的程式', '07')], '無', icon='sheet')
    b = outside(d, 48, max(a, b) + 18, 1104, [('folder', 'none', '這個單元不用在電腦建立資料夾', '完成後，再用 clasp 把程式下載到 gas-course/unit01')], '電腦裡還沒有檔案')
    return finish(d, b, '課堂練習新增的檔案，沒有畫在圖裡')


@fig
def unit02_folders():
    return gas_unit('unit02-folders', 'unit02', '01', 'unit02 有六個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。', [
        ('00-sample-data.gs', '建立業績和訂單', '01'), ('01-sheet-basics.gs', '讀寫儲存格的基本練習', '02'),
        ('02-rows-to-objects.gs', '把資料列轉成物件', '05'), ('03-sales-report.gs', '業績統計表與選單', '06'),
        ('04-custom-functions.gs', '自訂函式', '07'), ('05-batch-vs-loop.gs', '比較兩種寫入速度', '04')],
        [('sheet', 'sheet', '業績、訂單', '放在「單元02練習」試算表')])


@fig
def unit03_folders():
    return gas_unit('unit03-folders', 'unit03', '01', 'unit03 有七個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。', [
        ('00-sample-data.gs', '建立測試名單', '01'), ('01-mail-basics.gs', '寄信的基本練習', '02'),
        ('02-template.gs', '把姓名與金額填入範本', '03'), ('03-send-notifications.gs', '寄出個人化繳費通知', '04'),
        ('04-calendar.gs', '建立日曆活動', '05'), ('05-drive.gs', '整理雲端硬碟的檔案', '06'),
        ('06-pdf-from-template.gs', '用文件範本產生 PDF', '07')],
        [('sheet', 'sheet', '測試名單', '放在「單元03練習」試算表'), ('doc', 'mail', '文件範本與 PDF', '放在 Google 雲端硬碟')])


@fig
def unit04_folders():
    return gas_unit('unit04-folders', 'unit04', '03', 'unit04 有七個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。', [
        ('00-config.gs', '場次與名額', '04'), ('01-helpers.gs', '各章共用的函式', '03'),
        ('02-setup-form.gs', '建立報名表單', '04'), ('03-simple-triggers.gs', '選單與自動填時間', '03'),
        ('04-form-auto-reply.gs', '處理報名並寄確認信', '05'), ('05-daily-summary.gs', '寄出每日彙整', '07'),
        ('06-setup-triggers.gs', '安裝觸發器', '05')],
        [('form', 'ai', '報名表單', '放在 Google 表單，第 04 章建立'), ('sheet', 'sheet', '報名資料', '放在「單元04報名系統」試算表')])


@fig
def unit05_folders():
    return gas_unit('unit05-folders', 'event-system', '03', 'event-system 有六個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。測試網頁放在 gas-course 最外層。', [
        ('00-setup.gs', '建立活動資料', '03'), ('01-json-basics.gs', '練習轉換資料格式', '02'),
        ('02-events-service.gs', '查詢與新增活動', '03'), ('03-api.gs', '接收網址的請求', '04'),
        ('04-test-client.gs', '測試部署好的網址', '05'), ('05-fetch-open-data.gs', '讀取外部的資料', '07')],
        [('sheet', 'sheet', '活動資料', '放在「單元05活動API」試算表'), ('browser', 'web', 'api-tester.html', '放在 gas-course 最外層，第 05 章建立')])


@fig
def unit05a_folders():
    return gas_unit('unit05a-folders', 'unit05A', '02', 'unit05A 有三個程式和一個網頁，以及用 clasp 準備專案時產生的設定檔。', [
        ('00-setup.gs', '建立用品資料', '02'), ('01-supply-service.gs', '查詢庫存與登記領用', '03'),
        ('02-page.gs', '打開網頁的入口', '02'), ('index.html', '網頁畫面，後兩章再修改', '02')],
        [('sheet', 'sheet', '用品、領用紀錄', '放在「單元05A用品領用」試算表')])


@fig
def unit06_folders():
    return gas_unit('unit06-folders', 'unit06', '02', 'unit06 有六個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。', [
        ('00-setup.gs', '選單與保存金鑰', '02'), ('01-gemini.gs', '和 Gemini 連線', '02'),
        ('02-prompt-basics.gs', '比較不同的提示詞', '04'), ('03-analyze-feedback.gs', '分析課程回饋', '06'),
        ('04-custom-function.gs', '在儲存格使用 AI', '07'), ('05-reply-drafts.gs', '撰寫回覆草稿', '08')],
        [('sheet', 'sheet', '課程回饋', '放在「單元06 AI 分析」試算表'), ('key', 'mail', 'Gemini 金鑰', '存在指令碼屬性，不寫進程式')])


@fig
def catalog_folders():
    d = new('catalog-folders', 'catalog', '02', 'catalog 分成 web 和 gas。web 用 Wrangler 部署到 Cloudflare，有網頁、Worker 程式、建立資料表的檔案、測試和設定檔。gas 用 clasp 上傳到 Google，有建立商品和回傳商品的程式。')
    a = folder(d, 48, 122, 612, 'catalog/web', '用 Wrangler 部署到 Cloudflare', 'cf', [
        (0, 'folder', 'public', 'web', '任何人都看得到', '02'),
        (1, 'browser', 'index.html', 'web', '客戶看的商品型錄', '02'),
        (1, 'browser', 'admin.html', 'web', '業務查詢詢價單', '06'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '04'),
        (1, 'code', 'index.js', 'cf', 'Worker 程式', '04'),
        (0, 'folder', 'migrations', 'cf', '資料庫的設計', '05'),
        (1, 'db', '0001_inquiries.sql', 'cf', '建立詢價單資料表', '05'),
        (0, 'folder', 'test', 'sheet', '在自己的電腦執行', '06'),
        (1, 'check', 'worker.test.js', 'sheet', '檢查 Worker 的規則', '06'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '網站名稱與部署設定', '02'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', '02'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '02'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件，不用打開', '02'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '02'),
        (0, 'lock', '.dev.vars', 'bad', '網址與密碼，只留在電腦', '04')], '02')
    b = folder(d, 684, 122, 468, 'catalog/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '00-setup.gs', 'gas', '放入範例商品', '03'),
        (0, 'code', '01-catalog-api.gs', 'gas', '用網址回傳商品', '03'),
        *tools('03'), (0, 'doc', '.gitignore', 'none', '不要上傳的檔案', '03'),
        (0, 'key', 'clasp-creds.json', 'bad', '還沒登入時才需要', '03')], '02')
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '商品', '放在 Google 試算表，第 03 章建立'), ('db', 'cf', '詢價單', '放在 Cloudflare 的 D1，第 05 章加入')])
    return finish(d, max(a, b), '金鑰、密碼和客戶名單都不能放進 public', 'bad', 'lock')


@fig
def catalog_gas_folders():
    d = D('catalog-gas-folders', 1200, 2000, '第 03 章完成後的 catalog 資料夾', '這一章建立 catalog/gas。安裝 clasp 時產生工具清單與套件，還沒登入時放入識別證 clasp-creds.json，建立專案時下載專案設定，最後請 AI 寫 00-setup.gs 和 01-catalog-api.gs。catalog/web 在第 02 章已完成，這一章不修改。', '第 03 章完成後的 catalog 資料夾', '這一章建立 catalog/gas，右邊標示在哪一節產生，有底色的是請 AI 寫的程式')
    a = folder(d, 48, 122, 612, 'catalog/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'doc', 'package.json', 'none', '工具清單', '安裝 clasp'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '安裝 clasp'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '安裝 clasp'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '安裝 clasp'),
        (0, 'key', 'clasp-creds.json', 'bad', '還沒登入時才需要', '登入 Google'),
        (0, 'doc', '.clasp.json', 'gas', '連到哪個專案', '建立專案'),
        (0, 'doc', 'appsscript.json', 'gas', '專案設定', '建立專案'),
        (0, 'code', '程式碼.gs', 'none', '下載時附的檔案', '建立專案'),
        (0, 'code', '00-setup.gs', 'gas', '在試算表放入 6 筆商品', '寫程式'),
        (0, 'code', '01-catalog-api.gs', 'gas', '用網址回傳商品', '寫程式')], '寫程式')
    b = folder(d, 684, 122, 468, 'catalog/web', '這一章不修改', 'cf', [
        (0, 'folder', 'public', 'web', '型錄網頁', '第 02 章'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '部署設定', '第 02 章'),
        (0, 'doc', 'package.json', 'none', '工具清單', '第 02 章')], '無')
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '商品', '放在「單元07商品型錄」試算表')], '不在 catalog 裡')
    return finish(d, max(a, b), 'clasp-creds.json 是你的識別證，不要上傳或分享', 'bad', 'lock')


@fig
def catalog_worker_folders():
    old = '第 02 章'
    d = D('catalog-worker-folders', 1200, 2000, '第 04 章完成後的 catalog 資料夾', '這一章在 catalog/web 新增 Worker 程式 src/index.js 和存放網址的 .dev.vars，並修改 index.html 與 wrangler.jsonc。修改前先把舊網頁備份成 catalog/index-static.html。catalog/gas 不修改。', '第 04 章完成後的 catalog 資料夾', '有底色的是這一章新增或修改的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 612, 'catalog/web', '用 Wrangler 部署到 Cloudflare', 'cf', [
        (0, 'folder', 'public', 'web', '任何人都看得到', old),
        (1, 'browser', 'index.html', 'web', '改成讀取最新的商品', '修改'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '新增'),
        (1, 'code', 'index.js', 'cf', 'Worker 程式', '新增'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '加上 Worker 的位置', '修改'),
        (0, 'lock', '.dev.vars', 'bad', '商品網址，只留在電腦', '新增'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', old),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', old),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', old),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', old)], ('新增', '修改'))
    b = folder(d, 684, 122, 468, 'catalog', '最外層', 'none', [
        (0, 'browser', 'index-static.html', 'web', '舊網頁的備份', '新增'),
        (0, 'folder', 'gas', 'gas', '這一章不修改', '第 03 章')], ('新增', '修改'), 'cf')
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '商品', '放在「單元07商品型錄」試算表')], '不在 catalog 裡')
    return finish(d, max(a, b), '.dev.vars 不要放進 public，也不要上傳到 GitHub', 'bad', 'lock')


def catalog_step(name, ch, desc, rows, items, note):
    """單元 07 某一章完成後的 catalog，這一章新增或修改的檔案加上底色。"""
    title = f'第 {ch} 章完成後的 catalog 資料夾'
    d = D(name, 1200, 2000, title, desc, title, '有底色的是這一章新增或修改的檔案，其他檔案不用動')
    now = ('新增', '修改')
    a = folder(d, 48, 122, 612, 'catalog/web', '用 Wrangler 部署到 Cloudflare', 'cf', rows, now)
    b = folder(d, 684, 122, 468, 'catalog', '這一章不修改', 'none', [
        (0, 'browser', 'index-static.html', 'web', '舊網頁的備份', '第 04 章'),
        (0, 'folder', 'gas', 'gas', '商品的程式', '第 03 章')], now)
    b = outside(d, 684, b + 18, 468, items, '資料放在哪裡')
    return finish(d, max(a, b), note, 'bad', 'lock')


@fig
def catalog_d1_folders():
    return catalog_step('catalog-d1-folders', '05', '這一章在 catalog/web 新增 migrations/0001_inquiries.sql，並修改 index.html、index.js、wrangler.jsonc 和 package.json。詢價單先存在電腦的測試資料庫，第 07 章才放到線上。', [
        (0, 'folder', 'public', 'web', '任何人都看得到', '第 02 章'),
        (1, 'browser', 'index.html', 'web', '加上詢價表單', '修改'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '第 04 章'),
        (1, 'code', 'index.js', 'cf', '檢查並儲存詢價單', '修改'),
        (0, 'folder', 'migrations', 'cf', '資料庫的設計', '新增'),
        (1, 'db', '0001_inquiries.sql', 'cf', '建立詢價單資料表', '新增'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '加上 D1 資料庫', '修改'),
        (0, 'doc', 'package.json', 'none', '加上兩個 db 指令', '修改'),
        (0, 'lock', '.dev.vars', 'bad', '商品網址，只留在電腦', '第 04 章'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '第 02 章'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '第 02 章'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '第 02 章')],
        [('sheet', 'sheet', '商品', '放在「單元07商品型錄」試算表'), ('db', 'cf', '詢價單', '先存在電腦的 D1，第 07 章才放到線上')],
        '練習只用虛構的公司和電子郵件')


@fig
def catalog_admin_folders():
    return catalog_step('catalog-admin-folders', '06', '這一章在 catalog/web 新增 public/admin.html 和 test/worker.test.js，並修改 index.js、package.json 和 .dev.vars。管理密碼存在 .dev.vars，不寫進程式或網頁。', [
        (0, 'folder', 'public', 'web', '任何人都看得到', '第 02 章'),
        (1, 'browser', 'index.html', 'web', '客戶看的商品型錄', '第 05 章'),
        (1, 'browser', 'admin.html', 'web', '業務查詢詢價單', '新增'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '第 04 章'),
        (1, 'code', 'index.js', 'cf', '檢查密碼再讀取詢價單', '修改'),
        (0, 'folder', 'migrations', 'cf', '建立詢價單資料表', '第 05 章'),
        (0, 'folder', 'test', 'sheet', '在自己的電腦執行', '新增'),
        (1, 'check', 'worker.test.js', 'sheet', '檢查 Worker 的規則', '新增'),
        (0, 'doc', 'package.json', 'none', '加上測試指令', '修改'),
        (0, 'lock', '.dev.vars', 'bad', '加上管理密碼', '修改'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '網站名稱與部署設定', '第 05 章'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '第 02 章'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '第 02 章'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '第 02 章')],
        [('db', 'cf', '詢價單', '存在電腦的 D1，密碼正確才讀得到'), ('key', 'bad', '管理密碼', '存在 .dev.vars，由你自己填入')],
        '密碼不要寫在 admin.html 或 index.js，也不要貼給 AI')


@fig
def catalog_deploy_folders():
    title, stay = '第 07 章部署時，檔案會去哪裡', '留在電腦'
    d = D('catalog-deploy-folders', 1200, 2000, title, '這一章只修改 wrangler.jsonc，填入線上資料庫的編號。public 的網頁會公開，src/index.js 在 Cloudflare 執行，migrations 用來建立線上的資料表。測試、套件和 .dev.vars 留在電腦，管理密碼要另外設定，商品網址在第 04 章已設定過。', title, '這一章只修改 wrangler.jsonc，有底色的檔案會用在線上網站')
    now = ('公開', '執行', '建資料表', '修改')
    a = folder(d, 48, 122, 612, 'catalog/web', '在你的電腦', 'cf', [
        (0, 'folder', 'public', 'web', '任何人都看得到', '公開'),
        (1, 'browser', 'index.html', 'web', '客戶看的商品型錄', '公開'),
        (1, 'browser', 'admin.html', 'web', '業務查詢詢價單', '公開'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '執行'),
        (1, 'code', 'index.js', 'cf', 'Worker 程式', '執行'),
        (0, 'folder', 'migrations', 'cf', '資料庫的設計', '建資料表'),
        (1, 'db', '0001_inquiries.sql', 'cf', '詢價單資料表', '建資料表'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '填入線上 D1 的編號', '修改'),
        (0, 'lock', '.dev.vars', 'bad', '網址與密碼', stay),
        (0, 'folder', 'test', 'sheet', '檢查 Worker 的規則', stay),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', stay),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', stay),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', stay),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', stay)], now)
    b = outside(d, 684, 122, 468, [
        ('browser', 'web', '網頁和 Worker', '執行 npm run deploy 送出'),
        ('db', 'cf', '詢價單', '先建立線上的 D1，再執行 db:remote'),
        ('key', 'bad', '管理密碼', '用 secret put 設定，商品網址已設定過')], '線上的 Cloudflare')
    b = folder(d, 684, b + 18, 468, 'catalog', '這一章不修改', 'none', [
        (0, 'browser', 'index-static.html', 'web', '舊網頁的備份', stay),
        (0, 'folder', 'gas', 'gas', '商品的程式', '第 03 章')], now)
    return finish(d, max(a, b), '部署不會上傳 .dev.vars，所以線上的管理密碼要另外設定', 'bad', 'lock')


@fig
def design_folders():
    old = '單元 07'
    d = D('design-folders', 1200, 2000, '單元 07A 完成後的資料夾', '單元 07A 在 catalog/web 新增 DESIGN.md 和備份，並修改 public 的兩個網頁。Skill 放在 gas-course 的 .agents/skills，AGENTS.md 加上一條規則。每個檔案標示在哪一章新增或修改，第 01 章的檔案加上底色。', '單元 07A 完成後的資料夾', '右邊的數字是第幾章新增或修改，有底色的是第 01 章會完成的檔案')
    a = folder(d, 48, 122, 560, 'catalog/web', '網頁與設計規範', 'cf', [
        (0, 'folder', 'public', 'web', '任何人都看得到', old),
        (1, 'browser', 'index.html', 'web', '型錄的外觀與列印', '04、06 修改'),
        (1, 'browser', 'admin.html', 'web', '查詢頁的外觀', '06 修改'),
        (0, 'doc', 'DESIGN.md', 'mail', '網站的設計規範', '02 新增'),
        (0, 'folder', 'backup', 'none', '改版前的備份', '01 新增'),
        (1, 'browser', 'index.before.html', 'none', '型錄的備份', '01 新增'),
        (1, 'browser', 'admin.before.html', 'none', '查詢頁的備份', '06 新增')], '01')
    b = folder(d, 632, 122, 520, 'gas-course', '給 AI 看的規則', 'ai', [
        (0, 'doc', 'AGENTS.md', 'gas', '加上一條規則', '03 修改'),
        (0, 'folder', '.agents', 'ai', 'AI 工具的資料夾', '03 新增'),
        (1, 'folder', 'skills', 'ai', '放所有的 Skill', '03 新增'),
        (2, 'folder', 'catalog-web-design', 'ai', '修改網頁', '03 新增'),
        (3, 'spark', 'SKILL.md', 'ai', '步驟與限制', '03 新增'),
        (2, 'folder', 'design_md', 'ai', '產生規範，可不裝', '03 新增')], '01')
    a = b = max(a, b)
    a = outside(d, 48, a + 18, 1104, [('lock', 'none', 'Worker、資料庫、Apps Script 與試算表', 'catalog/web 的其他檔案和 catalog/gas 都保持原樣')], '這個單元不會修改')
    return finish(d, a, '備份放在 backup，不要放進 public，否則任何人都能下載', 'bad', 'lock')


@fig
def lunch_folders():
    d = new('lunch-folders', 'lunch', '02', 'lunch 分成 gas 和 worker。gas 用 clasp 上傳到 Google，有菜單、訂單與回覆訊息的程式。worker 用 Wrangler 部署到 Cloudflare，負責接收 LINE 訊息。')
    a = folder(d, 48, 122, 560, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '00-line-setup.gs', 'gas', '選單與設定', '02'),
        (0, 'code', '01-line.gs', 'line', '傳送 LINE 訊息', '02'),
        (0, 'code', '02-webhook.gs', 'line', '接收 LINE 訊息', '02'),
        (0, 'code', '03-web-app.gs', 'gas', '網址的入口', '02'),
        (0, 'code', '04-bot-commands.gs', 'gas', '看懂同事的指令', '02'),
        (0, 'code', '05-flex.gs', 'line', '便當卡片', '02'),
        (0, 'code', '06-users.gs', 'line', '記錄使用者', '02'),
        (0, 'code', '07-lunch-remind.gs', 'gas', '提醒還沒訂的人', '03'),
        (0, 'code', '08-lunch-service.gs', 'gas', '訂餐的規則', '02'),
        *tools('02')], '02')
    b = folder(d, 632, 122, 520, 'lunch/worker', '用 Wrangler 部署', 'cf', [
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '04'),
        (1, 'code', 'index.js', 'cf', '核對 LINE 訊息再轉送', '04'),
        (0, 'folder', 'test', 'sheet', '在自己的電腦執行', '04'),
        (1, 'check', 'worker.test.js', 'sheet', '檢查 Worker', '04'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '名稱與部署設定', '04'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', '04'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生', '04'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '04'),
        (0, 'doc', '.gitignore', 'none', '不要上傳的檔案', '04')], '02')
    b = outside(d, 632, b + 18, 520, [('sheet', 'sheet', '菜單、訂單、使用者', '放在「單元08訂便當」試算表'), ('key', 'mail', 'LINE 的金鑰', '存在線上的設定，不寫進程式')])
    return finish(d, max(a, b), PRACTICE)


def lunch_gas(tags):
    """lunch/gas 的 9 個程式，tags 為 {檔名編號: (用途, 標籤)}，其他標示第 02 章。"""
    rows = [('00-line-setup.gs', 'gas', '選單與設定'), ('01-line.gs', 'line', '傳送 LINE 訊息'), ('02-webhook.gs', 'line', '接收 LINE 訊息'),
            ('03-web-app.gs', 'gas', '網址的入口'), ('04-bot-commands.gs', 'gas', '看懂同事的指令'), ('05-flex.gs', 'line', '便當卡片'),
            ('06-users.gs', 'line', '記錄使用者'), ('07-lunch-remind.gs', 'gas', '提醒還沒訂的人'), ('08-lunch-service.gs', 'gas', '訂餐的規則')]
    out = []
    for f, c, m in rows:
        use, tag = tags.get(f[:2], (m, '第 03 章' if f[:2] == '07' else '第 02 章'))
        out.append((0, 'code', f, c, use, tag))
    return out


@fig
def lunch_remind_folders():
    title, now = '第 03 章完成後的 lunch 資料夾', ('新增', '修改')
    d = D('lunch-remind-folders', 1200, 2000, title, '這一章在 lunch/gas 新增 07-lunch-remind.gs，並在 00-line-setup.gs 加上三個設定用的函式。其他程式沿用第 02 章，lunch/worker 第 04 章才建立。', title, '有底色的是這一章新增或修改的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', lunch_gas({
        '00': ('加上 LINE 的設定與檢查', '修改'), '07': ('提醒還沒訂的人', '新增')}), now)
    b = folder(d, 684, 122, 468, 'lunch/gas', '準備專案時產生', 'none', tools('第 02 章'), now)
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '使用者', '放在「單元08訂便當」，記錄誰有訂閱')])
    return finish(d, max(a, b), '第 02 章練習用的 testOrders08.gs，沒有畫在圖裡')


@fig
def lunch_worker_folders():
    title, now = '第 04 章完成後的 lunch 資料夾', '新增'
    d = D('lunch-worker-folders', 1200, 2000, title, '這一章新增 lunch/worker，用 Wrangler 部署到 Cloudflare。lunch/gas 的程式不修改，只要部署成網頁應用程式。機密分別存在 Cloudflare 和 Apps Script 的指令碼屬性，不寫進檔案。', title, '這一章新增 lunch/worker，lunch/gas 的程式不修改')
    a = folder(d, 48, 122, 560, 'lunch/worker', '用 Wrangler 部署到 Cloudflare', 'cf', [
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '新增'),
        (1, 'code', 'index.js', 'cf', '核對 LINE 訊息再轉送', '新增'),
        (0, 'folder', 'test', 'sheet', '在自己的電腦執行', '新增'),
        (1, 'check', 'worker.test.js', 'sheet', '檢查會不會擋下假訊息', '新增'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '名稱與部署設定', '新增'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', '新增'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '新增'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '新增'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '新增')], now)
    b = folder(d, 632, 122, 520, 'lunch/gas', '這一章只部署，不修改', 'gas', [
        (0, 'code', '9 個 .gs 檔', 'gas', '訂便當的程式', '第 02、03 章')], now)
    b = outside(d, 632, b + 18, 520, [
        ('key', 'cf', '存在 Cloudflare 的三個機密', '用 wrangler secret put 設定'),
        ('key', 'gas', '存在指令碼屬性的兩個機密', 'LINE_TOKEN 和 LINE_RELAY_TOKEN'),
        ('chat', 'line', 'Webhook 網址', '在 LINE 後台填入 Worker 的網址')])
    return finish(d, max(a, b), '機密等同密碼，不要寫進程式，也不要貼給 AI', 'bad', 'lock')


@fig
def lunch_practice_folders():
    title, now = '課堂練習會用到的檔案', ('A', 'B', 'C')
    d = D('lunch-practice-folders', 1200, 2000, title, '三題選一題，每題在 lunch/gas 新增一個檔案。練習 A 另外修改 00-line-setup.gs 的選單，練習 B 另外修改 04-bot-commands.gs 的指令。資料放在試算表的公告、通訊錄或待辦工作表。', title, '三題選一題，只會用到標示那一題的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', lunch_gas({
        '00': ('選單加上推播公告', 'A 修改'), '04': ('加上查分機的指令', 'B 修改')}) + [
        (0, 'code', '21-announcement.gs', 'line', '推播部門公告', 'A 新增'),
        (0, 'code', '22-extension.gs', 'line', '查詢分機', 'B 新增'),
        (0, 'code', '23-morning.gs', 'line', '推播今日行程', 'C 新增')], now)
    b = outside(d, 684, 122, 468, [
        ('sheet', 'sheet', '練習 A：公告', '標題、內容、狀態與發送人數'),
        ('sheet', 'sheet', '練習 B：通訊錄', '姓名、部門、職稱與分機'),
        ('sheet', 'sheet', '練習 C：待辦', '加上 Google 日曆今天的行程')], '「單元08訂便當」會多一張工作表')
    b = folder(d, 684, b + 18, 468, 'lunch/worker', '不用修改', 'cf', [
        (0, 'folder', 'src', 'cf', '接收 LINE 訊息', '第 04 章')], now)
    return finish(d, max(a, b), '圖中是參考程式的檔名，自己寫的可以取名為 21-practice08.gs')


@fig
def lunch_ai_folders():
    old = '單元 08'
    d = D('lunch-ai-folders', 1200, 2000, '加入 AI 客服後的 lunch 資料夾', '單元 09 在 lunch/gas 新增五個程式並修改兩個，第 02 章的檔案加上底色。其他程式與 lunch/worker 沿用單元 08。', '加入 AI 客服後的 lunch 資料夾', '有底色的是第 02 章會新增或修改的檔案，其他沿用單元 08')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '00-line-setup.gs', 'gas', '選單加上客服的選項', '02 修改'),
        (0, 'code', '01-gemini.gs', 'ai', '和 Gemini 連線', '02 新增'),
        (0, 'code', '01-knowledge.gs', 'ai', '準備知識庫', '02 新增'),
        (0, 'code', '01-line.gs', 'line', '傳送 LINE 訊息', old),
        (0, 'code', '02-memory.gs', 'ai', '記住前面的對話', '02 新增'),
        (0, 'code', '02-webhook.gs', 'line', '接收 LINE 訊息', old),
        (0, 'code', '03-ai-chat.gs', 'ai', '請 AI 擬稿', '02 新增'),
        (0, 'code', '03-web-app.gs', 'gas', '網址的入口', old),
        (0, 'code', '04-bot-commands.gs', 'gas', '把問題交給 AI', '02 修改'),
        (0, 'code', '05-chat-log.gs', 'ai', '留下對話紀錄', '02 新增'),
        (0, 'code', '05-flex.gs', 'line', '便當卡片', old),
        (0, 'code', '06-users.gs', 'line', '記錄使用者', old),
        (0, 'code', '07-lunch-remind.gs', 'gas', '提醒還沒訂的人', old),
        (0, 'code', '08-lunch-service.gs', 'gas', '訂餐的規則', old)], '02')
    b = folder(d, 684, 122, 468, 'lunch/worker', '不用修改', 'cf', [
        (0, 'folder', 'src', 'cf', '接收 LINE 訊息', old),
        (0, 'folder', 'test', 'sheet', '檢查 Worker', old),
        (0, 'doc', 'wrangler.jsonc', 'cf', '部署設定', old),
        (0, 'doc', 'package.json', 'none', '工具清單', old)], '02')
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '知識庫、對話紀錄', '放在「單元08訂便當」試算表'), ('key', 'mail', 'Gemini 金鑰', '存在指令碼屬性，不寫進程式')])
    return finish(d, max(a, b), '安裝工具時產生的檔案和單元 08 相同，沒有畫在圖裡')


def lunch_ai_gas(tags, extra):
    """單元 09 的 lunch/gas，tags 為 {檔名: (用途, 標籤)}，extra 為第 05 章加入的檔案標籤。"""
    rows = [('00-line-setup.gs', 'gas', '選單與設定'), ('01-gemini.gs', 'ai', '和 Gemini 連線'), ('01-knowledge.gs', 'ai', '準備知識庫'),
            ('01-line.gs', 'line', '傳送 LINE 訊息'), ('02-memory.gs', 'ai', '記住前面的對話'), ('02-webhook.gs', 'line', '接收 LINE 訊息'),
            ('03-ai-chat.gs', 'ai', '請 AI 擬稿'), ('03-web-app.gs', 'gas', '網址的入口'), ('04-bot-commands.gs', 'gas', '把問題交給 AI'),
            ('05-chat-log.gs', 'ai', '留下對話紀錄'), ('05-flex.gs', 'line', '便當卡片'), ('06-users.gs', 'line', '記錄使用者'),
            ('07-lunch-remind.gs', 'gas', '提醒還沒訂的人'), ('08-lunch-service.gs', 'gas', '訂餐的規則')]
    ch02 = {'00-line-setup.gs', '01-gemini.gs', '01-knowledge.gs', '02-memory.gs', '03-ai-chat.gs', '04-bot-commands.gs', '05-chat-log.gs'}
    out = [(0, 'code', f, c, *tags.get(f, (m, '第 02 章' if f in ch02 else '單元 08'))) for f, c, m in rows]
    return out + [(0, 'code', '39-show-letter.gs', 'ai', '印出寄給 AI 的內容', '第 03 章'), (0, 'code', '40-memory-check.gs', 'ai', '測試記憶有沒有分開', extra)]


def lunch_ai_worker(d, y, now):
    return folder(d, 684, y, 468, 'lunch/worker', '不用修改', 'cf', [(0, 'folder', 'src', 'cf', '接收 LINE 訊息', '單元 08')], now)


@fig
def lunch_memory_folders():
    title, now = '第 05 章完成後的 lunch 資料夾', '新增'
    d = D('lunch-memory-folders', 1200, 2000, title, '這一章在 lunch/gas 新增測試用的 40-memory-check.gs，其他程式不修改。對話記憶由 02-memory.gs 存在 Google 的快取，對話紀錄存在試算表。', title, '這一章只新增一個測試用的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', lunch_ai_gas({}, '新增'), now)
    b = outside(d, 684, 122, 468, [
        ('chat', 'ai', '對話記憶', '存在快取，每人最近 5 輪、30 分鐘'),
        ('sheet', 'sheet', '對話紀錄', '放在「單元08訂便當」試算表')])
    b = lunch_ai_worker(d, b + 18, now)
    return finish(d, max(a, b), '39 和 40 開頭的檔案只用來測試，不影響機器人')


@fig
def lunch_review_folders():
    title, now = '第 07 章完成後的 lunch 資料夾', '修改'
    d = D('lunch-review-folders', 1200, 2000, title, '這一章修改 lunch/gas 的 05-chat-log.gs，加上送出真人回覆與產生知識庫建議的功能，其他程式不修改。總務在試算表的對話紀錄審核，建議寫到知識庫建議，確認後再複製到知識庫。', title, '這一章只修改一個檔案，審核的工作在試算表進行')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', lunch_ai_gas({'05-chat-log.gs': ('送出真人回覆、整理建議', '修改')}, '第 05 章'), now)
    b = outside(d, 684, 122, 468, [
        ('sheet', 'sheet', '對話紀錄', '核對草稿，填寫「真人回覆」'),
        ('sheet', 'mail', '知識庫建議', '這一章新增，每次產生都會清空'),
        ('sheet', 'sheet', '知識庫', '確認過的建議，自己複製過來')], '「單元08訂便當」試算表')
    b = lunch_ai_worker(d, b + 18, now)
    return finish(d, max(a, b), 'AI 擬的草稿不會自動送出，要由真人核對')


@fig
def lunch_ai_practice_folders():
    title, now = '課堂練習會用到的檔案', ('A', 'B', 'C', '三題')
    d = D('lunch-ai-practice-folders', 1200, 2000, title, '三題選一題，每題在 lunch/gas 新增一個檔案。使用參考程式時，三題都要加入共用的 30-practice-common.gs。練習 C 想在 LINE 使用指令時，再修改 04-bot-commands.gs。每題使用自己的工作表，不改原本的知識庫。', title, '三題選一題，只看標示那一題的檔案')
    a = folder(d, 48, 122, 612, 'lunch/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '30-practice-common.gs', 'gas', '參考程式的工具', '三題共用'),
        (0, 'code', '31-policy.gs', 'ai', '回答公司規章', 'A 新增'),
        (0, 'code', '32-after-sales.gs', 'ai', '回答售後問題', 'B 新增'),
        (0, 'code', '33-onboarding.gs', 'ai', '協助新人報到', 'C 新增'),
        (0, 'code', '04-bot-commands.gs', 'gas', '加上報到清單的指令', 'C 選做'),
        (0, 'code', '其他 .gs 檔', 'none', '訂便當和 AI 客服的程式', '不用動')], now)
    b = outside(d, 684, 122, 468, [
        ('sheet', 'sheet', '練習 A', '規章知識庫、規章測試結果'),
        ('sheet', 'sheet', '練習 B', '產品知識庫、售後測試結果、待處理'),
        ('sheet', 'sheet', '練習 C', '新人知識庫、報到清單、新人測試結果')], '試算表會新增的工作表')
    return finish(d, max(a, b), '圖中是參考程式的檔名，每題都不改原本的「知識庫」')


@fig
def repair_folders():
    d = new('repair-folders', 'repair', '02', 'repair 分成 gas 和 web。gas 用 clasp 上傳到 Google，有報修規則、通知、LINE 指令與 AI 客服。web 用 Wrangler 部署到 Cloudflare，有報修網頁、管理頁、Worker 程式與每日統計的資料表。')
    a = folder(d, 48, 122, 560, 'repair/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '01-gemini.gs', 'ai', '和 Gemini 連線', '06'),
        (0, 'code', '01-line.gs', 'line', '傳送 LINE 訊息', '02'),
        (0, 'code', '02-memory.gs', 'ai', '記住前面的對話', '06'),
        (0, 'code', '02-webhook.gs', 'line', '接收 LINE 訊息', '02'),
        (0, 'code', '05-chat-log.gs', 'ai', '留下對話紀錄', '06'),
        (0, 'code', '06-users.gs', 'line', '記錄使用者', '02'),
        (0, 'code', '10-setup.gs', 'gas', '選單與範例資料', '02'),
        (0, 'code', '11-repair-service.gs', 'gas', '報修的規則', '02'),
        (0, 'code', '12-api.gs', 'gas', '網頁和 LINE 的入口', '03'),
        (0, 'code', '13-notify.gs', 'gas', '寄確認信與通知', '02'),
        (0, 'code', '14-ai-classify.gs', 'ai', '用 AI 分類報修', '06'),
        (0, 'code', '15-bot-commands.gs', 'gas', '看懂同事的指令', '02'),
        (0, 'code', '16-knowledge.gs', 'gas', '客服的知識庫', '02'),
        (0, 'code', '17-ai-chat.gs', 'ai', '請 AI 擬稿', '06'),
        *tools('02')], '02', rh=39)
    b = folder(d, 632, 122, 520, 'repair/web', '用 Wrangler 部署', 'cf', [
        (0, 'folder', 'public', 'web', '任何人都看得到', '03'),
        (1, 'browser', 'index.html', 'web', '報修網頁', '03'),
        (1, 'browser', 'admin.html', 'web', '總務的管理頁', '04'),
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '03'),
        (1, 'code', 'index.js', 'cf', 'Worker 程式', '03'),
        (0, 'folder', 'migrations', 'cf', '資料庫的設計', '04'),
        (1, 'db', '0001_daily_stats.sql', 'cf', '每日統計', '04'),
        (0, 'folder', 'test', 'sheet', '在自己的電腦執行', '03'),
        (1, 'check', 'worker.test.js', 'sheet', '檢查 Worker', '03'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '名稱與部署設定', '03'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', '03'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生', '03'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '03'),
        (0, 'doc', '.gitignore', 'none', '不要上傳的檔案', '03'),
        (0, 'lock', '.dev.vars', 'bad', '網址與密碼', '03')], '02', rh=39)
    b = outside(d, 632, b + 18, 520, [('sheet', 'sheet', '設備、報修、知識庫', '放在「單元10設備報修」試算表'), ('db', 'cf', '每日統計', '放在 Cloudflare 的 D1，第 04 章加入')])
    return finish(d, max(a, b), PRACTICE)


def repair_gas(ch, tags=None):
    """repair/gas 做到第 ch 章時的程式，tags 為 {檔名: (用途, 標籤)}，其他標示建立的章節。"""
    rows = [('01-gemini.gs', 'ai', '和 Gemini 連線', 6), ('01-line.gs', 'line', '傳送 LINE 訊息', 2), ('02-memory.gs', 'ai', '記住前面的對話', 6),
            ('02-webhook.gs', 'line', '接收 LINE 訊息', 2), ('05-chat-log.gs', 'ai', '留下對話紀錄', 6), ('06-users.gs', 'line', '記錄使用者', 2),
            ('10-setup.gs', 'gas', '選單與範例資料', 2), ('11-repair-service.gs', 'gas', '報修的規則', 2), ('12-api.gs', 'gas', '網頁和 LINE 的入口', 3),
            ('13-notify.gs', 'gas', '寄確認信與通知', 2), ('14-ai-classify.gs', 'ai', '用 AI 分類報修', 6), ('15-bot-commands.gs', 'gas', '看懂同事的指令', 2),
            ('16-knowledge.gs', 'gas', '客服的知識庫', 2), ('17-ai-chat.gs', 'ai', '請 AI 擬稿', 6)]
    return [(0, 'code', f, c, *(tags or {}).get(f, (m, '新增' if n == ch else f'第 0{n} 章'))) for f, c, m, n in rows if n <= ch]


def repair_web(ch, tags=None):
    """repair/web 做到第 ch 章時的檔案，用法和 repair_gas 相同。"""
    rows = [(0, 'folder', 'public', 'web', '任何人都看得到', 3), (1, 'browser', 'index.html', 'web', '報修網頁', 3), (1, 'browser', 'admin.html', 'web', '總務的管理頁', 4),
            (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', 3), (1, 'code', 'index.js', 'cf', 'Worker 程式', 3),
            (0, 'folder', 'migrations', 'cf', '資料庫的設計', 4), (1, 'db', '0001_daily_stats.sql', 'cf', '每日統計', 4),
            (0, 'folder', 'test', 'sheet', '在自己的電腦執行', 3), (1, 'check', 'worker.test.js', 'sheet', '檢查 Worker', 3),
            (0, 'doc', 'wrangler.jsonc', 'cf', '名稱與部署設定', 3), (0, 'doc', 'package.json', 'none', '工具清單與指令', 3),
            (0, 'doc', 'package-lock.json', 'none', '自動產生', 3), (0, 'folder', 'node_modules', 'none', '安裝好的套件', 3),
            (0, 'doc', '.gitignore', 'none', '不要上傳的檔案', 3), (0, 'lock', '.dev.vars', 'bad', '網址與密碼', 3)]
    return [(dep, ic, f, c, *(tags or {}).get(f, (m, '新增' if n == ch else f'第 0{n} 章'))) for dep, ic, f, c, m, n in rows if n <= ch]


TOOLS_HIDDEN = '用 clasp 準備專案時產生的檔案和第 02 章相同，沒有畫在圖裡'


@fig
def repair_web_folders():
    title, now = '第 03 章完成後的 repair 資料夾', '新增'
    d = D('repair-web-folders', 1200, 2000, title, '這一章在 repair/gas 新增 12-api.gs，並新增整個 repair/web 資料夾，有報修網頁、Worker 程式、測試與設定檔。網址與密碼放在 .dev.vars，只留在自己的電腦。', title, '有底色的是這一章新增的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 560, 'repair/web', '用 Wrangler 執行', 'cf', repair_web(3), now)
    a = outside(d, 48, a + 18, 560, [('browser', 'web', '先在自己的電腦測試', '第 04 章才部署到 Cloudflare')], '還沒放到網路上')
    b = folder(d, 632, 122, 520, 'repair/gas', '用 clasp 上傳到 Google', 'gas', repair_gas(3), now)
    return finish(d, max(a, b), '.dev.vars 裡是密碼，不要貼給 AI，也不要上傳到 GitHub', 'bad', 'lock')


@fig
def repair_admin_folders():
    title, now = '第 04 章完成後的 repair 資料夾', ('新增', '修改')
    d = D('repair-admin-folders', 1200, 2000, title, '這一章在 repair/web 新增管理頁與每日統計的資料表設計，修改 Worker、測試與 wrangler.jsonc。repair/gas 只修改 13-notify.gs。最後把網站部署到 Cloudflare。', title, '有底色的是這一章新增或修改的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 560, 'repair/web', '用 Wrangler 部署', 'cf', repair_web(4, {
        'index.js': ('加上密碼與統計', '修改'), 'worker.test.js': ('多檢查密碼與統計', '修改'), 'wrangler.jsonc': ('填入資料庫編號', '修改')}), now)
    b = folder(d, 632, 122, 520, 'repair/gas', '用 clasp 上傳到 Google', 'gas', repair_gas(4, {'13-notify.gs': ('從選單更新狀態', '修改')}), now)
    b = outside(d, 632, b + 18, 520, [('db', 'cf', '每日統計', '放在 D1，本機和線上各有一份'), ('key', 'cf', '線上的三個機密', '用 wrangler secret put 設定')], '線上的 Cloudflare')
    return finish(d, max(a, b), '.dev.vars 不會上傳，線上的機密要另外設定', 'bad', 'lock')


@fig
def repair_line_folders():
    title, now = '第 05 章完成後的 repair 資料夾', '修改'
    d = D('repair-line-folders', 1200, 2000, title, '這一章不新增檔案。repair/web 修改 Worker 與測試，核對 LINE 的簽章再轉送。repair/gas 修改 10-setup.gs，加上 LINE 的設定與檢查。機密存在 Cloudflare 和指令碼屬性。', title, '這一章不新增檔案，只修改有底色的三個檔案')
    a = folder(d, 48, 122, 560, 'repair/web', '用 Wrangler 部署', 'cf', repair_web(5, {
        'index.js': ('加上 LINE 的入口', '修改'), 'worker.test.js': ('多檢查 LINE 的簽章', '修改')}), now)
    b = folder(d, 632, 122, 520, 'repair/gas', '用 clasp 上傳到 Google', 'gas', repair_gas(5, {'10-setup.gs': ('加上 LINE 的設定', '修改')}), now)
    b = outside(d, 632, b + 18, 520, [('key', 'cf', '存在 Cloudflare 的兩個機密', 'LINE_CHANNEL_SECRET、LINE_RELAY_TOKEN'), ('key', 'gas', '存在指令碼屬性', 'LINE_TOKEN、LINE_RELAY_TOKEN')])
    return finish(d, max(a, b), '機密等同密碼，不要寫進程式，也不要貼給 AI', 'bad', 'lock')


@fig
def repair_ai_folders():
    title, now = '第 06 章完成後的 repair 資料夾', ('新增', '修改')
    d = D('repair-ai-folders', 1200, 2000, title, '這一章在 repair/gas 新增五個和 AI 有關的程式，並修改 15-bot-commands.gs 與 16-knowledge.gs。repair/web 不修改。分類結果寫在報修工作表，AI 的草稿寫在對話紀錄。', title, '這一章只改 repair/gas，有底色的是新增或修改的檔案')
    a = folder(d, 48, 122, 612, 'repair/gas', '用 clasp 上傳到 Google', 'gas', repair_gas(6, {
        '15-bot-commands.gs': ('把問題交給 AI', '修改'), '16-knowledge.gs': ('讀取知識庫的內容', '修改')}), now)
    b = outside(d, 684, 122, 468, [
        ('sheet', 'sheet', '報修', 'AI 填寫最右邊的三欄'), ('sheet', 'sheet', '知識庫', 'AI 只能根據這裡的內容回答'),
        ('sheet', 'sheet', '對話紀錄', '核對草稿，填寫「真人回覆」')], '「單元10設備報修」試算表')
    b = outside(d, 684, b + 18, 468, [('key', 'mail', 'Gemini 金鑰', '存在指令碼屬性，不寫進程式')])
    b = folder(d, 684, b + 18, 468, 'repair/web', '不用修改', 'cf', [(0, 'folder', 'src', 'cf', '網頁和 LINE 的入口', '第 03 章')], now)
    return finish(d, max(a, b), TOOLS_HIDDEN)


@fig
def repair_remind_folders():
    title, now = '第 07 章完成後的 repair 資料夾', ('新增', '修改')
    d = D('repair-remind-folders', 1200, 2000, title, '這一章修改 repair/gas 的 13-notify.gs，加上逾期提醒與每日彙整，再新增練習用的 44-preview.gs。每天早上由兩個觸發器執行，repair/web 不修改。', title, '有底色的是這一章新增或修改的檔案，其他檔案不用動')
    a = folder(d, 48, 122, 612, 'repair/gas', '用 clasp 上傳到 Google', 'gas', repair_gas(7, {'13-notify.gs': ('加上逾期提醒與彙整', '修改')}) + [
        (0, 'code', '44-preview.gs', 'gas', '預演逾期名單', '新增')], now)
    b = outside(d, 684, 122, 468, [('clock', 'mail', 'dailySummary', '每天 8 點多，寄出未結案清單'), ('clock', 'mail', 'remindOverdue', '每天 9 點多，提醒逾期的報修')], '每天自動執行的觸發器')
    b = outside(d, 684, b + 18, 468, [('sheet', 'sheet', '報修', '寄出後在「已提醒」填上日期')], '「單元10設備報修」試算表')
    b = folder(d, 684, b + 18, 468, 'repair/web', '不用修改', 'cf', [(0, 'folder', 'src', 'cf', '網頁和 LINE 的入口', '第 03 章')], now)
    return finish(d, max(a, b), '44-preview.gs 只用來練習，測試完可以刪除')


@fig
def repair_practice_folders():
    title, now = '課堂練習會用到的檔案', ('A', 'B', 'C', '三題')
    d = D('repair-practice-folders', 1200, 2000, title, '三題選一題，每題在 repair/gas 新增一個檔案。使用參考程式時，三題都要加入共用的 40-practice-common.gs。練習 A 新增保管人工作表，A 和 B 在報修工作表最右邊各多一欄，練習 C 不改試算表。', title, '三題選一題，只看標示那一題的檔案')
    a = folder(d, 48, 122, 612, 'repair/gas', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '40-practice-common.gs', 'gas', '參考程式的工具', '三題共用'),
        (0, 'code', '41-keeper.gs', 'mail', '通知設備的保管人', 'A 新增'),
        (0, 'code', '42-record.gs', 'mail', '寄出維修紀錄', 'B 新增'),
        (0, 'code', '43-weekly.gs', 'ai', '寄出主管週報', 'C 新增'),
        (0, 'code', '01-gemini.gs', 'ai', '替週報寫摘要', 'C 使用'),
        (0, 'code', '其他 .gs 檔', 'none', '報修系統的程式', '不用動')], now)
    b = outside(d, 684, 122, 468, [
        ('sheet', 'sheet', '練習 A', '多「保管人」，報修多「已通知保管人」'),
        ('sheet', 'sheet', '練習 B', '報修多一欄「紀錄寄出時間」'),
        ('sheet', 'sheet', '練習 C', '只讀取報修，不改試算表')], '試算表的變化')
    return finish(d, max(a, b), '圖中是參考程式的檔名，自己寫的檔案可以取別的名字')


@fig
def unit11_folders():
    d = new('unit11-folders', 'unit11', '06', 'unit11 有兩個請 AI 寫的程式，以及用 clasp 準備專案時產生的設定檔。程式放在「單元11 程式練習」，讀取另一份「單元11 MCP 練習」的資料。')
    a = folder(d, 48, 122, 560, 'unit11', '用 clasp 上傳到 Google', 'gas', [
        (0, 'code', '01-preview-reminders.gs', 'gas', '計算有效報名數', '06'),
        (0, 'code', '02-draft-reminders.gs', 'gas', '建立提醒信草稿', '06'),
        *tools('06')], '06')
    b = folder(d, 632, 122, 520, 'gas-course', '最外層', 'none', [(0, 'doc', 'AGENTS.md', 'gas', '加上兩條規則', '04 修改')], '06')
    b = outside(d, 632, b + 18, 520, [('code', 'gas', '單元11 程式練習', '空白試算表，只用來放 unit11 的程式'), ('sheet', 'sheet', '單元11 MCP 練習', '活動與報名資料，第 03 章建立'), ('mail', 'mail', '提醒信草稿', '放在 Gmail 草稿匣，不會寄出')])
    return finish(d, max(a, b), PRACTICE)


@fig
def unit12_folders():
    title, now = '第 02 章完成後的 unit12 資料夾', '新增'
    d = D('unit12-folders', 1200, 2000, title, 'unit12 是練習用的 Worker 專案，有 src/index.js、wrangler.jsonc、package.json 等檔案，用 Wrangler 部署到 Cloudflare。執行記錄和第 06 章建立的 D1 都在線上，不在這個資料夾。', title, '全部都是這一章新增的檔案，右邊是線上的東西')
    a = folder(d, 48, 122, 612, 'unit12', '用 Wrangler 部署到 Cloudflare', 'cf', [
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', '新增'),
        (1, 'code', 'index.js', 'cf', '查詢活動的報名率', '新增'),
        (0, 'doc', 'wrangler.jsonc', 'cf', '名稱，並開啟執行記錄', '新增'),
        (0, 'doc', 'package.json', 'none', '工具清單與指令', '新增'),
        (0, 'doc', 'package-lock.json', 'none', '自動產生，不用修改', '新增'),
        (0, 'folder', 'node_modules', 'none', '安裝好的套件', '新增'),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', '新增')], now)
    b = outside(d, 684, 122, 468, [
        ('code', 'cf', 'unit12-practice', '部署後的 Worker，任何人都能開啟'),
        ('clock', 'mail', '執行記錄', '只有你看得到，第 04、05 章使用'),
        ('db', 'cf', 'D1 練習資料庫', '第 06 章建立，練習完就刪除')], '線上的 Cloudflare')
    return finish(d, max(a, b), 'E003 故意沒有名額，後面用來練習找錯誤')


def unit12_dir(d, x, y, w, sub, now, js=('查詢活動的報名率', '第 02 章')):
    """第 02 章之後的 unit12，js 為 index.js 的 (用途, 標籤)。"""
    old = '第 02 章'
    return folder(d, x, y, w, 'unit12', sub, 'cf', [
        (0, 'folder', 'src', 'cf', '在 Cloudflare 執行', old), (1, 'code', 'index.js', 'cf', *js),
        (0, 'doc', 'wrangler.jsonc', 'cf', '名稱，並開啟執行記錄', old), (0, 'doc', 'package.json', 'none', '工具清單與指令', old),
        (0, 'doc', 'package-lock.json', 'none', '自動產生', old), (0, 'folder', 'node_modules', 'none', '安裝好的套件', old),
        (0, 'doc', '.gitignore', 'none', '不要上傳到 GitHub 的檔案', old)], now)


@fig
def unit12_connect_folders():
    title, now = '第 03 章完成後的 gas-course 資料夾', '修改'
    d = D('unit12-connect-folders', 1200, 2000, title, '這一章只修改 gas-course 最外層的 AGENTS.md，加上三條規則，unit12 不用修改。連線的網址加在 AI 工具的設定，授權存在 Cloudflare。', title, '這一章只修改 AGENTS.md，unit12 的檔案不用動')
    a = folder(d, 48, 122, 612, 'gas-course', '最外層', 'gas', [(0, 'doc', 'AGENTS.md', 'gas', '加上三條 Cloudflare 的規則', '修改')], now)
    a = unit12_dir(d, 48, a + 18, 612, '不用修改', now)
    b = outside(d, 684, 122, 468, [
        ('plug', 'ai', 'AI 工具的設定', '加入 Cloudflare 官方的 MCP 網址'),
        ('lock', 'cf', 'Cloudflare 的授權', '選 Read only，只能讀取')])
    return finish(d, max(a, b), '連線不用填金鑰，也不要把密碼貼給 AI', 'bad', 'lock')


@fig
def unit12_fix_folders():
    title, now = '第 05 章完成後的 unit12 資料夾', '修改'
    d = D('unit12-fix-folders', 1200, 2000, title, '這一章只修改 src/index.js，補上 E003 的名額，再用 Wrangler 部署。AI 從 Cloudflare 線上的執行記錄找出錯誤原因。', title, '這一章只修改一個檔案，再由你自己部署')
    a = unit12_dir(d, 48, 122, 612, '用 Wrangler 部署到 Cloudflare', now, ('補上 E003 的名額', '修改'))
    b = outside(d, 684, 122, 468, [
        ('clock', 'mail', '執行記錄', 'AI 從這裡找到「E003 沒有設定名額」'),
        ('code', 'cf', 'unit12-practice', '部署後，E003 的報名率顯示 20')], '線上的 Cloudflare')
    return finish(d, max(a, b), '先改電腦裡的檔案再部署，線上和電腦才會一致')


@fig
def unit12_d1_folders():
    title, now = '第 06 章的檔案與線上資料庫', '無'
    d = D('unit12-d1-folders', 1200, 2000, title, '這一章不新增也不修改檔案。AI 透過模型情境協定（MCP）直接在 Cloudflare 線上建立 D1 資料庫 unit12-practice 和資料表 signups，練習完自己刪除，再收回權限。', title, '電腦裡的檔案都不用動，變化都在線上')
    a = unit12_dir(d, 48, 122, 612, '不用修改', now, ('查詢活動的報名率', '第 05 章'))
    b = outside(d, 684, 122, 468, [
        ('db', 'cf', 'D1 資料庫 unit12-practice', '請 AI 建立，練習完自己刪除'),
        ('sheet', 'cf', '資料表 signups', '放在資料庫裡，有三筆虛構資料'),
        ('lock', 'bad', 'D1 的寫入權限', '只在這一章開啟，最後收回')], '線上的 Cloudflare')
    return finish(d, max(a, b), '資料夾裡沒有留下建立資料表的檔案，正式的網站要寫成檔案')


@fig
def unit12_practice_folders():
    title, now = '課堂練習會用到的檔案', ('A', 'B', 'C')
    d = D('unit12-practice-folders', 1200, 2000, title, '三題選一題，都只查詢，不修改線上的東西。只有練習 C 會在 gas-course 新增網站盤點.md，練習 A 和 B 的結果留在對話裡。', title, '三題選一題，只有練習 C 會新增檔案')
    a = folder(d, 48, 122, 560, 'gas-course', '最外層', 'gas', [
        (0, 'doc', '網站盤點.md', 'gas', '交接用的盤點表', 'C 新增'),
        (0, 'doc', 'AGENTS.md', 'gas', 'AI 要遵守的規則', '不用動'),
        (0, 'folder', 'unit12', 'cf', '練習用的網站', '不用動'),
        (0, 'folder', '其他單元', 'none', 'C 只看網站的名稱', '不用動')], now)
    b = outside(d, 632, 122, 520, [
        ('clock', 'mail', '練習 A', '查執行記錄，結果留在對話裡'),
        ('doc', 'ai', '練習 B', '查官方文件，結果留在對話裡'),
        ('code', 'cf', '練習 C', '查所有 Worker，確認後才存成檔案')], '要請 AI 查的資料')
    return finish(d, max(a, b), '盤點表只寫機密的名稱，不寫內容', 'bad', 'lock')
