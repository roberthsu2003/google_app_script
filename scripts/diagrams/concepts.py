"""單元 01 第 03 章「看懂程式的 8 個觀念」的圖解。資料與 02-concepts-tour.gs 相同。"""
from kit import D, C, INK, MUTE, LINE, width

ALL = []
def fig(f): ALL.append(f); return f


def log(d, x, y, w, lines, h=None):
    """執行記錄。每行可用 (文字, 角色) 標示重點。"""
    H = h or 54 + len(lines) * 32
    d.r(x, y, w, H, 12, '#FFFFFF', C['sheet'][2], 1.8)
    d.icon('play', x + 26, y + 26, 16, C['sheet'][0], 2)
    d.t(x + 44, y + 33, '執行記錄', 18, 700, C['sheet'][0])
    for i, ln in enumerate(lines):
        s, c = ln if isinstance(ln, tuple) else (ln, None)
        d.t(x + 20, y + 66 + i * 32, s, 19, 700 if c else 400, C[c][0] if c else INK, box=(x, x + w - 8))


def box(d, x, y, w, h, name, value, c='gas', size=30, mono=False):
    """貼著名字標籤的盒子。"""
    d.r(x, y, w, h, 12, C[c][1], C[c][0], 2.6)
    tw = width(name, 18, True, True) + 28
    d.r(x + 16, y - 19, tw, 36, 8, C[c][0], None)
    d.t(x + 16 + tw / 2, y + 6, name, 18, 700, '#FFFFFF', 'middle', True)
    d.t(x + w / 2, y + h / 2 + size * .36 + 8, value, size, 700, INK, 'middle', mono, box=(x, x + w))


@fig
def concept_variable():
    d = D('concept-variable', 1200, 600, '變數是有名字的盒子', 'schoolName 用 const 建立，內容固定是快樂國中。studentCount 用 let 建立，內容從 30 換成 32，執行記錄因此印出兩個不同的人數。', '變數（Variable）是有名字的盒子', '寫盒子的名字，就等於使用裡面的資料')
    d.t(48, 146, 'const：放進去就不再換', 21, 700, C['gas'][0])
    box(d, 48, 190, 300, 120, 'schoolName', '快樂國中')
    d.icon('lock', 320, 216, 28, C['gas'][0], 2)
    d.t(440, 146, 'let：之後可以換內容', 21, 700, C['mail'][0])
    box(d, 440, 190, 250, 120, 'studentCount', '30', 'mail', 38)
    d.arrow([(700, 250), (892, 250)], '拿出 30，加 2', 'mail')
    d.t(796, 286, '再放回同一個盒子', 17, fill=MUTE, a='middle')
    box(d, 902, 190, 250, 120, 'studentCount', '32', 'mail', 38)
    d.code(48, 366, 560, ["const schoolName = '快樂國中';", 'let studentCount = 30;', '', ('studentCount = studentCount + 2;', '#F7D774')], size=18, lh=32)
    log(d, 660, 366, 492, ['快樂國中 有 30 位學生', ('現在有 32 位學生', 'mail')], 154)
    d.note(48, 570, '等號是「放進去」：先算右邊，再把結果放進左邊的盒子', 'gas')
    return d


