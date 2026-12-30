"""入門及辦公自動化 與 clasp 的圖解。"""
from kit import D, C, INK, MUTE, LINE

ALL = []
def fig(f): ALL.append(f); return f


@fig
def ai_coding_loop():
    d = D('ai-coding-loop', 1200, 600, '與人工智慧（AI）協作寫程式的循環', '先描述需求，取得程式後用少量資料測試。結果不對時回報錯誤並只改一處，再測一次。結果正確後讀懂程式，改成自己需要的樣子。', '和人工智慧（AI）一起寫程式', '每次只改一處，改完就用同一份資料再測')
    d.badge(1, 66, 150, 'web'); d.t(94, 157, '描述需求', 22, 700)
    d.r(48, 180, 300, 176, 14, C['web'][1], C['web'][2])
    for i, (a, b) in enumerate([('環境', '綁定試算表'), ('輸入', '商品、單價'), ('處理', '單價 × 數量'), ('輸出', '從 A1 寫入')]):
        d.t(68, 216 + i * 38, a, 18, 700, C['web'][0]); d.t(124, 216 + i * 38, b, 18)
    d.badge(2, 446, 150, 'gas'); d.t(474, 157, '取得程式與說明', 22, 700)
    d.code(428, 180, 340, ['// 小計＝單價 × 數量', 'function createQuote() {', '  const total = 12 * 3;', '}'], '程式碼.gs', h=176)
    d.badge(3, 866, 150, 'sheet'); d.t(894, 157, '用少量資料測試', 22, 700)
    d.sheet(848, 184, [100, 80, 90], [['單價', '數量', '小計'], ['12', '3', '36'], ['12', '4', '48']], hl={(1, 2), (2, 2)}, hc='sheet')
    d.t(848, 346, '和自己手算的結果相同嗎？', 18, 600, C['sheet'][0])
    d.arrow([(352, 268), (422, 268)], c='gas'); d.arrow([(772, 268), (842, 268)], c='gas')
    d.arrow([(880, 366), (880, 440)], '不同', 'bad', at=(880, 398))
    d.arrow([(1070, 366), (1070, 440)], '相同', 'sheet', at=(1070, 398))
    d.card(746, 446, 230, 120, '4 回報錯誤', ['訊息、行號、', '預期與實際結果'], 'bad')
    d.card(992, 446, 160, 120, '6 讀懂', ['再改成自己', '要的樣子'], 'sheet')
    d.card(428, 446, 270, 120, '5 只改一處', ['先說明原因，', '再請 AI 修改'], 'mail')
    d.arrow([(740, 506), (704, 506)], c='bad')
    d.arrow([(422, 506), (390, 506), (390, 300), (422, 300)], '再測一次', 'mail', at=(390, 412))
    return d


@fig
def ai_sheet_report():
    d = D('ai-sheet-report', 1200, 640, '用 Workspace AI 把訂單整理成報表', '左邊的訂單只有數量、單價和付款狀態。右邊加上小計，未付款整列標成紅色，付款狀態變成下拉式選單，並算出總金額 226,700、未付款 52,200 和各業務的業績。', '同一份訂單，整理後主管一眼就看懂', '不寫程式，請試算表右側的人工智慧（AI）直接修改')
    raw = [['林志明', '3', '32000', '已付款'], ['陳雅婷', '5', '7500', '已付款'], ['張家豪', '4', '6800', '未付款'], ['王美玲', '20', '850', '已付款'], ['林志明', '10', '2400', '已付款'], ['陳雅婷', '2', '12500', '未付款']]
    d.t(48, 142, '整理前', 20, 700, MUTE)
    d.sheet(48, 158, [84, 58, 84, 84], [['業務', '數量', '單價', '狀態']] + raw, '訂單', size=16, letters=False)
    d.arrow([(372, 322), (472, 322)], c='ai'); d.icon('spark', 422, 290, 32, C['ai'][0], 2)
    d.t(492, 142, '整理後', 20, 700, C['sheet'][0])
    rows = sorted(raw, key=lambda r: -int(r[1]) * int(r[2]))
    out = [[n, q, f'{int(p):,}', s + ' ▾', f'{int(q) * int(p):,}'] for n, q, p, s in rows]
    red = {(i + 1, j) for i, r in enumerate(rows) if r[3] == '未付款' for j in range(5)}
    d.sheet(492, 158, [80, 54, 78, 98, 82], [['業務', '數量', '單價', '狀態', '小計']] + out, '訂單_報表練習', hl=red, hc='bad', size=16, letters=False)
    d.sheet(916, 158, [130, 106], [['總金額', '226,700'], ['未付款金額', '52,200'], ['平均每筆', '37,783']], '重點數字', size=16, letters=False, head=False)
    d.sheet(916, 330, [130, 106], [['業務', '業績'], ['林志明', '120,000'], ['陳雅婷', '62,500'], ['張家豪', '27,200'], ['王美玲', '17,000'], ['總計', '226,700']], '業務彙總', size=16, letters=False)
    d.t(492, 494, '小計用公式，金額加千分位', 17, fill=MUTE)
    d.t(492, 522, '未付款自動變紅，狀態用選的', 17, fill=MUTE)
    d.note(48, 612, '核對：業務彙總的總計，要和總金額相同', 'sheet')
    return d


@fig
def gas_editor():
    d = D('gas-editor', 1200, 640, 'Apps Script 編輯器與執行結果', '在編輯器選擇函式並執行。圖中執行 writeCheckTime，它把「訂單檢查完成」和目前時間寫進「工作表1」的 A1 與 A2。', '在編輯器執行第一支程式', '畫面為示意，按鈕位置可能隨 Google 改版調整')
    d.r(48, 122, 690, 470, 14, '#FFFFFF', C['gas'][2], 1.8)
    d.r(48, 122, 690, 52, 14, C['gas'][1], None); d.r(48, 150, 690, 24, 0, C['gas'][1], None)
    d.t(70, 156, '程式入門練習', 19, 700, C['gas'][0])
    d.r(300, 130, 100, 36, 8, C['web'][0], None); d.icon('play', 324, 148, 17, '#FFFFFF', 2); d.t(342, 155, '執行', 18, 700, '#FFFFFF')
    d.r(412, 130, 190, 36, 8, '#FFFFFF', C['mail'][0], 2.4); d.t(426, 155, 'writeCheckTime', 17, 600, mono=True); d.t(582, 154, '▾', 18, fill=MUTE)
    d.t(66, 208, '檔案', 16, 700, MUTE); d.r(58, 220, 134, 36, 8, C['gas'][1], None); d.t(70, 244, '程式碼.gs', 17, 600)
    d.raw(f'<path d="M202 174V592M202 456H738" stroke="{LINE}" stroke-width="1.5"/>')
    d.code(214, 186, 512, ['function writeCheckTime() {', '  const sheet = SpreadsheetApp', '    .getActiveSpreadsheet()', "    .getSheetByName('工作表1');", "  sheet.getRange('A1:A2').setValues([", "    ['訂單檢查完成'], [new Date()]", '  ]);', '}'], h=258)
    d.t(220, 486, '執行記錄', 17, 700)
    d.t(220, 520, '開始執行', 17, fill=MUTE); d.t(220, 548, '執行完畢', 17, fill=MUTE)
    d.badge(1, 507, 118, 'mail'); d.badge(2, 350, 118, 'web'); d.badge(3, 724, 482, 'gas')
    for i, (n, a, b, c) in enumerate([(1, '選擇函式', '這裡選的是 writeCheckTime', 'mail'), (2, '按「執行」', '第一次可能要求授權', 'web'), (3, '查看執行記錄', '錯誤訊息也會出現在這裡', 'gas')]):
        y = 146 + i * 72; d.badge(n, 796, y, c); d.t(824, y + 2, a, 21, 700); d.t(824, y + 30, b, 18, fill=MUTE)
    s = d.sheet(780, 404, [300], [['訂單檢查完成'], ['目前的日期時間']], '工作表1', hl={(0, 0), (1, 0)}, hc='sheet', head=False, size=19)
    d.badge(4, 924, 421, 'sheet'); d.t(780, 578, '回到「工作表1」，核對 A1 與 A2', 19, 700, C['sheet'][0])
    d.arrow([(742, 330), (760, 330), (760, 484), (774, 484)], c='sheet')
    return d


