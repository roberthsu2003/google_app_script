"""各章開頭的情境圖。一張圖只說明該章最重要的一件事。"""
from kit import D, C, INK, MUTE, LINE
ALL = []
def fig(f): ALL.append(f); return f


def mark(d, ok, cx, cy, r=15):
    """圓形的勾或叉。"""
    c = 'sheet' if ok else 'bad'
    d.raw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{C[c][0]}"/>')
    d.icon('check' if ok else 'cross', cx, cy, r * 1.25, '#FFFFFF', 2.4)


@fig
def unpaid_drafts():
    d = D('unpaid-drafts', 1200, 620, '未付款的訂單變成催款草稿', '「訂單」工作表中，綠洲文創和遠景顧問未付款，程式各建立一封 Gmail 草稿，並在 J 欄寫上已建草稿。晨曦科技已付款，不建立草稿。再按一次選單時，兩筆都已有記號，所以建立 0 封。', '按一下選單，未付款的訂單都有催款草稿', '程式只存成草稿，要不要寄出由你決定')
    d.sheet(48, 130, [116, 96, 90, 104], [['客戶名稱', '小計', '付款狀態', '草稿狀態'], ['晨曦科技', '96,000', '已付款', ''], ['綠洲文創', '27,200', '未付款', '已建草稿'], ['遠景顧問', '25,000', '未付款', '已建草稿']], '訂單', hl={(2, 2), (3, 2)}, hc='bad', letters=False, size=17, rh=44)
    d.r(350, 256, 104, 88, 2, 'none', C['sheet'][0], 3)
    d.t(48, 380, '「未付款」而且還沒有記號，才建立草稿', 17, fill=MUTE)
    d.card(500, 216, 166, 96, '建立草稿', ['不會寄出'], 'gas', 'code', 19, 17)
    d.arrow([(460, 264), (494, 264)], c='gas')
    for y, n, o, p, m in ((130, '綠洲文創', 'ORD2026003', '辦公椅', '27,200'), (322, '遠景顧問', 'ORD2026006', '事務機', '25,000')):
        d.mail(722, y, 430, 176, '你的測試信箱', f'【付款提醒】訂單 {o} - {n}', [n + ' 您好：', f'{p}，應付金額 NT$ {m}'])
    d.arrow([(672, 250), (694, 250), (694, 218), (716, 218)], c='mail'); d.arrow([(672, 280), (694, 280), (694, 410), (716, 410)], c='mail')
    d.r(48, 430, 618, 108, 14, C['sheet'][1], C['sheet'][2], 1.8)
    d.t(70, 468, '再按一次選單', 20, 700, C['sheet'][0]); d.t(70, 504, '兩筆都寫著「已建草稿」，全部跳過，建立 0 封', 18)
    d.note(48, 588, '打開 Gmail 草稿匣，核對客戶和金額後，再自己按下寄出', 'mail', 'mail')
    return d


@fig
def clasp_install_place():
    d = D('clasp-install-place', 1200, 600, 'clasp 裝在專案資料夾裡', 'gas-course 資料夾裡有 AGENTS.md 與 unit01。clasp 裝在 unit01。在 unit01 執行 npx clasp --version 會看到 3.4.1；在外層的 gas-course 執行，會詢問是否安裝，因為那裡沒有 clasp。', 'clasp 裝在 unit01，只有在那裡才找得到', '同一個指令，在不同的資料夾執行，結果不同')
    d.r(48, 126, 480, 376, 16, C['none'][1], C['none'][2], 1.8); d.icon('folder', 78, 158, 28, MUTE, 2); d.t(104, 166, 'gas-course', 21, 700, mono=True)
    d.icon('doc', 92, 208, 24, MUTE); d.t(116, 215, 'AGENTS.md', 18, mono=True); d.t(500, 215, '課程的規則', 17, fill=MUTE, a='end')
    d.r(76, 242, 424, 232, 14, '#FFFFFF', C['gas'][2], 1.8); d.icon('folder', 106, 274, 28, C['gas'][0], 2); d.t(132, 282, 'unit01', 21, 700, C['gas'][0], mono=True)
    for i, (n, s, ic) in enumerate([('package.json', '工具清單', 'doc'), ('package-lock.json', '實際安裝的版本', 'doc'), ('node_modules', 'clasp 在這裡', 'plug')]):
        y = 326 + i * 48; d.icon(ic, 110, y - 6, 24, C['gas'][0]); d.t(134, y, n, 17, 600 if i == 2 else 400, mono=True); d.t(484, y, s, 17, 600 if i == 2 else 400, C['sheet'][0] if i == 2 else MUTE, 'end')
    for y, place, out, ok, msg in ((126, 'gas-course', ['Need to install the', 'following packages…'], 0, '這裡沒有 clasp，輸入 n 取消'), (322, 'unit01', ['3.4.1'], 1, '位置正確，看得到版本')):
        d.code(620, y, 532, [f'{place} > npx clasp --version'] + [(s, '#8FE3AE' if ok else '#FFB4AB') for s in out], '終端機', 17, 28, 130)
        mark(d, ok, 636, y + 154); d.t(662, y + 160, msg, 18, 600, C['sheet' if ok else 'bad'][0])
    d.arrow([(532, 196), (614, 196)], c='bad'); d.arrow([(506, 388), (614, 388)], c='sheet')
    d.note(48, 560, '看到 Need to install，就是位置不對。先執行 cd unit01', 'bad', 'bell')
    return d


@fig
def column_by_name():
    d = D('column-by-name', 1200, 600, '用欄名找資料', '三張測試訂單都是測試品、數量 2、單價 50。第一張數量在 B 欄，第二張單價在 B 欄，程式用欄名找位置，兩張都算出 100。第三張把單價改成售價，程式停下來提示缺少單價。', '欄位換了位置，也要算得對', '程式先在標題列找「數量」和「單價」，再拿下面的數字')
    for i, (h, row, v, c, out, sub) in enumerate([('原本的順序', ['品名', '數量', '單價'], ['測試品', '2', '50'], 'sheet', '2 × 50 = 100', '數量在 B 欄，單價在 C 欄'), ('兩欄對調', ['品名', '單價', '數量'], ['測試品', '50', '2'], 'sheet', '2 × 50 = 100', '位置變了，欄名沒變'), ('欄名改了', ['品名', '數量', '售價'], ['測試品', '2', '50'], 'bad', '缺少「單價」', '停下來說明，不亂算')]):
        x = 48 + i * 388
        d.t(x, 148, h, 20, 700, C[c][0])
        hl = {(0, j) for j, n in enumerate(row) if n in ('數量', '單價', '售價')}
        d.sheet(x, 166, [94, 94, 94], [row, v], '測試訂單', hl=hl if c == 'sheet' else {(0, 2)}, hc=c if c == 'bad' else 'web', size=19, rh=44)
        d.arrow([(x + 164, 326), (x + 164, 372)], c='gas')
        d.r(x, 380, 328, 104, 14, C[c][1], C[c][2], 1.8); mark(d, c == 'sheet', x + 34, 420 - 2); d.t(x + 62, 426, out, 22, 700, C[c][0]); d.t(x + 20, 464, sub, 17, fill=MUTE)
    d.note(48, 546, '寫成「第 2 欄 × 第 3 欄」，欄位一換，就可能算出錯的數字而沒有人發現', 'bad', 'bell')
    return d