@fig
def concept_data_types():
    d = D('concept-data-types', 1200, 640, '三種資料型別與加號的差別', '小明是文字，85 是數字，true 是真假值。有引號的 5 加 3 會接成 53，沒有引號的 5 加 3 會算出 8。', '資料型別（Data Type）：先看有沒有引號', '同樣是 5，加了引號就變成文字')
    for x, v, n, en, s, c in [(48, "'小明'", '文字', 'string', '用引號包起來', 'mail'), (426, '85', '數字', 'number', '沒有引號，可以計算', 'web'), (804, 'true', '真假值', 'boolean', '只有 true 和 false 兩種', 'sheet')]:
        d.r(x, 126, 348, 156, 14, C[c][1], C[c][2], 1.8)
        d.t(x + 24, 186, v, 34, 700, C[c][0], mono=True)
        d.t(x + 24, 228, n, 22, 700); d.t(x + 114, 228, en, 19, 600, C[c][0], mono=True)
        d.t(x + 24, 262, s, 18, fill=MUTE)
    def tile(x, y, s, c, w=76):
        d.r(x, y, w, 70, 10, C[c][1], C[c][0], 2.4); d.t(x + w / 2, y + 47, s, 32, 700, C[c][0], 'middle', True)
    for x, a, c, res, word, how in [(48, "'5'", 'mail', '53', '接起來', '文字和數字用 + 會接成一串'), (620, '5', 'web', '8', '加起來', '兩個都是數字，+ 才會計算')]:
        d.r(x, 318, 532, 226, 14, '#FFFFFF', C[c][2], 1.8)
        d.t(x + 24, 356, how, 19, 700, C[c][0])
        tile(x + 24, 390, a, c, 92); d.t(x + 137, 436, '+', 30, 700, MUTE, 'middle'); tile(x + 158, 390, '3', 'web')
        d.arrow([(x + 246, 425), (x + 352, 425)], word, c)
        if res == '53':
            tile(x + 368, 390, '5', 'mail', 62); tile(x + 430, 390, '3', 'mail', 62)
        else:
            tile(x + 384, 390, '8', 'web', 92)
        d.t(x + 24, 516, '執行記錄印出', 18, fill=MUTE); d.t(x + 146, 517, res, 22, 700, mono=True)
    d.note(48, 604, '算出來的數字怪怪的，先檢查有沒有多了引號', 'bad', 'bell')
    return d


@fig
def concept_if():
    d = D('concept-if', 1200, 640, '條件判斷依序檢查分數', '分數 72 先檢查是否大於等於 90，不成立。再檢查是否大於等於 60，成立，所以印出及格，後面的補考不執行。', '條件判斷（Conditional）：依順序檢查', '以 score 是 72 為例，遇到第一個「是」就停下來')
    d.r(48, 170, 150, 100, 14, C['mail'][1], C['mail'][0], 2.4)
    d.t(123, 208, 'score', 19, 600, C['mail'][0], 'middle', True); d.t(123, 250, '72', 34, 700, INK, 'middle')
    for x, q, s in [(300, 'score >= 90', '72 有到 90 嗎？'), (640, 'score >= 60', '72 有到 60 嗎？')]:
        d.r(x, 160, 230, 120, 14, C['gas'][1], C['gas'][0], 2.2)
        d.t(x + 115, 208, q, 21, 700, C['gas'][0], 'middle', True); d.t(x + 115, 246, s, 19, a='middle')
    d.t(415, 146, 'if（如果）', 18, 700, MUTE, 'middle'); d.t(755, 146, 'else if（不然如果）', 18, 700, MUTE, 'middle'); d.t(1067, 146, 'else（以上都不是）', 18, 700, MUTE, 'middle')
    d.arrow([(204, 220), (294, 220)], c='mail')
    d.arrow([(536, 220), (634, 220)], '否', 'gas')
    d.arrow([(876, 220), (974, 220)], '否', 'none', dash=True)
    d.r(300, 356, 230, 74, 12, '#FFFFFF', LINE, 1.6, True); d.t(415, 401, '優等', 22, 600, MUTE, 'middle')
    d.r(640, 356, 230, 74, 12, C['sheet'][1], C['sheet'][0], 3); d.t(755, 403, '印出「及格」', 23, 700, C['sheet'][0], 'middle')
    d.r(982, 183, 170, 74, 12, '#FFFFFF', LINE, 1.6, True); d.t(1067, 228, '需要補考', 22, 600, MUTE, 'middle')
    d.arrow([(415, 286), (415, 350)], '是', 'none', dash=True, at=(415, 315))
    d.arrow([(755, 286), (755, 350)], '是', 'sheet', at=(755, 315))
    d.t(1067, 300, '虛線：這次沒有走到', 17, fill=MUTE, a='middle')
    # 分數線
    X = lambda v: 80 + v * 10.4
    for a, b, s, c in [(0, 60, '需要補考', 'bad'), (60, 90, '及格', 'sheet'), (90, 100, '優等', 'web')]:
        d.r(X(a), 520, X(b) - X(a), 40, 0, C[c][1], C[c][2]); d.t((X(a) + X(b)) / 2, 547, s, 18, 700, C[c][0], 'middle')
    for v in (0, 60, 90, 100): d.t(X(v), 584, str(v), 17, fill=MUTE, a='middle')
    d.arrow([(X(72), 486), (X(72), 514)], c='mail'); d.t(X(72), 478, '72 落在這裡', 18, 700, C['mail'][0], 'middle')
    d.t(80, 478, '把條件畫成一條線', 19, 700)
    d.t(48, 620, '60 分有等號（>=），所以剛好 60 分也算及格', 18, 600, C['gas'][0])
    return d