@fig
def error_message():
    d = D('error-message', 1200, 560, '錯誤訊息的四個線索', '錯誤訊息依序提供錯誤類型、原因、函式名稱與檔案行號。範例第 18 行找不到名為成績單的工作表，因此 sheet 是 null。', '從錯誤訊息找到要檢查的地方', '先看原因，再回到指定的檔案與行號')
    d.r(48, 124, 1104, 116, 14, C['bad'][1], C['bad'][2], 1.8)
    d.t(72, 172, 'TypeError', 21, 700, C['bad'][0], mono=True)
    d.t(196, 172, ": Cannot read properties of null (reading 'getRange')", 21, 600, mono=True)
    d.t(120, 216, 'bug2', 21, 700, C['gas'][0], mono=True); d.t(190, 216, '@', 21, mono=True); d.t(222, 216, '05-buggy.gs:18', 21, 700, C['web'][0], mono=True)
    for x, w, n, a, b, c in [(48, 250, 1, '錯誤類型', '用錯了資料的種類', 'bad'), (314, 330, 2, '原因', '在 null（沒有東西）上取範圍', 'mail'), (660, 226, 3, '函式', '錯誤發生在 bug2', 'gas'), (902, 250, 4, '檔案與行號', '05-buggy.gs 第 18 行', 'web')]:
        d.r(x, 264, w, 84, 12, '#FFFFFF', C[c][2], 1.8); d.badge(n, x + 30, 294, c); d.t(x + 56, 301, a, 20, 700, C[c][0]); d.t(x + 18, 333, b, 18, fill=MUTE, box=(x, x + w))
    d.code(48, 374, 690, ["17   const sheet = ….getSheetByName('成績單');", ("18   sheet.getRange('A1').setValue('測試');", '#FFB4AB')], '05-buggy.gs', size=18, lh=32)
    d.arrow([(744, 442), (792, 442)], c='bad')
    d.card(798, 384, 354, 116, '往前一行找原因', ['沒有「成績單」工作表，', '所以 sheet 是 null'], 'bad', 'sheet')
    d.note(48, 534, '修正方向：確認工作表名稱，或在找不到時先顯示提醒', 'sheet')
    return d


@fig
def clasp_flow():
    d = D('clasp-flow', 1200, 600, '用 clasp 同步電腦與 Apps Script', 'AI 工具修改電腦上的 gs 檔，檢查差異後執行 clasp push 上傳。線上編輯器的修改用 clasp pull 下載。上傳後重新整理編輯器，就能看到新的程式。', '用 clasp 同步電腦與雲端的程式', '從試算表自動化 起，人工智慧（AI）直接修改電腦上的檔案')
    d.panel(48, 126, 400, 350, '電腦上的 gas-course', 'web', 'folder')
    d.code(68, 176, 360, ['unit02/', '  .clasp.json', '  00-sample-data.gs', ('  03-sales-report.gs　已修改', '#F7D774')], 'AI 工具')
    d.card(68, 352, 360, 104, 'AI 修改，你檢查差異', ['確認後再自己執行上傳'], 'ai', 'spark')
    d.panel(752, 126, 400, 350, 'Google 雲端', 'gas', 'cloud')
    d.card(772, 180, 360, 108, 'Apps Script 專案', ['在編輯器執行與查看記錄'], 'gas', 'code')
    d.card(772, 348, 360, 108, '綁定的試算表', ['核對程式寫入的結果'], 'sheet', 'sheet')
    d.arrow([(952, 294), (952, 342)], '執行', 'gas', at=(1000, 318))
    d.arrow([(454, 236), (746, 236)], c='web'); d.t(600, 190, 'npx clasp push', 20, 700, C['web'][0], 'middle', True); d.t(600, 218, '上傳，取代線上檔案', 18, fill=MUTE, a='middle')
    d.arrow([(746, 380), (454, 380)], c='gas'); d.t(600, 336, 'npx clasp pull', 20, 700, C['gas'][0], 'middle', True); d.t(600, 364, '下載線上最新版本', 18, fill=MUTE, a='middle')
    d.note(48, 526, '開始修改前先 pull，避免蓋掉線上較新的程式', 'mail', 'bell')
    d.note(48, 566, 'push 完成後，重新整理線上編輯器，才會看到新的程式', 'web', 'bell')
    return d


@fig
def course_folders():
    d = D('course-folders', 1200, 620, '課程資料夾的樣子', 'gas-course 最外層放 AGENTS.md、.gitignore 和 clasp-creds.json。unit02 有自己的 package.json、.clasp.json 和程式。catalog 分成 gas 和 web，一個裝 clasp，一個裝 Wrangler。', '每個專案有自己的資料夾和工具', '最外層只放共用的檔案，不安裝工具')
    def tree(x, y, w, rows):
        for i, (dep, ic, s, c, m) in enumerate(rows):
            yy = y + i * 46
            if dep: d.raw(f'<path d="M{x + dep * 32 - 18} {yy - 32}V{yy - 6}h12" fill="none" stroke="#9FB0C0" stroke-width="1.5"/>')
            d.icon(ic, x + dep * 32 + 10, yy - 6, 23, C[c][0], 1.9); d.t(x + dep * 32 + 30, yy, s, 18, 600 if ic == 'folder' else 400)
            if m: d.t(x + w, yy, m, 17, fill=MUTE, a='end')
    d.panel(48, 126, 536, 420, 'gas-course 最外層與一般單元', 'web', 'folder')
    tree(72, 204, 488, [(0, 'doc', 'AGENTS.md', 'none', '人工智慧（AI）要遵守的規則'), (0, 'doc', '.gitignore', 'none', '不要上傳的檔案'), (0, 'key', 'clasp-creds.json', 'mail', 'clasp 的識別證'), (0, 'folder', 'unit02', 'web', '一個專案'), (1, 'doc', 'package.json', 'none', '安裝 clasp'), (1, 'doc', '.clasp.json', 'none', '對應線上專案'), (1, 'code', '00-sample-data.gs', 'gas', '請 AI 寫的程式')])
    d.panel(616, 126, 536, 420, 'gas-course 裡的網站專案', 'cf', 'folder')
    tree(640, 204, 488, [(0, 'folder', 'catalog', 'web', '型錄網站'), (1, 'folder', 'gas', 'gas', 'Apps Script 專案'), (2, 'doc', 'package.json', 'none', '安裝 clasp'), (2, 'doc', '.clasp.json', 'none', '對應線上專案'), (1, 'folder', 'web', 'cf', 'Cloudflare 專案'), (2, 'doc', 'package.json', 'none', '安裝 Wrangler'), (2, 'doc', 'wrangler.jsonc', 'none', '部署的設定')])
    d.note(48, 594, '一個 Apps Script 專案對應一個資料夾，不要混放', 'mail', 'bell')
    return d


@fig
def project_types():
    d = D('project-types', 1200, 640, '綁定專案與獨立專案', '從試算表選單開啟的綁定專案屬於那一份試算表，用 getActiveSpreadsheet 取得它。獨立專案在 script.google.com 建立，不屬於任何試算表，用 openById 指定要開啟哪一份。兩種專案分成左右兩區，彼此沒有關聯。', '程式放在哪裡？兩種 Apps Script 專案', '綁定專案跟著一份試算表，獨立專案自己存在雲端硬碟')
    d.panel(48, 122, 500, 440, '綁定專案（Container-bound）', 'sheet', 'sheet')
    s = d.sheet(76, 178, [120, 90, 90], [['品名', '數量', '單價'], ['鉛筆', '3', '12']], '程式入門練習')
    d.code(76, 404, 444, [('getActiveSpreadsheet()', '#F7D774'), '// 取得綁定的這份試算表'], '專案「程式入門練習」')
    d.arrow([(170, s['end'] + 6), (170, 398)], '擴充功能 → Apps Script', 'gas', both=True, at=(290, 360))
    d.t(76, 548, '程式跟著這一份試算表', 18, 600, C['sheet'][0])
    d.panel(652, 122, 500, 440, '獨立專案（Standalone）', 'gas', 'code')
    d.code(680, 178, 444, [("openById('試算表ID')", '#F7D774'), '// 用 ID 指定要開啟的試算表'], '在 script.google.com 建立')
    for x, n, v in [(680, '訂單', 'A001'), (916, '報名', 'R0001')]:
        t = d.sheet(x, 404, [104, 104], [['編號', '狀態'], [v, '完成']], n, letters=False, rh=40)
        d.arrow([(x + 150, 290), (x + 150, 436)], c='sheet')
    d.t(948, 366, '有權限就能讀寫', 18, 600, C['sheet'][0], 'middle')
    d.t(680, 548, '程式不屬於任何一份試算表', 18, 600, C['gas'][0])
    d.note(48, 606, '這是兩種不同的專案，建立時選其中一種，這門課主要使用綁定專案', 'sheet')
    return d