@fig
def trigger_debug():
    d = D('trigger-debug', 1200, 660, '報名者沒有收到信時的檢查順序', '先看執行項目。沒有紀錄就檢查觸發條件；有紀錄但失敗，就看錯誤訊息和行號；狀態是完成，就看通知時間有沒有值，有值代表曾經寄出，先找垃圾郵件匣。', '報名的人沒收到信，先看「執行項目」', '觸發器在背景執行，出錯時不會跳出視窗')
    d.r(48, 124, 1104, 176, 14, '#FFFFFF', C['gas'][2], 1.8); d.r(48, 124, 1104, 44, 14, C['gas'][1], None); d.icon('play', 76, 146, 22, C['gas'][0], 2); d.t(98, 153, '執行項目', 19, 700, C['gas'][0])
    for x, s in ((98, '函式'), (420, '類型'), (640, '狀態')): d.t(x, 198, s, 17, fill=MUTE)
    for y, s, c in ((234, '失敗', 'bad'), (274, '完成', 'sheet')): d.t(98, y, 'handleFormSubmit', 18, mono=True); d.t(420, y, '觸發器', 18); d.pill(640, y - 22, s, c)
    d.t(1128, 234, '每執行一次，就多一筆紀錄', 17, fill=MUTE, a='end')
    for i, (q, c, a, l1, l2, ic) in enumerate([('沒有紀錄', 'none', '根本沒有啟動', '到「觸發條件」看有沒有安裝', '再核對函式名稱', 'clock'), ('狀態是「失敗」', 'bad', '跑到一半出錯', '點開紀錄，看錯誤訊息', '和第幾行', 'cross'), ('狀態是「完成」', 'sheet', '程式跑完了', '看試算表的「通知時間」，有值', '就先找垃圾郵件匣', 'mail')]):
        x = 48 + i * 378
        d.arrow([(x + 174, 306), (x + 174, 366)], c=c, label=None)
        d.pill(x + 174, 318, q, c, 17, a='middle')
        d.r(x, 374, 348, 184, 14, C[c][1], C[c][2], 1.8); d.tile(ic, x + 18, 392, c); d.t(x + 80, 424, a, 21, 700, C[c][0]); d.t(x + 20, 480, l1, 18); d.t(x + 20, 512, l2, 18)
    d.note(48, 618, '找到原因前，不要重寄信件，也不要再安裝一次觸發器', 'bad', 'bell')
    return d


@fig
def trigger_choice():
    d = D('trigger-choice', 1200, 620, '選擇簡單觸發器或可安裝觸發器', '三件工作先問同一個問題：要不要寄信、存取其他檔案或定時執行。修改狀態時寫入時間不需要，用簡單觸發器。修改狀態時寄信和每週一寄待辦清單都需要，用可安裝觸發器。', '要寄信或定時執行，就用可安裝觸發器', '三件工作，先問同一個問題')
    J = [('改狀態時，旁邊寫上時間', 'sheet'), ('改狀態時，寄信通知主管', 'mail'), ('每週一早上，寄出待辦清單', 'clock')]
    for i, (s, ic) in enumerate(J):
        y = 130 + i * 126; d.r(48, y, 328, 92, 14, '#FFFFFF', C['web'][2], 1.8); d.tile(ic, 64, y + 22, 'web'); d.t(128, y + 53, s, 18, 600, box=(48, 372))
    d.r(452, 130, 252, 344, 16, C['mail'][1], C['mail'][2], 1.8); d.t(578, 176, '需要其中一項嗎？', 21, 700, C['mail'][0], 'middle')
    for i, (s, ic) in enumerate([('寄信', 'mail'), ('打開其他檔案', 'folder'), ('定時執行', 'clock')]): d.icon(ic, 500, 236 + i * 72, 30, C['mail'][0], 2); d.t(530, 243 + i * 72, s, 20)
    for i in range(3): d.arrow([(382, 176 + i * 126), (446, 176 + i * 126)], c='web')
    d.r(800, 122, 352, 120, 14, C['sheet'][1], C['sheet'][2], 1.8); d.t(820, 158, '簡單觸發器', 21, 700, C['sheet'][0]); d.t(820, 190, '（Simple Trigger）', 17, fill=MUTE); d.t(820, 222, '函式取名 onEdit 就會執行', 18)
    d.r(800, 262, 352, 232, 14, C['gas'][1], C['gas'][2], 1.8); d.t(820, 300, '可安裝觸發器', 21, 700, C['gas'][0]); d.t(820, 332, '（Installable Trigger）', 17, fill=MUTE); d.t(820, 380, '要先安裝，並按同意授權', 18); d.t(820, 414, '才能用你的身分寄信', 18); d.t(820, 462, '安裝一次就好，不要重複', 17, fill=MUTE)
    d.arrow([(710, 176), (794, 176)], '不用', 'sheet'); d.arrow([(710, 302), (794, 302)], '寄信', 'gas'); d.arrow([(710, 428), (794, 428)], '定時', 'gas')
    d.note(48, 572, '把寄信寫在簡單觸發器 onEdit 裡，信不會寄出去', 'bad', 'bell')
    return d


@fig
def mail_three_actions():
    d = D('mail-three-actions', 1200, 600, '寄信、草稿與讀信的差別', 'sendEmail 一執行就把信寄到收件匣，收不回來。createDraft 只在草稿匣多一封信，由你按下寄出。搜尋信件只在執行記錄列出主旨，不寄信，但需要讀取信件的權限。', '執行之前，先看這一行會不會寄信', '三種動作看起來很像，結果差很多')
    for i, (c, ic, h, code, box, subj, a, b) in enumerate([('bad', 'mail', '寄信', 'sendEmail', '收件匣', '【測試】我的第一封…', '一執行就寄出', '收不回來'), ('mail', 'doc', '存草稿', 'createDraft', '草稿', '【測試】這是一封草稿', '只放在草稿匣', '由你確認後再寄'), ('web', 'browser', '搜尋和讀信', 'search', '執行記錄', '日期、寄件者、主旨', '不會寄信', '但程式看得到信件內容')]):
        x = 48 + i * 378
        d.r(x, 124, 348, 384, 16, C[c][1], C[c][2], 1.8); d.tile(ic, x + 18, 142, c); d.t(x + 80, 174, h, 22, 700, C[c][0])
        d.r(x + 18, 208, 312, 46, 9, '#1E2B3A', None); d.t(x + 34, 238, code + '(…)', 19, 600, '#E6EDF5', mono=True)
        d.arrow([(x + 174, 260), (x + 174, 298)], c=c)
        d.r(x + 18, 306, 312, 92, 10, '#FFFFFF', C[c][2]); d.t(x + 34, 336, box, 17, 700, MUTE); d.raw(f'<path d="M{x + 18} 348h312" stroke="{LINE}"/>'); d.t(x + 34, 380, subj, 18)
        d.t(x + 20, 442, a, 20, 700, C[c][0]); d.t(x + 20, 478, b, 18)
    d.note(48, 560, 'createDraft 後面如果接著 .send()，草稿也會被寄出去', 'bad', 'bell')
    return d