@fig
def concept_loop():
    d = D('concept-loop', 1200, 620, '迴圈重複執行同一件事', '變數 i 從 1 開始，只要不超過 5 就印出一次並加 1。印完第 5 次後 i 變成 6，條件不成立，迴圈結束。', '迴圈（Loop）：同一件事重複做', '程式只寫一次，i 每一輪都會換成下一個數字')
    d.r(48, 124, 1104, 66, 12, '#1E2B3A', None)
    x = d.t(76, 166, 'for (', 25, 600, '#E6EDF5', mono=True)
    parts = []
    for s, col, sep in [('let i = 1', '#9CC4FF', '; '), ('i <= 5', '#F7D774', '; '), ('i++', '#8FE0AE', ') {')]:
        a = x; x = d.t(x, 166, s, 25, 700, col, mono=True); parts.append((a + x) / 2); x = d.t(x, 166, sep, 25, 600, '#E6EDF5', mono=True)
    d.t(1124, 166, '// 大括號裡是要重複的事', 18, fill='#93A9BF', a='end', mono=True)
    for i, (px, t, s, c) in enumerate(zip([48, 426, 804], ['從 1 開始', '還沒超過 5 就繼續', '做完一次就加 1'], ['只在最前面做一次', '每一輪開始前都檢查', '然後回去再檢查一次'], ['web', 'mail', 'sheet'])):
        d.card(px, 222, 348, 88, t, [s], c); d.badge(i + 1, px + 318, 250, c)
    d.t(48, 356, '每一輪發生的事', 21, 700)
    w, g = 160, 28.8
    for k in range(6):
        px = 48 + k * (w + g); end = k == 5
        d.r(px, 376, w, 156, 14, '#FFFFFF', C['bad' if end else 'gas'][2], 1.8, end)
        d.t(px + w / 2, 414, f'i = {k + 1}', 24, 700, C['bad' if end else 'web'][0], 'middle', True)
        d.t(px + w / 2, 450, f'{k + 1} <= 5', 19, 600, C['bad' if end else 'mail'][0], 'middle', True)
        if end:
            d.t(px + w / 2, 480, '不成立', 18, 700, C['bad'][0], 'middle'); d.t(px + w / 2, 513, '迴圈結束', 20, 700, C['bad'][0], 'middle')
        else:
            d.r(px + 12, 474, w - 24, 44, 8, C['sheet'][1], None); d.t(px + w / 2, 503, f'第 {k + 1} 次', 20, 700, C['sheet'][0], 'middle')
        if k < 5: d.arrow([(px + w + 3, 414), (px + w + g - 3, 414)], c='sheet')
    d.note(48, 588, '綠色格子就是執行記錄印出的 5 行。把 5 改成 3，就只印 3 行', 'sheet')
    return d