@fig
def sheet_hierarchy():
    d = D('sheet-hierarchy', 1200, 640, '試算表的階層', '程式先取得試算表，再依名稱找到業績工作表，接著選取 B2 範圍，最後取得林志明這個值。', '程式一層一層找到儲存格', '從整份試算表開始，直到取得「林志明」')
    d.r(48, 126, 560, 440, 16, C['sheet'][1], C['sheet'][2], 2)
    d.badge(1, 80, 160, 'sheet'); d.t(108, 167, '試算表（Spreadsheet）', 20, 700, C['sheet'][0])
    d.r(74, 192, 508, 312, 12, '#FFFFFF', C['web'][0], 2.4)
    d.badge(2, 106, 224, 'web'); d.t(134, 231, '工作表（Sheet）「業績」', 20, 700, C['web'][0])
    s = d.sheet(96, 256, [72, 108, 78, 78, 78], [['員編', '姓名', '10月', '11月', '12月'], ['1', '林志明', '85', '92', '78'], ['2', '陳美華', '72', '65', '58'], ['3', '王美玲', '95', '88', '91']], hl={(1, 1)}, hc='mail', rh=42, size=19)
    d.outline(s[1, 1], s[1, 1]); d.t(96, 484, '範圍（Range）B2，裡面的值是「林志明」', 18, 600, C['mail'][0])
    d.r(74, 516, 128, 34, 8, '#FFFFFF', C['web'][0], 2); d.t(138, 540, '業績', 18, 700, C['web'][0], 'middle')
    d.r(210, 516, 128, 34, 8, '#F4F7FA', LINE); d.t(274, 540, '訂單', 18, fill=MUTE, a='middle')
    for i, (n, c, a, b) in enumerate([(1, 'sheet', '取得這份試算表', 'getActiveSpreadsheet()'), (2, 'web', '依名稱找到工作表', "getSheetByName('業績')"), (3, 'mail', '選取儲存格範圍', "getRange('B2')"), (4, 'gas', '取得裡面的值', "getValue()")]):
        y = 126 + i * 112; d.r(650, y, 502, 92, 14, '#FFFFFF', C[c][2], 1.8); d.badge(n, 684, y + 46, c)
        d.t(718, y + 38, a, 20, 700); d.t(718, y + 70, b, 19, fill=C[c][0], mono=True)
        if i < 3: d.arrow([(684, y + 94), (684, y + 108)], c='none')
    d.note(48, 610, '工作表名稱要和分頁文字完全相同，否則會得到 null', 'bad', 'bell')
    return d


@fig
def range_numbers():
    d = D('range-numbers', 1200, 560, 'getRange 四個數字的意思', 'getRange(2, 2, 3, 4) 從第 2 列第 2 欄開始，選取 3 列 4 欄，結果是 B2 到 E4。', '用四個數字選取 B2:E4', '範圍（Range）的列與欄都從 1 開始數')
    s = d.sheet(48, 150, [82, 112, 90, 90, 90], [['員編', '姓名', '10月', '11月', '12月'], ['1', '林志明', '85', '92', '78'], ['2', '陳美華', '72', '65', '58'], ['3', '王美玲', '95', '88', '91'], ['4', '張家傑', '45', '52', '60']], rh=50, size=20, hl={(r, c) for r in (1, 2, 3) for c in (1, 2, 3, 4)}, hc='web')
    d.outline(s[1, 1], s[3, 4], 'web')
    x0, y0 = s[1, 1][0], s[1, 1][1]; x1 = s[3, 4][0] + 90; y1 = s[3, 4][1] + 50
    d.arrow([(x0 + 4, 466), (x1 - 4, 466)], '4 欄', 'sheet', both=True, at=((x0 + x1) / 2, 466), size=19)
    d.arrow([(578, y0 + 4), (578, y1 - 4)], '3 列', 'mail', both=True, size=19)
    d.r(660, 150, 492, 96, 14, '#1E2B3A', None)
    x = d.t(688, 208, 'getRange(', 28, 700, '#E6EDF5', mono=True)
    for v, col in (('2', '#9CC4FF'), (', ', '#E6EDF5'), ('2', '#D3B5FF'), (', ', '#E6EDF5'), ('3', '#F7D774'), (', ', '#E6EDF5'), ('4', '#8FE0AE'), (')', '#E6EDF5')):
        x = d.t(x, 208, v, 28, 700, col, mono=True)
    for i, (v, a, b, c) in enumerate([('2', '起始列', '從第 2 列開始', 'web'), ('2', '起始欄', '從第 2 欄（B）開始', 'ai'), ('3', '列數', '往下取 3 列', 'mail'), ('4', '欄數', '往右取 4 欄', 'sheet')]):
        y = 292 + i * 48; d.badge(v, 690, y, c); d.t(722, y + 7, a, 20, 700, C[c][0]); d.t(818, y + 7, b, 20)
    d.note(48, 522, '後兩個數字是「數量」，不是結束的位置。寫成 getRange(\'B2:E4\') 會選到相同範圍', 'web')
    return d


@fig
def sheet_cell_to_object():
    d = D('sheet-cell-to-object', 1200, 600, '從儲存格到欄位名稱', '試算表 B2 的林志明，在包含標題的二維陣列中是 values[1][1]，轉成物件後可以用 record 的姓名欄位取得。', '同一個「林志明」的三種找法', '儲存格從 1 開始數，陣列（Array）從 0 開始數')
    d.t(48, 142, '1 試算表：第 2 列、B 欄', 20, 700, C['sheet'][0])
    s = d.sheet(48, 158, [76, 110, 80], [['員編', '姓名', '10月'], ['1', '林志明', '85'], ['2', '陳美華', '72']], hl={(1, 1)}, rh=46, size=20)
    d.outline(s[1, 1], s[1, 1])
    d.arrow([(358, 256), (430, 256)], c='gas'); d.t(394, 232, '讀取', 17, 600, MUTE, 'middle')
    d.t(440, 142, '2 二維陣列：values[1][1]', 20, 700, C['mail'][0])
    for i in range(3): d.t(516 + [38, 126, 214][i], 176, f'[{i}]', 17, 700, C['mail'][0] if i == 1 else MUTE, 'middle', True)
    for r, row in enumerate([['員編', '姓名', '10月'], ['1', "林志明", '85'], ['2', "陳美華", '72']]):
        y = 190 + r * 50; d.t(496, y + 30, f'[{r}]', 17, 700, C['mail'][0] if r == 1 else MUTE, 'end', True)
        for c, v in enumerate(row):
            on = r == 1 and c == 1; d.r(510 + c * 88, y, 82, 44, 8, C['mail'][1] if on else '#F4F7FA', C['mail'][0] if on else LINE, 2.4 if on else 1.2)
            d.t(551 + c * 88, y + 29, v, 19, 700 if on else 400, a='middle')
    d.arrow([(784, 256), (842, 256)], c='gas'); d.t(812, 232, '轉換', 17, 600, MUTE, 'middle')
    d.t(852, 142, "3 物件：record['姓名']", 20, 700, C['web'][0])
    d.r(852, 158, 300, 178, 14, C['web'][1], C['web'][2], 1.8)
    for i, (k, v) in enumerate([('員編', '1'), ('姓名', "'林志明'"), ('10月', '85')]):
        y = 176 + i * 50; on = i == 1
        if on: d.r(864, y, 276, 44, 8, '#FFFFFF', C['web'][0], 2.4)
        d.t(882, y + 29, k, 20, 700, C['web'][0]); d.t(960, y + 29, v, 20, 700 if on else 400, mono=True)
    d.code(48, 376, 528, ["const values = sheet", '  .getDataRange().getValues();', ("values[1][1]        // '林志明'", '#F7D774')], '用位置讀取', size=18, lh=30)
    d.code(624, 376, 528, ["const records = getRecords('業績');", "const record = records[0];", ("record['姓名']      // '林志明'", '#9CC4FF')], '用欄位名稱讀取', size=18, lh=30)
    d.note(48, 566, '欄位順序改變時，欄位名稱仍然找得到正確資料', 'web')
    return d