@fig
def drive_organize():
    d = D('drive-organize', 1200, 580, '把檔案移到當月的子資料夾', '執行前，說明.txt 放在郵件日曆練習資料夾。執行 demoOrganize 後，程式建立 2026-12 子資料夾，把說明.txt 移進去。檔案識別碼沒有改變，還是同一個檔案。資料夾以外的檔案不會動到。', '檔案依月份放好，以後才找得到', '程式只整理「郵件日曆練習」這個資料夾')
    for x, h in ((48, '整理前'), (672, '整理後')):
        d.t(x, 148, h, 20, 700, MUTE if x < 100 else C['sheet'][0]); d.r(x, 164, 480, 280, 16, C['none'][1] if x < 100 else C['sheet'][1], C['none'][2] if x < 100 else C['sheet'][2], 1.8)
        d.icon('folder', x + 34, 198, 30, C['mail'][0], 2); d.t(x + 60, 206, '郵件日曆練習', 21, 700)
    def file(x, y, c):
        d.r(x, y, 400, 84, 12, '#FFFFFF', C[c][2], 1.8); d.icon('doc', x + 34, y + 42, 34, C[c][0], 2); d.t(x + 66, y + 36, '說明.txt', 20, 700); d.t(x + 66, y + 66, '識別碼（ID）1a2B…', 17, fill=MUTE)
    file(88, 250, 'web')
    d.r(700, 234, 436, 186, 14, '#FFFFFF', C['mail'][2], 1.8); d.icon('folder', 734, 266, 28, C['mail'][0], 2); d.t(760, 274, '2026-12', 20, 700, C['mail'][0]); d.pill(1120, 250, '新建立', 'sheet', 16, a='end'); file(718, 312, 'web')
    d.arrow([(534, 304), (666, 304)], '依建立月份', 'gas')
    d.t(48, 484, '移動不是複製：ID 相同，代表還是同一個檔案', 19, 600)
    d.note(48, 532, '原資料夾找不到檔案時，先看子資料夾，不要再建立一次', 'mail', 'bell')
    return d


@fig
def json_letter():
    d = D('json-letter', 1200, 600, '資料先變成文字才能傳送', '左邊 Apps Script 有活動的物件，用 JSON.stringify 變成一行文字，經過網路傳送。右邊的網頁收到文字，用 JSON.parse 變回物件，再顯示入門工作坊、名額 30。', '網路只能傳文字，所以資料要先拆開再組回去', 'JavaScript 物件表示法（JSON）是兩邊說好的寫法')
    d.panel(48, 126, 320, 276, 'Apps Script', 'gas', 'code'); d.t(68, 200, '程式裡的資料（物件）', 17, fill=MUTE)
    d.panel(832, 126, 320, 276, '網頁', 'web', 'browser'); d.t(852, 200, '又變回資料，可以顯示', 17, fill=MUTE)
    for i, (k, v) in enumerate([('編號', 'E001'), ('名稱', '入門工作坊'), ('名額', '30')]):
        y = 220 + i * 54; d.r(68, y, 280, 44, 8, '#FFFFFF', C['gas'][2]); d.t(84, y + 29, k, 18, 600, C['gas'][0]); d.t(160, y + 29, v, 19)
    d.r(852, 220, 280, 152, 12, '#FFFFFF', C['web'][2]); d.t(872, 260, '入門工作坊', 22, 700); d.t(872, 296, '編號 E001', 18, fill=MUTE); d.t(872, 342, '名額 30', 20, 600, C['web'][0])
    d.r(446, 212, 308, 128, 12, C['mail'][1], C['mail'][2], 1.8); d.t(466, 242, '網路上傳送的文字', 17, 700, C['mail'][0])
    for i, s in enumerate(['{ "編號": "E001",', '  "名稱": "入門工作坊",', '  "名額": 30 }']): d.t(466, 268 + i * 26, s, 17, mono=True)
    d.arrow([(374, 276), (440, 276)], c='gas'); d.arrow([(760, 276), (826, 276)], c='web')
    d.t(407, 440, 'JSON.stringify', 19, 700, C['gas'][0], 'middle', True); d.t(407, 468, '拆開，變成文字', 17, fill=MUTE, a='middle')
    d.t(793, 440, 'JSON.parse', 19, 700, C['web'][0], 'middle', True); d.t(793, 468, '組回來，變成資料', 17, fill=MUTE, a='middle')
    d.raw(f'<path d="M407 418V300M793 418V300" stroke="{LINE}" stroke-width="2" stroke-dasharray="5 5"/>')
    d.note(48, 552, '文字裡的欄位名稱要用雙引號，少一個，對方就組不回來', 'bad', 'bell')
    return d


@fig
def call_other_api():
    d = D('call-other-api', 1200, 640, '向別人的網站要匯率', '你的程式向匯率網站送出請求。收到回應後檢查兩件事：狀態碼是不是 200，內容的 result 是不是 success。兩項都通過才換算並寫入匯率工作表。404 代表網址錯，200 但 result 是 error 代表內容失敗，兩種都停下來。', '這次換你的程式，去問別人的網站', '收到回應像收包裹：先看有沒有送到，再打開看內容')
    d.card(48, 150, 250, 110, '你的程式', ['UrlFetchApp'], 'gas', 'code'); d.card(902, 150, 250, 110, '匯率網站', ['提供每天的匯率'], 'web', 'cloud')
    d.arrow([(304, 180), (896, 180)], '請給我台幣的匯率', 'gas'); d.arrow([(896, 232), (304, 232)], '應用程式介面（API）的回應', 'web')
    for x, s, sub in ((330, '檢查 1：狀態碼', '包裹有沒有送到'), (620, '檢查 2：result', '是不是你要的東西')): d.t(x, 322, s, 19, 700); d.t(x, 348, sub, 17, fill=MUTE)
    rows = [('網址寫錯', '404', None, '停下來，說明原因', 0), ('幣別不存在', '200', 'error', '停下來，說明原因', 0), ('一切正常', '200', 'success', '換算後寫進「匯率」', 1)]
    for i, (h, a, b, r, ok) in enumerate(rows):
        y = 366 + i * 72; c = 'sheet' if ok else 'bad'
        d.r(48, y, 1104, 60, 12, C[c][1], C[c][2]); d.t(70, y + 38, h, 19, 700)
        mark(d, a == '200', 346, y + 30); d.t(372, y + 37, a, 20, 600, mono=True)
        if b: mark(d, b == 'success', 636, y + 30); d.t(662, y + 37, b, 20, 600, mono=True)
        else: d.t(636, y + 37, '不用再看', 17, fill=MUTE)
        d.t(880, y + 37, r, 18, 700, C[c][0])
    d.note(48, 616, '狀態碼是 200，也可能是失敗的內容，所以兩項都要檢查', 'bad', 'bell')
    return d