@fig
def concept_array():
    d = D('concept-array', 1200, 640, '陣列是一排從 0 開始編號的格子', 'fruits 陣列依序放蘋果、香蕉、芭樂，編號是 0、1、2，共 3 個。push 在最後加入西瓜，forEach 再把每一個輪流拿出來印出一行。', '陣列（Array）：一排從 0 開始編號的格子', '就像試算表的一列，用編號拿出其中一格')
    names = ['蘋果', '香蕉', '芭樂', '西瓜']; w = 200; X = [200 + i * 220 for i in range(4)]
    d.t(48, 250, 'fruits', 26, 700, C['gas'][0], mono=True)
    d.t(48, 162, '編號', 20, 700, C['web'][0])
    for i, n in enumerate(names):
        new = i == 3
        d.badge(i, X[i] + w / 2, 156, 'mail' if new else 'web', 20)
        d.r(X[i], 190, w, 92, 12, C['mail' if new else 'gas'][1], C['mail' if new else 'gas'][0], 2.4, new)
        d.t(X[i] + w / 2, 246, n, 28, 700, INK, 'middle')
        d.t(X[i] + w / 2, 314, f'fruits[{i}]', 19, 600, C['mail' if new else 'web'][0], 'middle', True)
    d.t(X[3] + w / 2, 344, "push('西瓜') 加在最後", 18, 700, C['mail'][0], 'middle')
    d.r(200, 340, 640, 4, 0, C['web'][2], None)
    d.t(520, 374, '一開始有 3 個，所以 fruits.length 是 3', 19, 700, C['web'][0], 'middle')
    d.t(48, 432, 'forEach：每一個輪流拿出來，做同樣的事', 21, 700, C['sheet'][0])
    for i, n in enumerate(names):
        px = 48 + i * 280
        d.r(px, 460, 264, 80, 12, C['sheet'][1], C['sheet'][2], 1.8)
        d.t(px + 18, 492, f'第 {i + 1} 次拿到「{n}」', 18, fill=MUTE); d.t(px + 18, 524, f'印出 我喜歡{n}', 20, 700, C['sheet'][0])
    d.note(48, 600, '有 3 個時，最後一個的編號是 2。最後一個的編號永遠是「總數減 1」', 'bad', 'bell')
    return d


@fig
def concept_table():
    d = D('concept-table', 1200, 640, '二維陣列用兩個編號找到一格', 'table 有三列三欄，列和欄都從 0 編號。table[1] 取出小明那一列，再用 [0] 取出該列第一格，得到小明。table[2][2] 得到 68。', '二維陣列（Two-dimensional Array）：先找列，再找欄', '讀法是 table[列][欄]，兩個都從 0 開始數')
    d.t(364, 146, '欄', 20, 700, C['web'][0], 'middle')
    ws = [150, 130, 130]; gx = 158; gy = 198; rh = 74
    rows = [['姓名', '國文', '數學'], ['小明', '80', '92'], ['小華', '75', '68']]
    d.t(48, 340, '列', 20, 700, C['mail'][0])
    cx = gx
    for j, cw in enumerate(ws):
        d.badge(j, cx + cw / 2, 174, 'web'); yy = gy
        for i in range(3):
            hit = (i, j) == (1, 0); hit2 = (i, j) == (2, 2)
            d.r(cx, yy, cw, rh, 0, C['sheet'][1] if hit else C['web'][1] if hit2 else C['mail'][1] if i == 1 else '#EEF2F0' if i == 0 else '#FFFFFF', '#9FB3A6', 1.4)
            d.t(cx + cw / 2, yy + 46, rows[i][j], 24, 700 if i == 0 or hit or hit2 else 400, C['sheet'][0] if hit else C['web'][0] if hit2 else INK, 'middle'); yy += rh
        cx += cw
    for i in range(3): d.badge(i, 124, gy + rh * i + rh / 2, 'mail')
    d.r(gx, gy + rh, sum(ws), rh, 2, 'none', C['mail'][0], 3)
    d.r(gx, gy + rh, ws[0], rh, 2, 'none', C['sheet'][0], 4)
    d.r(gx + 280, gy + rh * 2, 130, rh, 2, 'none', C['web'][0], 4)
    d.t(640, 152, '拆成兩步讀 table[1][0]', 22, 700)
    d.r(640, 176, 512, 96, 14, C['mail'][1], C['mail'][2], 1.8); d.badge('A', 672, 206, 'mail')
    d.t(704, 213, 'table[1]', 22, 700, C['mail'][0], mono=True); d.t(824, 213, '先找第 1 列，得到整列', 19)
    d.t(704, 252, "['小明', 80, 92]", 21, 600, mono=True)
    d.arrow([(740, 276), (740, 308)], c='sheet')
    d.r(640, 314, 512, 96, 14, C['sheet'][1], C['sheet'][2], 1.8); d.badge('B', 672, 344, 'sheet')
    d.t(704, 351, 'table[1][0]', 22, 700, C['sheet'][0], mono=True); d.t(866, 351, '再拿這一列的第 0 格', 19)
    d.t(704, 390, '小明', 23, 700)
    d.r(48, 456, 1104, 72, 14, C['web'][1], C['web'][2], 1.8)
    d.t(72, 500, 'table[2][2]', 22, 700, C['web'][0], mono=True); d.t(240, 500, '第 2 列是小華，第 2 欄是數學，所以是 68', 21)
    d.note(48, 582, '試算表畫面上的列號從 1 開始，程式裡從 0 開始：畫面第 2 列就是 table[1]', 'bad', 'bell')
    return d