@fig
def batch_vs_loop():
    d = D('batch-vs-loop', 1200, 560, '逐格寫入與批次寫入', '寫入 200 列兩欄資料時，逐格 setValue 要呼叫 400 次，先整理成二維陣列再用 setValues 只要呼叫 1 次。', '寫入 200 列資料，要呼叫服務幾次？', '先在程式裡整理好，再一次寫回試算表')
    for x, c, h, n, code in [(48, 'bad', '逐格寫入', '400 次', ['for (…) {', "  getRange(i, 1).setValue(…);", '  getRange(i, 2).setValue(…);', '}']), (620, 'sheet', '批次寫入', '1 次', ['for (…) {', '  data.push([…]);', '}', 'getRange(…).setValues(data);'])]:
        d.r(x, 122, 532, 340, 16, C[c][1], C[c][2]); d.t(x + 24, 162, h, 24, 700, C[c][0]); d.t(x + 508, 164, n, 28, 700, C[c][0], 'end')
        d.code(x + 20, 184, 492, code, size=17)
    for x, c in ((68, 'bad'), (640, 'sheet')):
        d.tile('code', x, 366, 'gas', 56); d.tile('sheet', x + 436, 366, 'sheet', 56)
    for i in range(6): d.arrow([(134, 352 + i * 17), (494, 352 + i * 17)], c='bad')
    d.r(268, 380, 96, 34, 8, '#FFFFFF', None); d.t(316, 404, '……', 22, 700, C['bad'][0], 'middle')
    d.r(790, 358, 172, 72, 10, '#FFFFFF', C['sheet'][2], 1.8)
    for r in range(3):
        for k in range(2): d.r(806 + k * 72, 367 + r * 19, 66, 14, 3, C['sheet'][2], None)
    d.arrow([(702, 394), (784, 394)], c='sheet'); d.arrow([(968, 394), (1070, 394)], c='sheet')
    d.t(876, 452, '整理好的 200 列', 17, 600, C['sheet'][0], 'middle')
    d.note(48, 512, '讀取也一樣：用一次 getValues() 取得整個範圍，再逐筆處理', 'sheet')
    return d


@fig
def array_methods():
    d = D('array-methods', 1200, 720, '四個常用的陣列方法', '以三位業務的業績為例，filter 篩選、map 取出欄位、sort 排序、reduce 累加。', '四種方法會把資料變成什麼樣子', '用「業績」工作表的前三筆資料比較')
    d.sheet(48, 122, [130, 90, 90, 90], [['姓名', '10月', '11月', '12月'], ['林志明', '85', '92', '78'], ['陳美華', '72', '65', '58'], ['王美玲', '95', '88', '91']], '原始資料', letters=False, rh=40, size=19)
    d.card(520, 150, 632, 130, '原始資料不必重新輸入', ['每種方法都從同一份資料開始，回答不同問題。', '單位為萬元。'], 'gas', 'code')
    P = [(48, 344, 'filter', '篩選', '12 月業績 90 萬以上的人', 'web', [['姓名', '12月'], ['王美玲', '91']], '留下符合條件的資料'),
         (620, 344, 'map', '轉換', '只需要姓名', 'ai', [['姓名'], ['林志明'], ['陳美華'], ['王美玲']], '筆數不變，內容改變'),
         (48, 532, 'sort', '排序', '10 月業績由高到低', 'mail', [['姓名', '10月'], ['王美玲', '95'], ['林志明', '85'], ['陳美華', '72']], '筆數不變，順序改變'),
         (620, 532, 'reduce', '累加', '11 月業績加總', 'sheet', None, '多筆資料合成一個值')]
    for x, y, m, zh, q, c, rows, note in P:
        d.r(x, y, 532, 172, 14, C[c][1], C[c][2], 1.8)
        d.t(x + 20, y + 40, m, 24, 700, C[c][0], mono=True); d.t(x + 128, y + 39, zh, 20, 700)
        d.t(x + 20, y + 84, q, 19, 600); d.t(x + 20, y + 150, note, 17, fill=MUTE)
        if rows: d.sheet(x + 288, y + 12 + (4 - len(rows)) * 18, [120, 90][:len(rows[0])], rows, letters=False, size=18)
        else:
            d.t(x + 304, y + 62, '92 + 65 + 88', 22, mono=True); d.arrow([(x + 390, y + 78), (x + 390, y + 104)], c=c); d.t(x + 390, y + 142, '245', 32, 700, C[c][0], 'middle')
    return d


@fig
def mail_merge():
    d = D('mail-merge', 1200, 600, '用範本產生個人化信件', '程式把範本中的姓名、金額與截止日，依序換成試算表每一列的資料。每一列產生一封不同的信。', '一份範本，寄給每個人的內容都不同', '佔位符（Placeholder）的名稱要和試算表標題相同')
    s = d.sheet(48, 124, [110, 90, 130], [['姓名', '金額', '截止日'], ['王小明', '1200', '第 7 天'], ['陳小華', '800', '第 7 天']], '通知名單', rh=42, size=19, hl={(1, 0), (1, 1), (1, 2)}, hc='web')
    d.t(48, 354, '信件範本', 20, 700, C['mail'][0])
    d.r(48, 370, 368, 156, 14, C['mail'][1], C['mail'][2], 1.8)
    x = d.t(70, 410, '親愛的 ', 19); d.t(x, 410, '{{姓名}}', 19, 700, C['web'][0], mono=True)
    x = d.t(70, 450, '應繳 ', 19); x = d.t(x, 450, '{{金額}}', 19, 700, C['web'][0], mono=True); d.t(x + 4, 450, '元', 19)
    x = d.t(70, 490, '請於 ', 19); x = d.t(x, 490, '{{截止日}}', 19, 700, C['web'][0], mono=True); d.t(x + 4, 490, '前完成', 19)
    d.card(498, 262, 212, 130, 'fillTemplate', ['逐列替換', '{{ }} 的內容'], 'gas', size=20)
    d.arrow([(422, 236), (460, 236), (460, 308), (492, 308)], c='web'); d.arrow([(422, 446), (460, 446), (460, 346), (492, 346)], c='mail')
    d.mail(800, 124, 352, 194, '王小明的信箱', '繳費通知', ['親愛的 王小明', '應繳 1200 元', '請於第 7 天前完成'])
    d.mail(800, 336, 352, 194, '陳小華的信箱', '繳費通知', ['親愛的 陳小華', '應繳 800 元', '請於第 7 天前完成'])
    d.arrow([(716, 308), (756, 308), (756, 222), (794, 222)], c='gas'); d.arrow([(716, 346), (756, 346), (756, 432), (794, 432)], c='gas')
    d.note(48, 570, '信中仍出現 {{ }} 時，先核對範本文字與標題是否完全相同', 'bad', 'bell')
    return d


@fig
def pdf_template_flow():
    d = D('pdf-template-flow', 1200, 580, '從文件範本產生 PDF', '程式複製 Google 文件範本，把佔位符換成王小明的資料，轉成 PDF 後存到雲端硬碟並附加在信中，最後刪除暫存複本。', '為每個人產生可攜式文件格式（PDF）通知單', '範本只複製不修改，下一個人仍能使用')
    def paper(x, c, a, b, tag):
        d.r(x, 180, 214, 206, 10, '#FFFFFF', C[c][2], 2); d.r(x, 180, 214, 38, 10, C[c][1], None)
        d.t(x + 107, 206, '繳費通知單', 18, 700, C[c][0], 'middle'); on = '{' not in a
        d.t(x + 18, 256, '姓名', 17, fill=MUTE); d.t(x + 66, 256, a, 18, 700 if on else 400, C[c][0], mono=not on)
        d.t(x + 18, 294, '金額', 17, fill=MUTE); d.t(x + 66, 294, b, 18, 700 if on else 400, C[c][0], mono=not on)
        d.raw(f'<path d="M{x + 18} 322h178M{x + 18} 342h178M{x + 18} 362h110" stroke="#D9E1E9" stroke-width="5" stroke-linecap="round"/>')
        d.t(x + 107, 164, tag, 19, 700, a='middle')
    paper(48, 'none', '{{姓名}}', '{{金額}}', '文件範本'); paper(346, 'web', '{{姓名}}', '{{金額}}', '1 複製一份'); paper(644, 'sheet', '王小明', '1200 元', '2 填入資料')
    paper(938, 'mail', '王小明', '1200 元', '3 轉成 PDF'); d.pill(1138, 350, 'PDF', 'bad', 16, True, 'end')
    for x in (268, 566, 864): d.arrow([(x, 284), (x + 70 if x < 860 else x + 68, 284)], c='gas')
    d.card(600, 462, 250, 74, '存到雲端硬碟', (), 'sheet', 'folder', 19); d.card(880, 462, 272, 74, '附加在通知信中', (), 'mail', 'mail', 19)
    d.arrow([(1010, 392), (1010, 424), (725, 424), (725, 456)], c='sheet'); d.arrow([(1050, 392), (1050, 456)], c='mail')
    d.card(346, 462, 220, 74, '4 刪除複本', (), 'bad', 'trash', 19); d.arrow([(453, 392), (453, 456)], c='bad', dash=True)
    d.note(48, 506, '範本保持原樣', 'none')
    return d