@fig
def supply_read():
    d = D('supply-read', 1200, 640, '網頁怎麼拿到試算表的庫存', '網頁不能直接讀試算表。它請 Apps Script 的 listSupplies 讀取「用品」，再把結果交回網頁。等待時顯示讀取中，成功時列出用品，失敗時用紅字說明原因。', '網頁向 Apps Script 要資料，再自己顯示', '網頁不能直接讀試算表，要請 listSupplies 幫忙')
    d.sheet(48, 150, [72, 92, 72, 64], [['編號', '名稱', '單位', '庫存'], ['S001', '原子筆', '支', '20'], ['S002', '影印紙', '包', '5'], ['S003', '便利貼', '本', '12']], '用品', letters=False, size=17, rh=40)
    d.card(448, 200, 250, 110, 'listSupplies', ['讀好資料再交出去'], 'gas', 'code', 20, 17)
    d.arrow([(354, 255), (442, 255)], '讀取', 'sheet')
    d.browser(840, 130, 312, 236, '辦公用品領用登記'); d.t(860, 202, '共 5 項用品', 18, 700, C['sheet'][0])
    for i, (a, b) in enumerate([('原子筆', '20 支'), ('影印紙', '5 包'), ('便利貼', '12 本'), ('…', '')]): d.t(860, 238 + i * 32, a, 18); d.t(1130, 238 + i * 32, b, 18, a='end')
    d.arrow([(834, 230), (704, 230)], '請給我用品', 'web', at=(769, 206), size=16); d.arrow([(704, 282), (834, 282)], '用品資料', 'gas', at=(769, 308), size=16)
    d.t(48, 424, '要讓同事看得懂現在的狀況', 20, 700)
    for i, (h, s, c, ic) in enumerate([('等待時', '讀取中…', 'none', 'clock'), ('成功時', '共 5 項用品', 'sheet', 'check'), ('失敗時', '用紅色字寫出原因', 'bad', 'cross')]):
        x = 48 + i * 378; d.r(x, 444, 348, 92, 14, C[c][1], C[c][2], 1.8); d.tile(ic, x + 18, 466, c); d.t(x + 84, 482, h, 17, fill=MUTE); d.t(x + 84, 514, s, 20, 700, C[c][0])
    d.note(48, 592, '沒有處理失敗，畫面會一直停在「讀取中」', 'bad', 'bell')
    return d


@fig
def access_scope():
    d = D('access-scope', 1200, 600, '部署時誰可以存取的四個選項', '選只有我自己，只有你能打開網頁。選公司或學校名稱，你和同事能打開。選所有 Google 帳戶使用者，任何登入 Google 的人都能打開。選所有人，不用登入也能打開。個人 Gmail 沒有公司這個選項。', '「誰可以存取」選錯，外人也打得開', '同一個網址，四種選項能打開的人不同')
    X = [470, 650, 830, 1030]
    for x, s, ic, c in zip(X, ('你', '同事', '其他 Google 帳號', '沒登入的人'), ('user', 'user', 'browser', 'browser'), ('web', 'web', 'none', 'none')):
        d.tile(ic, x - 24, 120, c); d.t(x, 196, s, 18, 700, a='middle')
    for i, (h, sub, n, c) in enumerate([('只有我自己', '個人工具', 1, 'sheet'), ('公司或學校名稱', '內部工具', 2, 'sheet'), ('所有 Google 帳戶使用者', '不適合放內部資料', 3, 'mail'), ('所有人', '只放公開資訊', 4, 'bad')]):
        y = 216 + i * 78; d.r(48, y, 1104, 66, 12, C[c][1], C[c][2]); d.t(68, y + 29, h, 19, 700); d.t(68, y + 54, sub, 17, fill=MUTE)
        for k, x in enumerate(X):
            if k < n: mark(d, 1, x, y + 33)
            else: d.icon('lock', x, y + 33, 26, '#8A99A8', 2)
    d.note(48, 568, '個人 Gmail 沒有「公司」這個選項，練習時請選「只有我自己」', 'bad', 'bell')
    return d


@fig
def static_catalog():
    d = D('static-catalog', 1200, 620, '商品資料變成型錄卡片', '網頁檔案裡的 products 放著商品資料。程式把每一筆資料做成一張卡片。無線滑鼠庫存 45，27 吋螢幕庫存是 0，所以用紅字顯示缺貨。搜尋電腦周邊時只留下這兩張。', '一筆商品資料，變成一張卡片', '商品先寫在網頁裡，之後再換成試算表的資料')
    d.code(48, 130, 440, ['let products = [', '  …', ("  { 名稱: '27 吋螢幕',", '#FFD98A'), ("    分類: '電腦周邊',", '#FFD98A'), ('    價格: 6500, 庫存: 0 },', '#FFD98A'), ("  { 名稱: '無線滑鼠',", '#9FD0FF'), ("    分類: '電腦周邊',", '#9FD0FF'), ('    價格: 690, 庫存: 45 },', '#9FD0FF'), '];'], 'index.html', 18, 31)
    d.t(48, 496, '資料只放一個地方', 19, 700); d.t(48, 526, '改價格時，卡片會跟著改', 17, fill=MUTE)
    d.browser(600, 130, 552, 390, '商品型錄'); d.r(624, 192, 330, 42, 8, '#FFFFFF', LINE); d.t(640, 220, '電腦周邊', 18); d.t(974, 220, '符合 2 項', 18, 600, C['web'][0])
    for i, (n, p, s, c) in enumerate([('27 吋螢幕', 'NT$ 6,500', '缺貨', 'bad'), ('無線滑鼠', 'NT$ 690', '庫存 45', 'sheet')]):
        x = 624 + i * 260; d.r(x, 256, 244, 236, 12, '#FFFFFF', LINE, 1.8); d.pill(x + 18, 274, s, c); d.t(x + 18, 350, n, 22, 700); d.t(x + 18, 384, '電腦周邊', 17, fill=MUTE); d.t(x + 18, 450, p, 24, 700)
    d.arrow([(494, 300), (594, 300)], '做成卡片', 'web')
    d.note(48, 580, '庫存是 0 就顯示「缺貨」，這個判斷寫在程式裡，不用自己改文字', 'sheet')
    return d


@fig
def catalog_debug():
    d = D('catalog-debug', 1200, 660, '型錄沒有商品時的檢查順序', '資料從試算表經過 Apps Script、Worker 到網頁。先直接開啟 exec 網址，不正常就修 Apps Script。正常再開 api products，不正常就修 Worker。兩段都正常，才檢查網頁的 Console 和 Network。', '型錄沒有商品，從源頭一段一段查', '資料從左邊流到右邊，第一個不正常的地方就是原因')
    for i, (a, u, ic, c, good, rows) in enumerate([('1 Apps Script', '…/exec?action=list', 'code', 'gas', '看到 "ok":true 和商品', [('出現 Google 登入畫面', '存取權改成「所有人」'), ('還是舊的結果', '部署作業改用「新版本」')]), ('2 Worker', '…/api/products', 'shield', 'cf', '看到 "ok":true 和商品', [('請檢查 GAS_URL…', '核對 GAS_URL 的網址'), ('無法連上網站', '確認 npm run dev 在執行')]), ('3 網頁', '按 F12 看 Console', 'browser', 'web', '看到 6 項商品', [('Console 有紅字', '把完整訊息交給 AI'), ('沒有錯誤也沒有商品', '核對網頁的欄位名稱')])]):
        x = 48 + i * 386
        d.r(x, 124, 332, 104, 14, C[c][1], C[c][0], 2); d.tile(ic, x + 16, 152, c); d.t(x + 78, 168, a, 21, 700); d.t(x + 78, 200, u, 16, 600, C[c][0])
        if i < 2: d.arrow([(x + 336, 176), (x + 380, 176)], c='sheet'); d.t(x + 359, 156, '正常', 15, 700, C['sheet'][0], 'middle')
        mark(d, 1, x + 24, 262, 13); d.t(x + 46, 268, good, 17, 600, C['sheet'][0])
        d.t(x + 4, 318, '不是這樣的話', 17, fill=MUTE)
        for k, (p, q) in enumerate(rows):
            y = 334 + k * 112; d.r(x, y, 332, 98, 12, '#FFFFFF', C[c][2], 1.6); d.t(x + 18, y + 38, p, 18, 700, C['bad'][0]); d.t(x + 18, y + 72, q, 18)
    d.note(48, 614, '先找出是哪一段，再請人工智慧（AI）修那一段，才不會改錯地方', 'sheet')
    return d