@fig
def concept_object():
    d = D('concept-object', 1200, 620, '物件是有欄位名稱的資料卡', 'student 物件原本有 name、score、className 三個欄位。程式把 score 從 92 改成 95，再新增 email 欄位，卡片因此變成四個欄位。', '物件（Object）：有欄位名稱的資料卡', '用名稱找資料，不用記它排在第幾個')
    def card(x, title, rows, c):
        d.r(x, 126, 430, 336, 16, '#FFFFFF', C[c][2], 2); d.r(x, 126, 430, 58, 16, C[c][0], None); d.r(x, 160, 430, 24, 0, C[c][0], None)
        d.icon('user', x + 34, 155, 28, '#FFFFFF', 2); d.t(x + 60, 163, 'student', 22, 700, '#FFFFFF', mono=True); d.t(x + 410, 162, title, 18, 600, '#FFFFFF', 'end')
        for i, (k, v, h) in enumerate(rows):
            y = 194 + i * 66
            if h: d.r(x + 10, y, 410, 58, 8, C[h][1], C[h][0], 2)
            d.t(x + 26, y + 37, k, 20, 700, C[h or 'web'][0], mono=True); d.t(x + 170, y + 37, v, 20, 700 if h else 400, mono=True)
    card(48, '修改前', [('name', "'小明'", None), ('score', '92', None), ('className', "'701'", None)], 'gas')
    card(722, '修改後', [('name', "'小明'", None), ('score', '95', 'mail'), ('className', "'701'", None), ('email', "'ming@example.com'", 'sheet')], 'gas')
    d.t(63 + 200, 428, '還沒有 email 欄位', 18, fill=MUTE, a='middle')
    d.arrow([(490, 289), (714, 289)], c='mail'); d.t(600, 238, 'student.score', 18, 700, C['mail'][0], 'middle', True); d.t(600, 266, '= 95', 18, 700, C['mail'][0], 'middle', True); d.t(600, 320, '換掉原本的 92', 18, fill=MUTE, a='middle')
    d.arrow([(490, 421), (714, 421)], c='sheet'); d.t(600, 398, 'student.email = …', 18, 700, C['sheet'][0], 'middle', True); d.t(600, 452, '沒有就新增欄位', 18, fill=MUTE, a='middle')
    d.r(48, 492, 1104, 62, 12, C['web'][1], C['web'][2], 1.8)
    d.t(72, 531, 'student.name', 22, 700, C['web'][0], mono=True); d.t(256, 531, '讀成「student 的 name」，拿到 小明', 20)
    d.t(48, 594, '中間的點，就像中文的「的」', 19, 600, C['gas'][0])
    return d


@fig
def concept_function():
    d = D('concept-function', 1200, 620, '函式接收資料並交回結果', 'demoFunction 把 80 和 92 交給 calcTotal，得到總分 172。172 除以 2 是 86，再交給 getGrade，得到等第 B。', '函式（Function）：放進資料，交回結果', '像一台機器，每次放進不同的數字，都用同樣的步驟處理')
    def num(x, y, s, c, lab, w=96):
        d.r(x, y, w, 70, 12, C[c][1], C[c][0], 2.4); d.t(x + w / 2, y + 47, s, 30, 700, C[c][0], 'middle')
        if lab: d.t(x + w / 2, y - 12, lab, 18, 600, MUTE, 'middle')
    def machine(x, y, name, l1, l2):
        d.r(x, y, 290, 176, 18, C['gas'][0], None); d.t(x + 145, y + 42, name, 23, 700, '#FFFFFF', 'middle', True)
        d.r(x + 18, y + 62, 254, 94, 10, '#FFFFFF', None)
        d.t(x + 145, y + 100, l1, 20, 700, C['gas'][0], 'middle', True); d.t(x + 145, y + 136, l2, 18, fill=MUTE, a='middle')
    num(48, 154, '80', 'mail', '放進 a'); num(48, 264, '92', 'mail', '放進 b')
    machine(220, 154, 'calcTotal', 'return a + b;', '把兩個數字相加')
    d.arrow([(148, 189), (214, 189)], c='mail'); d.arrow([(148, 299), (214, 299)], c='mail')
    d.arrow([(516, 242), (598, 242)], '交回', 'sheet', at=(554, 214)); num(606, 207, '172', 'sheet', 'result', 110)
    d.arrow([(722, 242), (802, 242)], '÷ 2', 'mail', at=(760, 214)); num(810, 207, '86', 'mail', '放進 avg')
    d.arrow([(858, 283), (858, 346)], c='mail')
    machine(713, 352, 'getGrade', 'avg >= 80', '有到 80，交回 B')
    d.arrow([(1009, 440), (1050, 440)], c='sheet'); num(1056, 405, 'B', 'sheet', '交回')
    log(d, 48, 380, 560, [('總分：172', 'sheet'), ('等第：B', 'sheet')], 128)
    d.note(48, 572, 'return 就是「交回結果」。呼叫函式的地方，會收到這個結果', 'gas')
    return d