@fig
def trigger_events():
    d = D('trigger-events', 1200, 620, '觸發器如何自動執行程式', '開啟試算表、編輯儲存格、送出表單與到達指定時間都會觸發對應函式。寄信需要使用可安裝觸發器。', '事情發生時，觸發器（Trigger）替你按下執行', '程式在 Google 雲端執行，電腦關機時仍可運作')
    for x, s in ((48, '發生什麼事'), (442, '執行哪個函式'), (836, '你會看到什麼')): d.t(x, 142, s, 19, 700, MUTE)
    R = [('sheet', '開啟試算表', '簡單觸發器', 'onOpen', '上方出現自訂選單', 'sheet', 'none'), ('code', '編輯儲存格', '簡單觸發器', 'onEdit', '同列寫入更新時間', 'clock', 'none'),
         ('form', '有人送出表單', '可安裝觸發器', 'handleFormSubmit', '報名者收到確認信', 'mail', 'web'), ('clock', '每天早上 8 點', '可安裝觸發器', 'dailySummary', '管理者收到每日彙整', 'mail', 'web')]
    for i, (ic, a, kind, fn, out, oi, c) in enumerate(R):
        y = 160 + i * 100
        d.card(48, y, 316, 80, a, (), c, ic); d.r(442, y, 316, 80, 14, '#1E2B3A', None)
        d.t(466, y + 34, fn, 20, 700, '#FFFFFF', mono=True); d.t(466, y + 62, kind, 17, fill='#F7D774' if c == 'web' else '#B9C8D8')
        d.card(836, y, 316, 80, out, (), 'sheet' if oi != 'mail' else 'mail', oi, 20)
        d.arrow([(370, y + 40), (436, y + 40)], c='gas'); d.arrow([(764, y + 40), (830, y + 40)], c='gas')
    d.note(48, 592, '需要寄信、存取其他檔案或定時執行時，使用可安裝觸發器', 'web', 'bell')
    return d


@fig
def form_field():
    d = D('form-field', 1200, 560, '姓名欄位如何傳到確認信', '表單題目姓名填入王小明，試算表姓名欄新增一筆，事件物件以姓名取值，最後填入信件範本。', '「姓名」一路從表單傳到確認信', '題目、欄位與範本使用同一個名稱，資料才接得起來')
    L = [(48, '1 填寫表單', 'ai'), (338, '2 寫入試算表', 'sheet'), (608, '3 程式讀取', 'gas'), (902, '4 填入信件', 'mail')]
    for x, s, c in L: d.t(x, 146, s, 20, 700, C[c][0])
    d.r(48, 164, 220, 260, 14, '#FFFFFF', C['ai'][2], 1.8); d.r(48, 164, 220, 14, 7, C['ai'][0], None)
    d.t(68, 212, '年終講座報名', 19, 700); d.t(68, 256, '姓名', 19, 700, C['bad'][0]); d.r(68, 268, 180, 42, 8, C['ai'][1], C['ai'][2]); d.t(82, 296, '王小明', 19)
    d.t(68, 340, 'Email', 18, fill=MUTE); d.r(68, 352, 180, 32, 8, '#F4F7FA', LINE)
    d.sheet(338, 200, [96, 96], [['姓名', '場次'], ['王小明', '上午場']], '報名資料', hl={(1, 0)}, hc='bad', rh=44, size=19, letters=False)
    d.t(338, 368, '新增一列回覆', 18, fill=MUTE)
    d.r(608, 200, 224, 154, 14, '#1E2B3A', None); d.t(626, 240, 'e.namedValues', 19, fill='#E6EDF5', mono=True); d.t(648, 272, "['姓名'][0]", 19, 700, '#FFB4AB', mono=True); d.t(626, 324, "→ '王小明'", 19, fill='#8FE0AE', mono=True)
    d.t(608, 392, '事件物件（Event Object）', 18, fill=MUTE)
    d.mail(902, 164, 250, 260, '王小明', '報名成功', ['{{姓名}} 您好', '↓ 替換後', '王小明 您好', '已保留您的名額'], size=18)
    for a, b in ((274, 332), (542, 602), (838, 896)): d.arrow([(a, 286), (b, 286)], c='gas')
    d.r(48, 456, 1104, 72, 14, C['bad'][1], C['bad'][2]); d.icon('bell', 82, 492, 28, C['bad'][0], 2)
    d.t(112, 499, '若題目改成「您的姓名」，程式與範本仍寫「姓名」，後面兩步就取不到資料', 20, 600, C['bad'][0])
    return d


@fig
def form_submit_flow():
    d = D('form-submit-flow', 1200, 700, '表單送出後的處理流程', '收到表單後產生報名編號，同場次正取未滿三人就列為正取，否則列為候補。程式寫回狀態並寄信，候補也滿時從表單移除該場次。', '有人送出報名後，程式自動完成這些工作', '範例設定：每場正取 3 人，候補 2 人')
    d.card(48, 128, 270, 96, '表單送出', ['選擇上午場'], 'ai', 'form'); d.card(396, 128, 330, 96, '產生報名編號', ['第四位取得 A0004'], 'gas', 'code')
    d.arrow([(324, 176), (390, 176)], c='gas')
    d.raw(f'<path d="M561 258L735 322L561 386L387 322Z" fill="{C["mail"][1]}" stroke="{C["mail"][2]}" stroke-width="2"/>'); d.t(561, 316, '上午場正取', 19, 700, a='middle'); d.t(561, 342, '未滿 3 人？', 19, 700, a='middle')
    d.arrow([(561, 228), (561, 252)], c='gas')
    d.card(48, 278, 250, 88, '正取', ['寄報名成功信'], 'sheet', 'check'); d.arrow([(381, 322), (304, 322)], '是', 'sheet')
    d.card(396, 430, 330, 88, '候補', ['寄候補第 1 位通知'], 'mail', 'clock'); d.arrow([(561, 390), (561, 424)], '否', 'mail', at=(594, 406))
    d.t(800, 150, '寫回「報名資料」', 20, 700, C['sheet'][0])
    d.sheet(800, 166, [100, 80, 172], [['編號', '狀態', '信件'], ['A0001', '正取', '報名成功'], ['A0002', '正取', '報名成功'], ['A0003', '正取', '報名成功'], ['A0004', '候補', '候補第 1 位'], ['A0005', '候補', '候補第 2 位']], letters=False, rh=44, size=18, hl={(4, 1), (5, 1)})
    d.arrow([(173, 372), (173, 560), (750, 560), (750, 300), (794, 300)], c='sheet'); d.arrow([(732, 474), (774, 474), (774, 364), (794, 364)], c='mail')
    d.card(800, 484, 352, 108, '候補也滿了', ['從表單移除上午場選項'], 'bad', 'cross'); d.arrow([(976, 434), (976, 478)], c='bad')
    d.r(48, 618, 1104, 56, 12, C['gas'][1], C['gas'][2]); d.icon('lock', 80, 646, 26, C['gas'][0], 2); d.t(108, 653, '用鎖定服務（LockService）一次處理一筆，避免兩個人同時取得最後一個名額', 20, 600, C['gas'][0])
    return d