@fig
def deploy_targets():
    d = D('deploy-targets', 1200, 620, '改了哪裡就用對應的指令', '這次只改 catalog/web/public 的網頁，執行 npm run deploy，會更新 Cloudflare 的網站，客戶用手機就看到新畫面。clasp push 更新的是 Apps Script，這次不需要。DESIGN.md 放在 public 外面，不會公開。', '只改了網頁，用 npm run deploy 就好', '兩個指令更新的地方不同')
    d.r(48, 126, 380, 282, 16, C['none'][1], C['none'][2], 1.8); d.icon('folder', 78, 158, 28, MUTE, 2); d.t(104, 166, 'catalog/web', 20, 700, mono=True)
    d.icon('doc', 92, 208, 24, MUTE); d.t(116, 215, 'DESIGN.md', 18, mono=True); d.t(404, 215, '不會公開', 17, fill=MUTE, a='end')
    d.r(72, 240, 332, 144, 12, '#FFFFFF', C['web'][0], 2.4); d.icon('folder', 100, 270, 26, C['web'][0], 2); d.t(126, 278, 'public', 20, 700, C['web'][0], mono=True); d.pill(388, 255, '會公開', 'web', 16, a='end')
    d.icon('browser', 108, 322, 24, C['web'][0]); d.t(132, 329, 'index.html', 18, 600, mono=True); d.t(132, 362, '這次只改這個檔案', 17, 600, C['web'][0])
    d.card(660, 244, 230, 104, 'Cloudflare', ['型錄網站'], 'cf', 'cloud'); d.arrow([(434, 296), (654, 296)], 'npm run deploy', 'cf', mono=True)
    d.r(984, 146, 168, 262, 24, INK, None); d.r(992, 154, 152, 246, 18, '#FFFFFF', None); d.r(992, 154, 152, 46, 18, '#0F5C5C', None); d.r(992, 180, 152, 20, 0, '#0F5C5C', None); d.t(1068, 185, '商品型錄', 18, 700, '#FFFFFF', 'middle')
    for i, (n, s, c) in enumerate([('無線滑鼠', '庫存 45', 'sheet'), ('27 吋螢幕', '缺貨', 'bad')]): d.r(1002, 212 + i * 92, 132, 82, 9, '#FFFFFF', LINE); d.t(1012, 240 + i * 92, n, 17, 700); d.pill(1012, 252 + i * 92, s, c, 14)
    d.arrow([(896, 296), (978, 296)], c='web'); d.t(1068, 434, '客戶的手機', 17, fill=MUTE, a='middle')
    d.r(48, 448, 842, 84, 14, '#FFFFFF', LINE, 1.6, True); d.icon('code', 82, 490, 28, MUTE); d.t(112, 497, 'npx clasp push', 19, 600, MUTE, mono=True); d.arrow([(300, 490), (380, 490)], c='none', dash=True); d.t(398, 497, '更新 Apps Script，這次沒有改到，不用執行', 18, fill=MUTE)
    d.note(48, 586, '部署後，用手機打開正式網址，再測一次搜尋和詢價', 'sheet')
    return d


@fig
def restyle_check():
    d = D('restyle-check', 1200, 620, '外觀改變但功能不變', '左邊是改版前的樸素型錄，右邊是套用設計規範後的型錄。兩邊搜尋電腦周邊都找到 2 項，27 吋螢幕都顯示缺貨，詢價按鈕都能使用。', '畫面變好看，搜尋和詢價的結果要一樣', '改之前測一次，改之後用相同的操作再測一次')
    for k, x in enumerate((48, 640)):
        new = k == 1
        d.t(x, 146, ('改版前', '改版後')[k], 20, 700, '#0F5C5C' if new else MUTE)
        d.browser(x, 162, 512, 282, '商品型錄')
        if new: d.r(x + 2, 205, 508, 50, 0, '#0F5C5C', None)
        d.t(x + 20, 238, '商品型錄', 20, 700, '#FFFFFF' if new else INK)
        d.r(x + 210, 213, 280, 34, 8 if new else 0, '#FFFFFF', LINE if new else '#8A99A8'); d.t(x + 224, 236, '電腦周邊', 17)
        for i, (n, s, c) in enumerate([('無線滑鼠', '庫存 45', 'sheet'), ('27 吋螢幕', '缺貨', 'bad')]):
            cx = x + 20 + i * 242; d.r(cx, 270, 228, 156, 12 if new else 0, '#FFFFFF', LINE if new else '#8A99A8')
            if new: d.pill(cx + 14, 282, s, c, 15); d.t(cx + 16, 344, n, 20, 700); d.r(cx + 14, 370, 84, 40, 8, '#0F5C5C', None); d.t(cx + 56, 396, '詢價', 17, 700, '#FFFFFF', 'middle')
            else: d.t(cx + 14, 300, n, 17); d.t(cx + 14, 332, s, 17, fill=C['bad'][0] if c == 'bad' else INK); d.r(cx + 14, 374, 60, 32, 0, '#EEEEEE', '#8A99A8'); d.t(cx + 44, 396, '詢價', 16, a='middle')
    d.arrow([(566, 300), (634, 300)], c='ai'); d.icon('spark', 600, 268, 30, C['ai'][0], 2)
    for i, s in enumerate(['搜尋「電腦周邊」：都是 2 項', '27 吋螢幕：都是缺貨', '詢價：都能送出']):
        x = 48 + i * 378; d.r(x, 472, 348, 58, 12, C['sheet'][1], C['sheet'][2]); mark(d, 1, x + 30, 501); d.t(x + 56, 508, s, 18, 600)
    d.note(48, 582, '顏色正確，不代表功能正常', 'bad', 'bell')
    return d