@fig
def concept_demo_all():
    d = D('concept-demo-all', 1200, 640, 'demoAll 依序算出三位學生的平均與等第', 'for 迴圈每次從 students 拿出一位學生。calcTotal 算總分，除以 2 得到平均，getGrade 判斷等第，最後各印出一行。', 'demoAll：把前面的觀念組合起來', '每一輪拿出一位學生叫做 s，走完同樣的步驟')
    heads = [(48, 330, '拿出一位學生', '陣列＋物件', 'mail'), (412, 170, '算總分', 'calcTotal', 'gas'), (616, 150, '算平均', '÷ 2', 'gas'), (800, 150, '判斷等第', 'getGrade', 'gas'), (984, 168, '印出一行', '執行記錄', 'sheet')]
    for i, (x, w, a, b, c) in enumerate(heads):
        d.r(x, 122, w, 76, 12, C[c][1], C[c][2], 1.8)
        d.t(x + w / 2, 154, a, 20, 700, C[c][0], 'middle'); d.t(x + w / 2, 183, b, 17, fill=MUTE, a='middle')
    data = [('小明', 80, 92, 172, '86', 'B'), ('小華', 75, 48, 123, '61.5', 'C'), ('小美', 95, 90, 185, '92.5', 'A')]
    for i, (n, a, b, t, v, g) in enumerate(data):
        y = 222 + i * 106
        d.r(48, y, 330, 86, 12, '#FFFFFF', C['mail'][2], 1.8)
        d.badge(i + 1, 78, y + 43, 'mail'); d.t(108, y + 51, n, 24, 700)
        d.t(178, y + 35, 'chinese', 17, 600, C['web'][0], mono=True); d.t(178, y + 66, str(a), 21, 700)
        d.t(284, y + 35, 'math', 17, 600, C['web'][0], mono=True); d.t(284, y + 66, str(b), 21, 700)
        for x, w, s, sub in [(412, 170, str(t), f'{a} + {b}'), (616, 150, v, f'{t} ÷ 2')]:
            d.r(x, y, w, 86, 12, C['gas'][1], C['gas'][2]); d.t(x + w / 2, y + 40, s, 25, 700, C['gas'][0], 'middle'); d.t(x + w / 2, y + 70, sub, 17, fill=MUTE, a='middle')
        d.r(800, y, 150, 86, 12, C['gas'][1], C['gas'][2]); d.t(875, y + 55, g, 32, 700, C['gas'][0], 'middle')
        d.r(984, y, 168, 86, 12, C['sheet'][1], C['sheet'][0], 2); d.t(1068, y + 37, f'{n}：平均 {v}', 18, 700, C['sheet'][0], 'middle'); d.t(1068, y + 66, f'等第 {g}', 18, 700, C['sheet'][0], 'middle')
        for p, q in [(382, 408), (586, 612), (770, 796), (954, 980)]: d.arrow([(p, y + 43), (q, y + 43)], c='gas')
    d.t(48, 574, '迴圈做完第 1 位，就回到最左邊換第 2 位，直到三位都做完', 19, 600, C['mail'][0])
    d.note(48, 612, '把小華的 math 從 48 改成 50，只有第 2 列的數字會變', 'sheet')
    return d