@fig
def oauth_warning():
    d = D(
        'oauth-warning', 1200, 640,
        'Google 授權時的未驗證應用程式警告畫面',
        '第一次執行讀寫試算表的程式時，Google 會顯示未驗證應用程式警告。先確認開發人員是自己的帳號，不要按返回安全頁面，而是點選進階後按前往「程式入門練習」(不安全)繼續授權。',
        '遇到「未經 Google 驗證」怎麼點？',
        '自己寫的程式未送 Google 審核，第一次授權時會看到這個畫面',
    )
    # 左側瀏覽器視窗
    d.r(48, 122, 630, 456, 14, '#FFFFFF', C['web'][2], 1.8)
    d.r(48, 122, 630, 48, 14, C['web'][1], None)
    d.r(48, 148, 630, 22, 0, C['web'][1], None)
    for cx, col in ((74, '#E9A9A4'), (94, '#E6CB7A'), (114, '#93CBA8')):
        d.raw(f'<circle cx="{cx}" cy="146" r="6" fill="{col}"/>')
    d.t(138, 153, '登入 - Google 帳戶', 16, 700, C['web'][0])
    d.t(656, 153, 'accounts.google.com', 14, fill=MUTE, a='end', mono=True)
    d.raw(f'<path d="M48 170H678" stroke="{LINE}" stroke-width="1.2"/>')

    # 紅色警示三角形
    d.raw(f'<path d="M108 190L132 232H84Z" fill="{C["bad"][0]}"/>')
    d.t(108, 225, '!', 24, 700, '#FFFFFF', 'middle')
    d.t(148, 224, '這個應用程式未經 Google 驗證', 26, 700, INK, box=(144, 666))

    # 說明與開發人員帳號
    d.t(84, 268, '這個應用程式要求存取您 Google 帳戶中的部分私密資訊。', 17, fill=MUTE, box=(78, 662))
    d.t(84, 304, '開發人員：', 18, 600, INK)
    d.r(180, 279, 200, 34, 8, C['mail'][1], C['mail'][0], 1.8)
    d.t(194, 303, 'you@gmail.com', 18, 700, C['web'][0], mono=True)
    d.badge(1, 398, 296, 'mail', 15)

    # 粉紅警示框
    d.r(84, 332, 558, 146, 12, C['bad'][1], C['bad'][2], 1.6)
    d.raw(f'<circle cx="114" cy="364" r="12" fill="{C["bad"][0]}"/>')
    d.t(114, 370, '!', 16, 700, '#FFFFFF', 'middle')
    d.t(138, 371, '除非您瞭解相關風險並信任開發人員', 18, 600, C['bad'][0], box=(134, 634))
    d.t(138, 401, '(you@gmail.com)，否則請勿繼續操作。', 17, 600, C['bad'][0], box=(134, 634))
    # 綠色虛線高亮框標出連結
    d.r(130, 417, 292, 42, 8, '#FFFFFF', C['sheet'][0], 2.2, dash=True)
    d.t(144, 445, '前往「程式入門練習」(不安全)', 19, 700, C['bad'][0])
    d.raw(f'<path d="M144 450H406" stroke="{C["bad"][0]}" stroke-width="1.6"/>')
    d.badge(2, 440, 438, 'sheet', 15)

    # 右下角藍色按鈕：返回安全頁面
    d.r(456, 504, 186, 48, 24, C['web'][0], None)
    d.t(549, 535, '返回安全頁面', 19, 700, '#FFFFFF', 'middle')
    d.badge(3, 440, 528, 'bad', 15)

    # 右側三張說明卡片
    d.card(736, 196, 416, 108, '1 確認開發人員是自己', ['信箱應是你的 Google 帳號，', '專案名稱也與你命名的一致'], 'mail')
    d.card(736, 336, 416, 108, '2 點這裡繼續授權', ['先點「進階」展開紅框區塊，', '再點「前往『程式入門練習』(不安全)」'], 'sheet')
    d.card(736, 476, 416, 102, '3 不要按「返回安全頁面」', ['按這個藍色按鈕會取消授權，', '程式就無法執行'], 'bad')

    # 箭頭連接左側與右側卡片
    d.arrow([(416, 296), (702, 296), (702, 250), (730, 250)], c='mail')
    d.arrow([(458, 438), (702, 438), (702, 390), (730, 390)], c='sheet')
    d.arrow([(646, 528), (730, 528)], c='bad')

    # 底部提示列
    d.note(48, 614, '下一步會列出權限清單，按「繼續」或「允許」即完成。同專案授權一次後不會再跳出', 'sheet', 'check')
    return d


@fig
def select_function():
    d = D(
        'select-function', 1200, 540,
        '在工具列選對函式再按執行',
        '同一個檔案裡有多個函式時，按執行前要先展開上方工具列的函式下拉選單，勾選要執行的函式名稱（例如 writeCheckTime），再按執行。選成 countOrders 只會印出記錄，不會寫入試算表。',
        '按「執行」前，先確認選對函式',
        '同一個檔案有多個函式時，工具列下拉選單決定會執行哪一個',
    )
    # 左側編輯器外框
    d.r(48, 126, 680, 344, 14, '#FFFFFF', C['gas'][2], 1.8)
    # 工具列底色
    d.r(48, 126, 680, 54, 14, C['gas'][1], None)
    d.r(48, 156, 680, 24, 0, C['gas'][1], None)
    d.raw(f'<path d="M48 180H728" stroke="{LINE}" stroke-width="1.4"/>')

    # 工具列按鈕：儲存
    d.r(68, 136, 66, 34, 8, '#FFFFFF', LINE, 1.4)
    d.t(101, 159, '儲存', 16, 600, MUTE, 'middle')

    # 工具列按鈕：執行（徽章 2）
    d.r(152, 136, 98, 34, 8, C['web'][0], None)
    d.icon('play', 174, 153, 15, '#FFFFFF', 2)
    d.t(212, 159, '執行', 17, 700, '#FFFFFF', 'middle')
    d.badge(2, 201, 126, 'web', 15)

    # 工具列按鈕：偵錯
    d.r(262, 136, 66, 34, 8, '#FFFFFF', LINE, 1.4)
    d.t(295, 159, '偵錯', 16, 600, MUTE, 'middle')

    # 工具列：函式下拉選單（高亮 + 徽章 1）
    d.r(344, 135, 198, 36, 8, C['mail'][1], C['mail'][0], 2.4)
    d.t(360, 159, 'writeCheckTime', 17, 700, INK, mono=True)
    d.t(520, 159, '▴', 16, 700, C['mail'][0], 'middle')
    d.badge(1, 443, 126, 'mail', 15)

    # 工具列：執行記錄頁籤
    d.r(562, 136, 104, 34, 17, C['web'][1], C['web'][2], 1.2)
    d.t(614, 159, '執行記錄', 16, 600, C['web'][0], 'middle')

    # 背景程式碼示意
    d.code(66, 196, 644, [
        'function countOrders() {',
        '  // 只印出筆數',
        '}',
        '',
        'function writeCheckTime() {',
        "  sheet.getRange('A1:A2').setValues(...);",
        '}',
    ], h=198, size=16, lh=26)

    # 展開的下拉選單（疊在程式碼上方）
    d.r(344, 176, 198, 104, 10, '#FFFFFF', C['mail'][0], 2)
    d.t(443, 212, 'countOrders', 17, 400, MUTE, 'middle', mono=True)
    d.raw(f'<path d="M358 228H528" stroke="{LINE}" stroke-width="1"/>')
    d.r(352, 234, 182, 38, 7, C['sheet'][1], C['sheet'][2], 1.4)
    d.icon('check', 372, 253, 18, C['sheet'][0], 2.4)
    d.t(388, 259, 'writeCheckTime', 16, 700, C['sheet'][0], mono=True)

    # 底部執行記錄列
    d.raw(f'<path d="M48 400H728" stroke="{LINE}" stroke-width="1.4"/>')
    d.r(49, 401, 678, 68, 12, '#F4F7FA', None)
    d.t(68, 428, '執行記錄', 16, 700, INK)
    d.t(68, 454, '開始執行  →  執行完畢（若選成 countOrders，試算表不會改變）', 15, fill=MUTE)

    # 右側三張重點卡片
    d.card(766, 126, 386, 104, '1 展開函式下拉選單', ['從 countOrders 改選 writeCheckTime，', '上方顯示哪個就執行哪個'], 'mail')
    d.card(766, 246, 386, 104, '2 再按「執行」', ['只會執行目前選中的函式，', '其他函式不會跟著跑'], 'web')
    d.card(766, 366, 386, 104, '試算表沒出現內容？', ['先檢查是不是還停在 countOrders，', '或貼上程式後忘了先儲存'], 'bad')

    # 箭頭從選單中的 writeCheckTime 連到卡片 1
    d.arrow([(546, 253), (742, 253), (742, 178), (760, 178)], c='mail')

    # 底部提示列
    d.note(48, 514, '貼上新程式後先按儲存（Cmd+S / Ctrl+S），下拉選單才會出現新的函式名稱', 'sheet', 'check')
    return d