@fig
def print_catalog():
    d = D('print-catalog', 1200, 640, '同一個網頁在螢幕和紙本的樣子', '螢幕上的型錄有深色頁首、搜尋框和詢價按鈕。按列印後，列印專用的樣式隱藏搜尋框和按鈕，頁首改成白底深色字，卡片一列兩張，缺貨仍然印出來。', '同一個網頁，列印時換一套樣式', '紙上用不到的按鈕和搜尋框，列印時先藏起來')
    d.t(48, 146, '螢幕', 20, 700, C['web'][0]); d.browser(48, 162, 560, 376, '商品型錄'); d.r(50, 205, 556, 56, 0, '#0F5C5C', None); d.t(72, 241, '商品型錄', 22, 700, '#FFFFFF')
    d.r(72, 278, 330, 40, 8, '#FFFFFF', LINE); d.t(88, 305, '辦公家具', 18)
    for i, (n, p) in enumerate([('人體工學椅', 'NT$ 4,800'), ('電動升降桌', 'NT$ 12,800')]):
        x = 72 + i * 262; d.r(x, 336, 248, 180, 12, '#FFFFFF', LINE); d.t(x + 18, 374, n, 20, 700); d.t(x + 18, 414, p, 20); d.r(x + 18, 452, 90, 44, 8, '#0F5C5C', None); d.t(x + 63, 480, '詢價', 17, 700, '#FFFFFF', 'middle')
    d.arrow([(620, 340), (722, 340)], '列印', 'web'); d.t(671, 376, 'Ctrl+P', 17, fill=MUTE, a='middle', mono=True)
    d.t(740, 146, '紙本或 PDF', 20, 700, MUTE); d.r(746, 168, 412, 376, 2, '#D5DDE5', None); d.r(740, 162, 412, 376, 2, '#FFFFFF', '#8A99A8')
    d.t(766, 210, '商品型錄', 22, 700); d.raw(f'<path d="M766 226h360" stroke="{INK}" stroke-width="2"/>')
    for i, (n, p, s) in enumerate([('人體工學椅', 'NT$ 4,800', '庫存 12'), ('電動升降桌', 'NT$ 12,800', '庫存 3')]):
        x = 766 + i * 184; d.r(x, 246, 176, 138, 4, '#FFFFFF', '#8A99A8'); d.t(x + 14, 280, n, 18, 700); d.t(x + 14, 316, p, 18); d.t(x + 14, 356, s, 17)
    for i, s in enumerate(['沒有搜尋框和詢價按鈕', '卡片一列兩張，不會切成兩頁', '白底深色字，比較省墨水']): mark(d, 1, 780, 416 + i * 40, 12); d.t(802, 422 + i * 40, s, 18)
    d.note(48, 598, '紙本印出後不會更新，交給客戶前，先核對試算表的價格', 'mail', 'bell')
    return d


@fig
def acceptance_three():
    d = D('acceptance-three', 1200, 620, '每個功能都用三種方式測試', '第一種是正常操作，投影機報修後顯示編號。第二種是違反規則，同一台投影機再報修一次，顯示已有人報修。第三種不用網頁，直接送出網頁沒有列出的碎紙機 EQ06，後端也擋下來。', '驗收時，要想辦法讓它出錯', '只試成功的那一次，看不出規則有沒有漏洞')
    for i, (c, h, q) in enumerate([('sheet', '1 正常操作', '做得到該做的事嗎？'), ('mail', '2 違反規則', '擋得住不該做的事嗎？'), ('bad', '3 不用網頁，直接送資料', '後端也會擋嗎？')]):
        x = 48 + i * 378; d.t(x, 148, h, 21, 700, C[c][0]); d.t(x, 178, q, 18, fill=MUTE)
        if i < 2:
            d.browser(x, 196, 348, 172, '設備報修'); d.t(x + 20, 272, '設備', 17, fill=MUTE); d.r(x + 76, 248, 250, 38, 7, '#FFFFFF', LINE); d.t(x + 90, 274, '投影機　3樓會議室', 18); d.r(x + 76, 308, 92, 40, 8, C['web'][0], None); d.t(x + 122, 334, '送出', 17, 700, '#FFFFFF', 'middle'); d.t(x + 186, 334, ('第一次', '同一台再送')[i], 17, fill=MUTE)
        else: d.code(x, 196, 348, ["fetch('/api/tickets', {", '  …', ("  equipmentId: 'EQ06'", '#FFD98A'), '})'], 'F12 → Console', 17, 30, 172)
        d.arrow([(x + 174, 374), (x + 174, 412)], c=c)
        d.r(x, 420, 348, 108, 14, '#FFFFFF', C[c][2], 1.8); mark(d, 1, x + 32, 456); d.t(x + 58, 463, ('報修成功，有編號', '「已有人報修」', '「不接受報修」')[i], 20, 700); d.t(x + 20, 504, ('試算表多一列', '試算表沒有新增', '網頁沒列出的碎紙機也被擋')[i], 18)
    d.note(48, 582, '三種都看到預期的結果，這個功能才算通過', 'sheet')
    return d


@fig
def mcp_can_do():
    d = D('mcp-can-do', 1200, 620, '模型情境協定（MCP）可以做的事', '你在 Antigravity 說出需求。AI 透過 MCP 直接操作 Google 服務：查詢和修改試算表、在 Gmail 建立草稿、在日曆新增行程。你再打開原本的服務核對結果。', '說出需求，AI 直接到 Google 服務動手', '模型情境協定（MCP）像一條線，把人工智慧（AI）和你的 Google 服務接起來')
    d.panel(48, 126, 360, 400, 'Antigravity 對話', 'ai', 'spark')
    for i, (y, h, ls) in enumerate([(184, 72, ['哪幾筆還沒付款？']), (272, 100, ['替未付款的訂單', '準備催款草稿'] ), (388, 100, ['明天 10 點提醒我', '追蹤未付款'])]):
        d.r(68, y, 320, h, 12, '#FFFFFF', C['ai'][2])
        for k, s in enumerate(ls): d.t(88, y + h / 2 + 7 + (k - (len(ls) - 1) / 2) * 30, s, 19)
    d.r(470, 276, 120, 96, 16, C['ai'][0], None); d.icon('plug', 530, 306, 34, '#FFFFFF', 2); d.t(530, 354, 'MCP', 21, 700, '#FFFFFF', 'middle')
    d.arrow([(412, 324), (464, 324)], c='ai')
    d.sheet(700, 126, [140, 120, 120], [['客戶名稱', '小計', '付款狀態'], ['綠洲文創', '27,200', '未付款'], ['遠景顧問', '25,000', '未付款']], '訂單_報表練習', size=17, letters=False, hl={(1, 2), (2, 2)}, hc='bad')
    d.r(700, 302, 452, 96, 14, '#FFFFFF', C['mail'][2], 1.8); d.tile('mail', 718, 326, 'mail'); d.t(784, 344, 'Gmail 草稿', 20, 700, C['mail'][0]); d.t(784, 374, '付款提醒 ORD2026003 綠洲文創', 18)
    d.r(700, 430, 452, 96, 14, '#FFFFFF', C['web'][2], 1.8); d.tile('calendar', 718, 454, 'web'); d.t(784, 472, 'Google 日曆', 20, 700, C['web'][0]); d.t(784, 502, '明天 10:00　追蹤未付款訂單', 18)
    d.arrow([(594, 300), (640, 300), (640, 218), (694, 218)], c='sheet'); d.arrow([(594, 324), (640, 324), (640, 350), (694, 350)], c='mail'); d.arrow([(594, 350), (620, 350), (620, 478), (694, 478)], c='web')
    d.note(48, 582, 'AI 做完後，打開試算表、Gmail 和日曆，自己核對一次', 'sheet')
    return d


@fig
def mcp_boundary():
    d = D('mcp-boundary', 1200, 620, '沒有人開口，AI 就不會動', '你在試算表新增第七筆未付款的訂單。沒有告訴 AI 時，整列會因為條件式格式設定變紅，但小計空白，催款草稿仍然是 2 封。告訴 AI 之後，小計補上 6,000，草稿變成 3 封。', '新增一筆訂單，AI 會自己處理嗎？', '同一筆訂單，差別只在有沒有人開口')
    for x, head, c, sub_, drafts, res, ok in ((48, '沒有告訴 AI', 'bad', '', '2 封', '沒有新增草稿', 0), (616, '告訴 AI 之後', 'sheet', '6,000', '3 封', '多了山海設計的草稿', 1)):
        d.panel(x, 124, 536, 404, head, c, 'chat' if ok else 'clock')
        d.r(x + 20, 182, 496, 50, 12, '#FFFFFF', C['ai'][2] if ok else LINE, 1.5, not ok)
        d.t(x + 38, 214, '「多了一筆訂單，請補小計並寫草稿」' if ok else '（沒有人說話）', 18, fill=INK if ok else MUTE)
        d.sheet(x + 20, 254, [140, 120, 110, 126], [['訂單編號', '客戶名稱', '小計', '付款狀態'], ['ORD2026007', '山海設計', sub_, '未付款']], size=17, letters=False, hl={(1, 0), (1, 1), (1, 2), (1, 3)}, hc='bad', rh=42)
        d.t(x + 20, 366, '變紅是試算表裡的規則，和 AI 無關', 17, fill=MUTE)
        d.r(x + 20, 392, 496, 110, 14, '#FFFFFF', C['mail'][2], 1.8); d.tile('mail', x + 38, 423, 'mail'); d.t(x + 104, 440, '催款草稿：' + drafts, 21, 700, C['mail'][0]); d.t(x + 104, 474, res, 18)
        mark(d, ok, x + 480, 447, 18)
    d.note(48, 582, '臨時問一次，用 MCP。要一直自動做下去，用 Apps Script', 'gas')
    return d


@fig
def script_start():
    d = D('script-start', 1200, 640, '誰啟動 Apps Script 程式', '程式有三種啟動方式。人點選訂單工具選單；觸發器在表單送出或每天早上 8 點啟動；網站和 LINE 呼叫應用程式介面（API）的網址。啟動後，Apps Script 在 Google 雲端執行，更新業績彙總、建立催款草稿，或回傳剩餘名額。', '看到一支程式，先問「誰啟動它？」', '人、觸發器（Trigger），或別的程式透過應用程式介面（API）呼叫')
    for y, c, ic, h, a, b in ((126, 'web', 'user', '人', '點選「訂單工具」選單', '或在編輯器按「執行」'), (280, 'mail', 'clock', '事件或時間', '有人送出表單', '每天早上 8 點'), (434, 'line', 'chat', '別的程式', '網站查詢剩餘名額', 'LINE 收到訊息')):
        d.r(48, y, 400, 130, 14, C[c][1], C[c][2], 1.8); d.tile(ic, 68, y + 41, c); d.t(136, y + 42, h, 21, 700, C[c][0]); d.t(136, y + 76, a, 18); d.t(136, y + 106, b, 18)
    d.r(570, 250, 216, 190, 16, C['gas'][0], None); d.icon('code', 678, 292, 42, '#FFFFFF', 2)
    d.t(678, 346, 'Apps Script', 22, 700, '#FFFFFF', 'middle'); d.t(678, 380, '在 Google 雲端執行', 18, fill='#FFFFFF', a='middle'); d.t(678, 410, '電腦關機也可以', 18, fill='#FFFFFF', a='middle')
    d.arrow([(452, 191), (510, 191), (510, 290), (564, 290)], '選單', 'web', at=(510, 236)); d.arrow([(452, 345), (564, 345)], '觸發器', 'mail', at=(508, 345)); d.arrow([(452, 499), (510, 499), (510, 400), (564, 400)], 'API', 'line', at=(510, 454))
    for y, c, ic, h, a in ((146, 'sheet', 'sheet', '更新試算表', '業績彙總'), (300, 'mail', 'mail', '準備信件', '催款草稿、確認信'), (454, 'web', 'browser', '回傳資料', '剩餘名額：3')):
        d.r(880, y, 272, 90, 14, '#FFFFFF', C[c][2], 1.8); d.tile(ic, 896, y + 21, c); d.t(960, y + 40, h, 20, 700, C[c][0]); d.t(960, y + 68, a, 18)
    d.arrow([(790, 290), (834, 290), (834, 191), (874, 191)], c='gas'); d.arrow([(790, 345), (874, 345)], c='gas'); d.arrow([(790, 400), (834, 400), (834, 499), (874, 499)], c='gas')
    d.note(48, 606, '模型情境協定（MCP）要有人開口，Apps Script 可以由事件、時間或別的程式啟動', 'gas')
    return d


@fig
def first_trigger():
    d = D('first-trigger', 1200, 620, '第一個觸發器', '第一步執行 startClock，和 Google 約定每分鐘執行 recordTime。第二步關掉試算表，觸發紀錄仍然在 14:01、14:02、14:03 各多一列，未付款都是 2 筆。第三步執行 stopClock，約定取消，紀錄不再增加。', '關掉試算表，程式還是每分鐘執行', '你只按一次開始，之後由 Google 負責等待和執行')
    for x, n, c, h in ((48, 1, 'gas', '執行 startClock'), (430, 2, 'sheet', '關掉試算表'), (864, 3, 'bad', '執行 stopClock')):
        d.badge(n, x + 18, 142, c); d.t(x + 46, 149, h, 21, 700, C[c][0])
    d.r(48, 178, 288, 296, 14, C['gas'][1], C['gas'][2], 1.8); d.icon('clock', 192, 232, 56, C['gas'][0], 2)
    d.t(192, 300, '和 Google 約定', 20, 700, C['gas'][0], 'middle'); d.t(192, 344, '每 1 分鐘', 20, a='middle'); d.t(192, 380, '執行 recordTime', 18, a='middle', mono=True); d.t(192, 430, '這就是觸發器（Trigger）', 17, fill=MUTE, a='middle')
    d.arrow([(342, 326), (424, 326)], c='gas')
    d.sheet(430, 178, [190, 130], [['執行時間', '未付款筆數'], ['14:01:12', '2'], ['14:02:12', '2'], ['14:03:12', '2']], '觸發紀錄', hl={(1, 0), (2, 0), (3, 0)}, hc='sheet', letters=False, rh=44)
    d.t(430, 430, '沒有人按執行，', 18); d.t(430, 460, '也沒有人跟 AI 說話', 18)
    d.arrow([(758, 326), (858, 326)], c='bad')
    d.r(864, 178, 288, 296, 14, C['bad'][1], C['bad'][2], 1.8); mark(d, 0, 1008, 232, 28)
    d.t(1008, 300, '取消約定', 20, 700, C['bad'][0], 'middle'); d.t(1008, 344, '紀錄不再增加', 20, a='middle'); d.t(1008, 380, '觸發條件 0 個', 18, a='middle')
    d.note(48, 560, '測試完一定要停止，否則會一直用掉每天的執行額度', 'bad', 'bell')
    return d