@fig
def execution_log():
    d = D(
        'execution-log', 1200, 540,
        '執行 countOrders 後的執行記錄畫面',
        '選擇 countOrders 並執行後，編輯器下方的執行記錄會依序顯示開始執行、訂單總筆數與未付款筆數、執行完畢。console.log 只印在執行記錄，不會修改試算表。',
        '執行 countOrders 後會看到的結果',
        'console.log() 印出的文字會出現在編輯器下方的「執行記錄」，工作表不會變動',
    )
    # 左側編輯器外框
    d.r(48, 126, 700, 346, 14, '#FFFFFF', C['gas'][2], 1.8)
    # 工具列底色
    d.r(48, 126, 700, 54, 14, C['gas'][1], None)
    d.r(48, 156, 700, 24, 0, C['gas'][1], None)
    d.raw(f'<path d="M48 180H748" stroke="{LINE}" stroke-width="1.4"/>')

    # 工具列按鈕
    d.r(68, 136, 66, 34, 8, '#FFFFFF', LINE, 1.4)
    d.t(101, 159, '儲存', 16, 600, MUTE, 'middle')
    d.r(148, 136, 94, 34, 8, C['web'][0], None)
    d.icon('play', 169, 153, 15, '#FFFFFF', 2)
    d.t(206, 159, '執行', 17, 700, '#FFFFFF', 'middle')
    d.r(256, 136, 66, 34, 8, '#FFFFFF', LINE, 1.4)
    d.t(289, 159, '偵錯', 16, 600, MUTE, 'middle')

    # 工具列：countOrders 下拉選單（高亮 + 徽章 1）
    d.r(338, 135, 224, 36, 8, C['mail'][1], C['mail'][0], 2.2)
    d.t(356, 159, 'countOrders', 16, 700, INK, mono=True)
    d.t(542, 159, '▾', 16, 700, C['mail'][0], 'middle')
    d.badge(1, 450, 126, 'mail', 15)

    # 工具列：執行記錄（藍色啟用）
    d.r(580, 136, 108, 34, 17, C['web'][0], None)
    d.t(634, 159, '執行記錄', 16, 700, '#FFFFFF', 'middle')

    # 程式碼區
    d.code(68, 194, 660, [
        'function countOrders() {',
        '  // 讀取「訂單」，算出 total 和 unpaid',
        ("  console.log('訂單總筆數：' + total + '，未付款：' + unpaid);", '#F7D774'),
        '}',
    ], h=108, size=16, lh=23)

    # 下方執行記錄面板
    d.raw(f'<path d="M48 312H748" stroke="{LINE}" stroke-width="1.4"/>')
    d.t(68, 339, '執行記錄', 17, 700, INK)
    d.t(724, 339, '×', 20, 400, MUTE, 'end')

    # 三列執行記錄
    rows = [
        ('20:24:35', '通知', '開始執行', C['web'][1], None, MUTE, False),
        ('20:24:35', '資訊', '訂單總筆數：20，未付款：7', C['sheet'][1], C['sheet'][0], C['sheet'][0], True),
        ('20:24:36', '通知', '執行完畢', C['web'][1], None, MUTE, False),
    ]
    for i, (ts, kind, msg, bg, stroke, fg, hl) in enumerate(rows):
        y = 352 + i * 38
        d.r(64, y, 668, 32, 6, bg, stroke, 2.0 if hl else 0)
        d.t(80, y + 22, ts, 15, 600 if hl else 400, C['web'][0] if not hl else INK, mono=True)
        d.t(196, y + 22, kind, 15, 700 if hl else 600, C['sheet'][0] if hl else MUTE)
        d.t(268, y + 22, msg, 16, 700 if hl else 400, fg)
        if hl:
            d.badge(2, 718, y + 16, 'sheet', 14)

    # 右側三張說明卡片
    d.card(786, 126, 366, 104, '1 選擇 countOrders', ['確認選單顯示這個名稱，', '再按「執行」'], 'mail')
    d.card(786, 246, 366, 104, '2 看「資訊」這一列', ['console.log() 會印在這裡，', '未付款筆數依你的資料而定'], 'sheet')
    d.card(786, 366, 366, 104, '試算表維持不變', ['這支程式只讀取「訂單」，', '沒有寫入任何儲存格'], 'gas')

    # 箭頭從「資訊」列連到卡片 2
    d.arrow([(736, 406), (766, 406), (766, 298), (780, 298)], c='sheet')

    # 底部提示列
    d.note(48, 514, '在最後加上 console.log(new Date()); 並儲存重跑，會多一列今天的日期與時間', 'sheet', 'check')
    return d


@fig
def paste_table():
    d = D('paste-table', 1200, 560, '單擊儲存格再貼上，資料才會分欄', '左側單擊 A1 後貼上，品名、數量、單價各在一欄，可以計算小計。右側點兩下 A1 進入編輯後貼上，全部文字擠在同一格，無法計算。', '同樣的資料，為什麼貼上後不一樣？', '差別在於貼上前，是單擊 A1，還是點兩下進入編輯')
    d.pill(48, 126, '正確：單擊 A1 再貼上', 'sheet', 18, True)
    d.sheet(48, 186, [130, 110, 110, 110], [['品名', '數量', '單價', '小計'], ['鉛筆', '3', '12', '36'], ['資料夾', '10', '25', ''], ['便利貼', '5', '30', '']], '文具採購', hl={(1, 3)}, hc='sheet', rh=42)
    d.note(48, 474, '資料分成三欄，D2 可以用 =B2*C2 算出 36', 'sheet')
    d.pill(660, 126, '錯誤：點兩下 A1 再貼上', 'bad', 18, True)
    d.sheet(660, 186, [330, 110], [['品名 數量 單價 鉛筆 3 12 資料夾…', ''], ['', ''], ['', ''], ['', '']], '文具採購', hl={(0, 0)}, hc='bad', rh=42, head=False)
    d.note(660, 474, '整份資料擠在 A1，無法計算', 'bad', 'cross')
    d.note(48, 526, '貼錯時按 Ctrl+Z（Mac 為 Command+Z）復原，再單擊 A1 貼上', 'web')
    return d


@fig
def api_switch():
    d = D('apps-script-api-switch', 1200, 600, 'Apps Script API 的開關在哪裡', '左邊是 script.google.com 首頁，點選左側選單的設定，再把 Google Apps Script API 切換成開啟。右邊是單一專案的專案設定，會看到時區與指令碼 ID，不用在這裡修改。', '到首頁的「設定」開啟，不是專案的「專案設定」', '兩個頁面都有齒輪圖示，看網址和左側選單就能分辨。API 是應用程式介面的縮寫')
    d.icon('check', 64, 136, 28, C['sheet'][0], 3); d.t(88, 144, '在這裡開啟：Apps Script 首頁', 22, 700, C['sheet'][0])
    d.browser(48, 164, 660, 380, 'script.google.com/home')
    d.r(49, 207, 200, 336, 0, '#F4F7FA', None)
    d.r(64, 222, 124, 40, 20, '#FFFFFF', LINE); d.t(84, 249, '＋ 新專案', 17, 600)
    for i, s in enumerate(['我的專案', '所有專案', '我的執行項目']): d.t(84, 302 + i * 42, s, 17, fill=MUTE)
    d.r(58, 412, 182, 44, 22, C['web'][1], C['web'][0], 2.4); d.t(84, 440, '⚙ 設定', 18, 700, C['web'][0]); d.badge(1, 216, 434, 'web', 15)
    d.t(274, 256, 'Google Apps Script API', 21, 700); d.badge(2, 552, 249, 'web', 15)
    d.r(274, 284, 410, 66, 8, C['web'][1], None); d.t(294, 324, '開啟', 20, 700)
    d.r(610, 302, 54, 30, 15, C['web'][0], None); d.raw('<circle cx="649" cy="317" r="11" fill="#FFFFFF"/>'); d.badge(3, 584, 317, 'web', 15)
    d.t(274, 398, '開關是藍色，就完成了', 19, 600, C['sheet'][0])
    d.icon('cross', 768, 136, 26, C['bad'][0], 3); d.t(792, 144, '不是這裡：專案設定', 22, 700, C['bad'][0])
    d.browser(752, 164, 400, 380, '…/projects/…/settings')
    d.r(753, 207, 56, 336, 0, '#F4F7FA', None)
    for i, n in enumerate(['code', 'clock', 'play']): d.icon(n, 781, 242 + i * 50, 24, MUTE)
    d.r(761, 372, 40, 40, 20, C['bad'][1], C['bad'][2]); d.t(781, 399, '⚙', 20, fill=C['bad'][0], a='middle')
    d.t(832, 256, '專案設定', 21, 700)
    for i, (a, b) in enumerate([('時區', '台北'), ('指令碼 ID', '1AbC…'), ('GCP 專案', '預設')]):
        y = 284 + i * 64; d.r(832, y, 296, 50, 8, '#FFFFFF', LINE); d.t(848, y + 32, a, 18, fill=MUTE); d.t(1112, y + 32, b, 18, a='end')
    d.t(832, 512, '看到這些，不用修改', 18, 600, C['bad'][0])
    return d