@fig
def custom_function_flow():
    d = D('custom-function-flow', 1200, 620, '自訂函式怎麼算出結果', '第一步在 I2 輸入 =RATING(G2)。第二步試算表把 G2 的 85 交給 Apps Script 的 RATING。第三步程式判斷 85 在 80 以上，用 return 傳回 B。第四步 I2 顯示 B，儲存格裡仍是公式。', '值交給程式，答案回到儲存格', '自訂函式（Custom Function）用起來和內建函式一樣，計算規則由你決定')
    d.badge(1, 66, 142, 'sheet'); d.t(94, 149, '輸入公式', 21, 700, C['sheet'][0])
    d.r(48, 174, 440, 46, 8, '#FFFFFF', C['sheet'][2], 1.8); d.t(64, 203, 'I2', 17, fill=MUTE); d.t(106, 203, 'fx', 17, 700, C['sheet'][0]); d.t(140, 203, '=RATING(G2)', 20, 700, C['sheet'][0], mono=True)
    d.sheet(48, 240, [142, 130, 130], [['姓名', '月平均', ''], ['林志明', '85', 'B']], letters='BGI', hl={(1, 1), (1, 2)}, hc='sheet', rh=52, size=20)
    d.badge(4, 66, 436, 'sheet'); d.t(94, 443, 'I2 顯示 B', 21, 700, C['sheet'][0]); d.t(94, 476, '儲存格裡放的仍是公式，', 18); d.t(94, 504, 'G2 改變時會自動重算', 18)
    d.t(700, 149, 'Apps Script 的 RATING', 21, 700, C['gas'][0])
    d.code(700, 174, 452, ['function RATING(avg) {', "  if (avg === '') return '';", "  if (avg >= 90) return 'A';", ("  if (avg >= 80) return 'B';", '#FFD98A'), "  if (avg >= 70) return 'C';", "  if (avg >= 60) return 'D';", "  return 'F';", '}'], '04-custom-functions.gs', 17, 31)
    d.arrow([(494, 232), (694, 232)], c='web'); d.badge(2, 530, 196, 'web'); d.t(556, 203, '交出 85', 20, 700, C['web'][0])
    d.arrow([(694, 372), (494, 372)], c='sheet'); d.badge(3, 530, 406, 'sheet'); d.t(556, 413, '傳回 B', 20, 700, C['sheet'][0])
    d.t(700, 504, '由上往下檢查，85 第一個符合的是 80 以上', 18)
    d.note(48, 576, '評等標準改變時，只要改程式的一個地方', 'gas')
    return d


@fig
def script_features():
    d = D('script-features', 1200, 730, 'Apps Script 可以做出的六種功能', '六個畫面。自訂選單：試算表上方多出訂單工具。自訂函式：儲存格輸入 =RATING(G2) 顯示 B。操作 Google 服務：一次建立兩封 Gmail 催款草稿。觸發器：每天早上 8 點自動寄出未付款名單。內部網頁：同事填寫領用登記。應用程式介面（API）：LINE 詢問名額，機器人從試算表取得答案。', 'Apps Script 可以做出六種功能', '先看成品長什麼樣子，之後的單元會一個一個做出來')
    P = [(48, 122, '1 自訂選單', 'web', 'play'), (432, 122, '2 自訂函式', 'sheet', 'sheet'), (816, 122, '3 操作 Google 服務', 'mail', 'mail'),
         (48, 402, '4 觸發器（Trigger）', 'mail', 'clock'), (432, 402, '5 內部網頁', 'web', 'browser'), (816, 402, '6 查詢網址（API）', 'line', 'chat')]
    F = ['按一下就整理好報表', '像 SUM 一樣，在儲存格使用', '一次寫好多封催款草稿', '時間到了，不用人按', '同事用網頁填寫登記', 'LINE 和網站來拿資料']
    for (x, y, h, c, ic), f in zip(P, F):
        d.panel(x, y, 336, 262, h, c, ic); d.t(x + 168, y + 242, f, 18, 600, a='middle')
    # 1 選單
    d.r(64, 176, 304, 40, 6, '#FFFFFF', LINE); d.t(78, 202, '擴充功能', 17, fill=MUTE); d.t(160, 202, '說明', 17, fill=MUTE)
    d.r(212, 180, 104, 32, 6, C['web'][0], None); d.t(264, 202, '訂單工具', 17, 700, '#FFFFFF', 'middle')
    d.r(150, 222, 218, 88, 8, '#FFFFFF', C['web'][2], 1.8); d.r(156, 228, 206, 36, 6, C['web'][1], None); d.t(168, 252, '整理訂單', 17, 700, C['web'][0]); d.t(168, 292, '建立催款草稿', 17)
    # 2 自訂函式
    d.r(448, 176, 304, 40, 6, '#FFFFFF', C['sheet'][2], 1.5); d.t(462, 202, 'fx', 17, 700, C['sheet'][0]); d.t(494, 202, '=RATING(G2)', 18, 700, C['sheet'][0], mono=True)
    d.sheet(448, 226, [106, 90, 70], [['姓名', '月平均', '評等'], ['林志明', '85', 'B']], letters='BGI', hl={(1, 2)}, hc='sheet', rh=34, size=17)
    # 3 Gmail 草稿
    for i, (who, amt) in enumerate((('綠洲文創', '27,200 元'), ('遠景顧問', '25,000 元'))):
        yy = 178 + i * 68; d.r(832, yy, 304, 58, 8, '#FFFFFF', C['mail'][2], 1.5); d.icon('mail', 858, yy + 29, 26, C['mail'][0], 2)
        d.t(884, yy + 25, '草稿　' + who, 17, 700); d.t(884, yy + 48, '未付款 ' + amt, 16, fill=MUTE)
    # 4 觸發器
    d.icon('clock', 104, 512, 60, C['mail'][0], 2); d.t(104, 568, '早上 8:00', 17, 700, C['mail'][0], 'middle'); d.arrow([(150, 512), (192, 512)], c='mail')
    d.r(200, 462, 168, 122, 8, '#FFFFFF', C['mail'][2], 1.5); d.t(214, 490, '今天的未付款', 17, 700, C['mail'][0]); d.t(214, 524, '綠洲文創', 17); d.t(214, 552, '遠景顧問', 17)
    # 5 內部網頁
    d.browser(448, 454, 304, 150, '用品領用登記'); d.t(464, 522, '用品', 17, fill=MUTE); d.r(508, 502, 228, 30, 6, '#FFFFFF', LINE); d.t(520, 523, '原子筆', 17)
    d.t(464, 558, '數量', 17, fill=MUTE); d.r(508, 538, 60, 30, 6, '#FFFFFF', LINE); d.t(520, 559, '3', 17); d.r(640, 562, 96, 32, 8, C['web'][0], None); d.t(688, 584, '送出', 17, 700, '#FFFFFF', 'middle')
    # 6 API
    d.r(832, 454, 304, 156, 12, '#DCE7F1', None); d.r(974, 466, 148, 42, 12, '#A9EBC2', None); d.t(988, 493, '還有名額嗎？', 18)
    d.r(846, 522, 196, 74, 12, '#FFFFFF', None); d.t(860, 550, '試算表入門', 18); d.t(860, 580, '還有 3 個名額', 18)
    d.note(48, 704, '程式都存在 Google 雲端，做好之後，同事不用安裝任何工具', 'gas')
    return d