@fig
def agents_md():
    d = D('agents-md', 1200, 620, 'AGENTS.md 的作用', '左邊沒有 AGENTS.md，人工智慧改完程式就自己上傳，線上程式在你檢查前被換掉。右邊有 AGENTS.md，人工智慧先讀規則，列出修改內容，等你確認後自己上傳。', '同一句話，有沒有 AGENTS.md 差在哪裡？', '人工智慧（AI）開始工作前會先讀 AGENTS.md，知道哪些事不能自己做')
    for x, c, ic, head in [(48, 'bad', 'cross', '沒有 AGENTS.md'), (624, 'sheet', 'check', '有 AGENTS.md')]:
        d.panel(x, 122, 528, 462, head, c, ic)
        d.r(x + 176, 176, 328, 52, 14, C['web'][1], C['web'][2]); d.t(x + 194, 209, '你：幫我修改報價程式', 19, 600, C['web'][0])
    d.r(72, 252, 400, 86, 14, C['ai'][1], C['ai'][2]); d.t(90, 288, 'AI：改好了，', 19, 600, C['ai'][0]); d.t(90, 318, '也已經執行 npx clasp push。', 19, 600, C['ai'][0])
    d.arrow([(272, 344), (272, 398)], c='bad')
    d.card(72, 406, 480, 100, '線上程式已經被換掉', ['你還沒看過它改了什麼'], 'bad', 'cloud')
    d.t(72, 550, '出錯時，很難找回原本的程式', 19, 600, C['bad'][0])
    d.r(648, 252, 480, 62, 10, C['gas'][1], C['gas'][2]); d.icon('doc', 676, 283, 26, C['gas'][0]); d.t(700, 290, 'AGENTS.md：不要自行執行 npx clasp push', 18, 600, C['gas'][0])
    d.r(648, 330, 400, 86, 14, C['ai'][1], C['ai'][2]); d.t(666, 366, 'AI：改好了，修改了 1 個檔案。', 19, 600, C['ai'][0]); d.t(666, 396, '請確認後自己上傳。', 19, 600, C['ai'][0])
    d.arrow([(848, 422), (848, 440)], c='sheet')
    d.card(648, 446, 480, 84, '你檢查後，才自己上傳', ['線上程式由你決定何時更新'], 'sheet', 'user')
    d.t(648, 562, '每次開新對話都有效，不用重新交代', 19, 600, C['sheet'][0])
    return d


@fig
def clasp_client_setup():
    d = D('clasp-client-setup', 1200, 600, '為什麼要先建立 Google Cloud 專案', 'Google Cloud 專案 clasp-course 裡依序放入兩個服務、應用程式資訊和用戶端。用戶端下載成 clasp-creds.json，放在電腦上，讓 clasp 在你同意後存取 Apps Script。', '先有專案，才能放進其他設定', '依照 1 到 5 的順序完成，最後 clasp 才能存取你的程式')
    d.panel(48, 122, 560, 430, 'Google Cloud 專案：clasp-course', 'gas', 'cloud'); d.badge(1, 574, 150, 'gas')
    d.card(76, 180, 504, 100, '啟用服務', ['Apps Script API、Drive API'], 'gas', 'plug'); d.badge(2, 546, 230, 'gas')
    d.card(76, 300, 504, 100, '應用程式資訊', ['登入畫面的名稱，以及誰可以登入'], 'gas', 'form'); d.badge(3, 546, 350, 'gas')
    d.card(76, 420, 504, 100, '用戶端（Client）', ['clasp 的識別證'], 'gas', 'key'); d.badge(4, 546, 470, 'gas')
    d.arrow([(586, 470), (744, 470)], '下載', 'web')
    d.card(752, 420, 400, 100, 'clasp-creds.json', ['放在 gas-course，不要分享'], 'mail', 'doc')
    d.arrow([(952, 414), (952, 406)], c='web')
    d.card(752, 300, 400, 100, '用 clasp 登入', ['由你本人按下允許'], 'web', 'user'); d.badge(5, 1118, 350, 'web')
    d.arrow([(952, 294), (952, 286)], c='sheet')
    d.card(752, 180, 400, 100, '你的 Apps Script', ['可以下載和上傳程式'], 'sheet', 'code')
    return d


@fig
def clasp_overwrite():
    d = D('clasp-overwrite', 1200, 700, 'clasp pull 和 clasp push 會蓋掉什麼', 'pull 把線上的檔案寫到電腦，同名檔案被線上版本蓋掉，只有電腦才有的檔案會留著。push 用電腦上的檔案換掉整個線上專案，只有線上才有的檔案會消失。', 'pull 和 push 都會蓋掉檔案，範圍不同', '假設兩邊的 A.gs 不同，電腦多了 B.gs，線上多了 C.gs')
    def files(x, y, title, c, rows):
        d.panel(x, y, 236, 210, title, c, 'folder' if c == 'none' else 'cloud', 18)
        for i, (s, k) in enumerate(rows):
            d.r(x + 14, y + 54 + i * 50, 208, 42, 8, C[k][1] if k != 'none' else '#FFFFFF', C[k][2])
            d.t(x + 28, y + 81 + i * 50, s, 17, 600 if k != 'none' else 400, C[k][0])
    for j, (cmd, note, end, c, rows) in enumerate([
        ('npx clasp pull', '線上 → 電腦', '電腦上變成', 'web', [('A.gs　線上的版本', 'bad'), ('B.gs　還在', 'sheet'), ('C.gs　新增', 'sheet')]),
        ('npx clasp push', '電腦 → 線上', '線上變成', 'gas', [('A.gs　電腦的版本', 'bad'), ('B.gs　新增', 'sheet'), ('C.gs　消失了', 'bad')])]):
        y = 130 + j * 256
        files(48, y, '電腦', 'none', [('A.gs　電腦的版本', 'none'), ('B.gs', 'none')]); files(304, y, '線上', 'gas', [('A.gs　線上的版本', 'none'), ('C.gs', 'none')])
        d.arrow([(556, y + 112), (884, y + 112)], c=c); d.t(720, y + 88, cmd, 20, 700, C[c][0], 'middle', mono=True); d.t(720, y + 146, note, 18, fill=MUTE, a='middle')
        files(900, y, end, 'none' if j == 0 else 'gas', rows)
    d.note(48, 666, '兩個指令都不會先詢問，執行前先想清楚哪一份是最新的', 'bad', 'bell')
    return d


@fig
def node_commands():
    d = D('node-commands', 1200, 640, 'package.json 與三個指令的關係', 'devDependencies 列出要安裝的工具，npm install 照它安裝到 node_modules。scripts 是取好名字的指令，用 npm run 執行。npx 直接使用裝好的工具。npm run qr 和 npx qrcode 做同一件事。', '三個指令，都和 package.json 有關', 'npm install 裝工具，npm run 用名字執行，npx 直接使用工具')
    d.code(48, 130, 500, [
        '{', '  "scripts": {', ('    "qr": "qrcode -o qr.png …"', '#8AB4F8'), '  },', '',
        '  "devDependencies": {', ('    "qrcode": "1.5.4"', '#81C995'), '  }', '}'], 'package.json', 18, 38)
    d.card(720, 130, 432, 118, 'npm run qr', ['用名字執行，看 scripts'], 'web', 'play')
    d.card(720, 274, 432, 118, 'npx qrcode -o qr.png …', ['直接使用工具，不看 scripts'], 'gas', 'code')
    d.card(720, 418, 432, 118, 'npm install', ['照清單安裝到 node_modules'], 'sheet', 'folder')
    d.arrow([(556, 266), (634, 266), (634, 189), (704, 189)], c='web')
    d.arrow([(556, 418), (634, 418), (634, 477), (704, 477)], c='sheet')
    d.note(48, 596, 'npm run qr 和 npx qrcode … 做同一件事，差別只在有沒有取名字', 'web', 'check')
    return d
