"""活動 API、網頁工具與 LINE 的圖解。"""
from kit import D, C, INK, MUTE, LINE

ALL = []
def fig(f): ALL.append(f); return f


@fig
def api_and_webhook():
    d = D('api-and-webhook', 1200, 680, '瀏覽器查詢與 LINE 事件通知', '上半部由瀏覽器主動以讀取請求向 doGet 查詢並取得活動資料。下半部由 LINE 在收到訊息時，以提交請求通知程式，程式再呼叫回覆服務傳送訊息。', '誰先開口？查詢與通知的差別', '兩種做法都透過應用程式介面（API）交換資料')
    d.r(48, 118, 1104, 246, 16, C['web'][1], None); d.r(48, 384, 1104, 268, 16, C['line'][1], None)
    d.t(72, 154, '你想看活動時，瀏覽器發出請求', 21, 700, C['web'][0])
    d.browser(72, 174, 330, 166, '…/exec?action=list')
    d.r(90, 230, 140, 92, 10, '#FFFFFF', LINE); d.t(104, 258, 'AI 提示詞實戰', 16, 700, box=(90, 232)); d.t(104, 286, '線上', 16, fill=MUTE); d.t(104, 312, '剩 2 位', 16, 600, C['sheet'][0])
    d.r(242, 230, 144, 92, 10, '#FFFFFF', LINE); d.t(254, 258, 'LINE 機器人開發', 16, 700, box=(242, 388)); d.t(254, 286, '台中教室B', 16, fill=MUTE); d.t(254, 312, '已額滿', 16, 600, C['bad'][0])
    d.card(700, 200, 210, 110, 'doGet', ['讀取活動'], 'gas', 'code'); d.card(970, 200, 160, 110, '試算表', ['活動'], 'sheet', size=20)
    d.arrow([(408, 230), (694, 230)], '1 讀取請求（GET）', 'web', at=(551, 208)); d.arrow([(694, 284), (408, 284)], '2 回傳活動資料', 'gas', at=(551, 308))
    d.arrow([(916, 255), (964, 255)], c='sheet', both=True)
    d.t(72, 420, '有人傳訊息時，LINE 主動通知程式', 21, 700, C['line'][0])
    d.phone(72, 436, 250, 200, '活動小幫手', [('me', ['活動']), ('bot', ['還有名額的活動', 'E001、E002…'])], 16)
    d.card(426, 470, 170, 110, 'LINE 平台', ['收發訊息'], 'line', size=20); d.card(910, 470, 220, 110, 'doPost', ['讀取活動並回覆'], 'gas', 'code', ls=16)
    d.arrow([(328, 525), (420, 525)], c='line', both=True)
    d.arrow([(602, 498), (904, 498)], '1 事件通知（Webhook）', 'line', at=(753, 476)); d.arrow([(904, 554), (602, 554)], '2 呼叫回覆服務（Reply API）', 'gas', at=(753, 578))
    d.t(753, 626, '課程由 Cloudflare Worker 先驗證簽章，再轉給 doPost', 17, fill=MUTE, a='middle')
    return d


@fig
def data_layer():
    d = D('data-layer', 1200, 580, '入口與資料層的分工', '網頁、LINE 與編輯器從不同入口進來，都呼叫 02-events-service.gs 的資料層函式，再讀寫活動工作表。', '三個入口，共用同一套活動規則', '資料層負責驗證與讀寫，修改一次，三邊都會更新')
    for x, s in ((48, '使用者'), (300, '入口：接收請求'), (648, '資料層：處理活動'), (960, '資料')): d.t(x, 142, s, 19, 700, MUTE)
    for i, (a, ic, c, fn, m) in enumerate([('活動網站', 'browser', 'web', 'doGet／doPost', '03-api.gs'), ('LINE', 'chat', 'line', 'doPost', '訂便當 的做法'), ('編輯器', 'code', 'gas', 'testService', '部署前先測試')]):
        y = 162 + i * 112; d.card(48, y, 190, 90, a, (), c, ic, 20); d.r(300, y, 250, 90, 14, '#1E2B3A', None)
        d.t(320, y + 40, fn, 19, 700, '#FFFFFF', mono=True); d.t(320, y + 68, m, 17, fill='#B9C8D8')
        d.arrow([(244, y + 45), (294, y + 45)], c=c)
        d.arrow([(556, y + 45), (600, y + 45), (600, 319), (642, 319)] if i != 1 else [(556, y + 45), (642, y + 45)], c='gas')
    d.r(648, 162, 246, 314, 14, C['mail'][1], C['mail'][2], 2); d.t(668, 198, '02-events-service.gs', 18, 700, C['mail'][0], mono=True, box=(648, 894))
    for i, (f, z) in enumerate([('listEvents', '列出活動'), ('getEvent', '查詢一場'), ('addEvent', '驗證後新增'), ('updateEvent', '修改'), ('deleteEvent', '刪除')]):
        d.r(664, 216 + i * 50, 214, 42, 8, '#FFFFFF', C['mail'][2]); d.t(674, 243 + i * 50, f, 16, 600, mono=True); d.t(870, 243 + i * 50, z, 15, fill=MUTE, a='end')
    s = d.sheet(960, 218, [74, 118], [['編號', '剩餘名額'], ['E001', '18'], ['E002', '2'], ['E003', '0']], '活動', letters=False, rh=42)
    d.arrow([(900, 319), (954, 319)], c='sheet', both=True)
    d.note(48, 540, '例如把「名額必須是正整數」寫在 addEvent，任何入口新增活動時都會檢查', 'sheet')
    return d


@fig
def route_request():
    d = D('route-request', 1200, 620, '網址如何找到要執行的函式', '網址的 action 是 get，路由表就呼叫 getEvent。id 是 E003，函式找到該活動並用固定格式回傳。', '程式怎麼看懂這個網址？', '路由（Route）像總機，依照 action 把工作交給對應函式')
    d.r(48, 122, 1104, 70, 35, '#FFFFFF', C['web'][2], 2); d.icon('browser', 86, 157, 28, C['web'][0], 2)
    x = d.t(116, 164, '…/exec', 23, mono=True, fill=MUTE); x = d.t(x, 164, '?', 23, 700, mono=True)
    a0 = x; x = d.t(x, 164, 'action=get', 23, 700, C['web'][0], mono=True); a1 = x; x = d.t(x, 164, '&', 23, 700, mono=True)
    b0 = x; b1 = d.t(x, 164, 'id=E003', 23, 700, C['mail'][0], mono=True)
    d.t(760, 164, '？ 後面是參數，用 & 分開', 19, fill=MUTE)
    A, B = (a0 + a1) / 2, (b0 + b1) / 2
    d.panel(48, 262, 420, 252, '1 路由表 ROUTES.GET', 'gas', 'code')
    for i, (k, v) in enumerate([('hello', '測試連線'), ('list', 'listEvents()'), ('get', 'getEvent()')]):
        y = 318 + i * 60; on = k == 'get'; d.r(68, y, 380, 48, 9, '#FFFFFF', C['web'][0] if on else LINE, 2.6 if on else 1.2)
        d.t(88, y + 31, k, 19, 700 if on else 400, C['web'][0] if on else INK, mono=True); d.t(190, y + 31, '→', 19, fill=MUTE); d.t(230, y + 31, v, 19, 700 if on else 400, mono=v[-1] == ')')
    d.arrow([(A, 196), (A, 256)], '選擇功能', 'web', at=(A + 0, 226)); 
    d.panel(536, 262, 260, 252, '2 執行 getEvent', 'mail', 'sheet')
    d.sheet(556, 322, [80, 140], [['編號', '名稱'], ['E002', 'AI 提示詞…'], ['E003', 'LINE 機器…']], letters=False, rh=44, hl={(2, 0), (2, 1)})
    d.t(556, 490, '找出編號 E003', 18, 600, C['mail'][0])
    d.arrow([(B, 196), (B, 228), (666, 228), (666, 256)], '指定哪一筆', 'mail', at=(568, 228))
    d.arrow([(454, 462), (530, 462)], c='gas'); d.arrow([(802, 388), (856, 388)], c='gas')
    d.code(862, 262, 290, ['{', ('  "ok": true,', '#8FE0AE'), '  "data": {', '    "編號": "E003",', '    "剩餘名額": 0', '  }', '}'], '3 回應', h=252)
    d.note(48, 574, '找不到活動時會回傳 "ok": false 與錯誤原因，網頁先看 ok 再決定顯示什麼', 'bad', 'bell')
    return d


@fig
def deploy_version():
    d = D('deploy-version', 1200, 620, '儲存程式與更新部署的差別', '儲存或 clasp push 只更新編輯器中的程式，網址仍執行版本 1。編輯既有部署並選擇新版本後，同一個網址才執行版本 2。', '程式改好了，網址為什麼還是舊結果？', '網頁應用程式（Web App）執行的是「部署時的版本」')
    d.t(48, 142, '只儲存或 clasp push', 21, 700, C['bad'][0]); d.t(48, 384, '再更新部署版本', 21, 700, C['sheet'][0])
    for y, ok in ((160, False), (402, True)):
        c = 'sheet' if ok else 'bad'
        d.r(48, y, 1104, 158, 16, C[c][1], C[c][2])
        d.card(68, y + 26, 290, 106, '編輯器的程式', ['已經改好'], 'gas', 'code')
        d.card(476, y + 26, 290, 106, '部署的版本', ['版本 2' if ok else '仍是版本 1'], c, 'cloud')
        d.card(884, y + 26, 248, 106, '同一個網址', ['新結果' if ok else '舊結果'], c, 'browser')
        d.arrow([(772, y + 79), (878, y + 79)], '執行', c, at=(825, y + 54))
        if ok: d.arrow([(364, y + 79), (470, y + 79)], '新版本', 'sheet', at=(417, y + 54))
        else:
            d.raw(f'<path d="M364 {y + 79}H396M438 {y + 79}H470" stroke="{C["bad"][0]}" stroke-width="2.4" stroke-dasharray="7 6"/>'); d.icon('cross', 417, y + 79, 30, C['bad'][0], 3)
    x = 232
    for i, step in enumerate(['部署', '管理部署作業', '編輯', '版本：新版本', '部署']):
        if i: d.t(x + 8, 384, '→', 19, fill=MUTE); x += 34
        x = d.pill(x, 361, step, 'gas', 16)
    d.note(48, 596, '選「新增部署作業」會得到另一個網址，網站與 LINE 的設定就要跟著改', 'mail', 'bell')
    return d


@fig
def line_setup():
    d = D('line-setup', 1200, 640, '連接 LINE 測試帳號的六個步驟', '在 LINE Official Account Manager 建立帳號、啟用 Messaging API 並調整回應設定，再到 LINE Developers 取得權杖並設定接收網址，最後用手機測試。', '從建立帳號到收到第一則回覆', '前三步在管理後台，中間兩步在開發者後台，最後用手機測試')
    d.panel(48, 122, 344, 430, 'LINE Official Account Manager', 'line', size=19); d.panel(428, 122, 390, 430, 'LINE Developers', 'gas', 'code'); d.panel(854, 122, 298, 430, '手機測試', 'web', 'phone')
    S = [(68, 180, 304, 1, '建立官方帳號', ['使用課程測試帳號'], 'line'), (68, 302, 304, 2, '啟用 Messaging API', ['讓程式能收發訊息'], 'line'), (68, 424, 304, 3, '調整回應設定', ['關閉自動回應', '開啟 Webhook'], 'line'),
         (448, 180, 350, 4, '取得頻道存取權杖', ['Channel access token', '只存入指令碼屬性'], 'gas'), (448, 336, 350, 5, '設定事件通知（Webhook）', ['填入 Worker 的 /api/line', '按 Verify 並確認成功'], 'gas')]
    for x, y, w, n, a, ls, c in S:
        h = 110 if x == 68 else 134; d.r(x, y, w, h, 12, '#FFFFFF', C[c][2], 1.8); d.badge(n, x + 32, y + 34, c); d.t(x + 58, y + 41, a, 19, 700, box=(x, x + w - 6))
        for i, s in enumerate(ls): d.t(x + 58, y + 70 + i * 26, s, 17, fill=MUTE)
    for y in (290, 412): d.arrow([(220, y + 1), (220, y + 9)], c='line')
    d.arrow([(378, 478), (410, 478), (410, 246), (442, 246)], c='line'); d.arrow([(623, 316), (623, 331)], c='gas'); d.arrow([(804, 402), (868, 402)], c='gas')
    d.badge(6, 1120, 151, 'web')
    d.phone(876, 180, 254, 356, '訂便當小幫手', [('me', ['訂 A 2']), ('bot', ['已訂：雞腿便當 × 2', '共 220 元']), ('me', ['我的ID']), ('bot', ['U1234…'])])
    d.note(48, 604, '權杖等同密碼，不要貼進對話、程式碼或截圖', 'bad', 'lock')
    return d


@fig
def lunch_flow():
    d = D('lunch-flow', 1200, 620, '一則訂便當訊息的路線', '同事在 LINE 傳送訂 A 2，LINE 平台以事件通知送到 Cloudflare Worker，驗證來源後轉給 Apps Script，寫入試算表的訂單，再透過回覆服務傳回手機。', '傳一句「訂 A 2」，訂單就進了試算表', '去程先確認訊息來自 LINE，回程由 Apps Script 直接請 LINE 回覆')
    d.phone(48, 126, 270, 330, '訂便當小幫手', [('me', ['訂 A 2']), ('bot', ['已訂：雞腿便當 × 2', '共 220 元']), ('me', ['我的訂單'])])
    d.card(376, 150, 204, 112, 'LINE 平台', ['收發訊息'], 'line', 'chat', 20, 17)
    d.card(668, 150, 200, 112, 'Worker', ['驗證來源'], 'cf', 'shield', 20, 17)
    d.card(952, 150, 200, 112, 'doPost', ['Apps Script'], 'gas', 'code', 20, 17)
    d.arrow([(324, 206), (370, 206)], c='line', both=True)
    d.arrow([(586, 206), (662, 206)], c='line'); d.badge(1, 621, 180, 'line')
    d.arrow([(874, 206), (946, 206)], c='cf'); d.badge(2, 910, 180, 'cf')
    d.sheet(700, 360, [84, 128, 128, 112], [['編號', '姓名', '品名', '數量'], ['L001', '測試使用者', '雞腿便當', '2']], '訂單', letters=False, rh=42)
    d.arrow([(1096, 268), (1096, 350)], c='sheet'); d.badge(3, 1126, 308, 'sheet')
    d.arrow([(1010, 268), (1010, 306), (480, 306), (480, 268)], '呼叫回覆服務（Reply API）', 'gas', at=(730, 306)); d.badge(4, 560, 306, 'gas')
    for i, (c, a) in enumerate([('line', '事件通知（Webhook）'), ('cf', '簽章正確才轉送'), ('sheet', '寫入訂單'), ('gas', '回覆同事')]):
        x = 60 + i * 284; d.badge(i + 1, x, 530, c); d.t(x + 28, 537, a, 18, 600)
    d.note(48, 594, '別人傳來的假訊息沒有正確的簽章，會停在 Worker', 'bad', 'shield')
    return d


@fig
def reply_vs_push():
    d = D('reply-vs-push', 1200, 660, 'LINE 回覆與推播的差別', '回覆由使用者先傳訊息，使用約一分鐘有效且只能用一次的 replyToken，不計入每月額度。推播由程式主動傳送，需要 userId，會計入每月額度。', '回覆（Reply）與推播（Push）', '先看是誰開始這段對話，再決定使用哪一種')
    for x, c, h, sub in ((48, 'sheet', '回覆：使用者先傳訊息', '不計入每月額度'), (620, 'mail', '推播：程式主動傳送', '計入每月額度')):
        d.r(x, 120, 532, 440, 16, C[c][1], C[c][2]); d.t(x + 24, 160, h, 22, 700, C[c][0]); d.pill(x + 508, 138, sub, c, 16, True, 'end')
    d.phone(72, 188, 240, 346, '訂便當小幫手', [('me', ['訂 A 2']), ('bot', ['已訂：雞腿便當 × 2', '共 220 元'])])
    d.phone(644, 188, 240, 346, '訂便當小幫手', [('bot', ['你今天還沒訂便當，', '10:30 截止。'])])
    for x, c, rows in ((334, 'sheet', [('需要', 'replyToken', True), ('期限', '約 1 分鐘內', False), ('次數', '只能用一次', False), ('函式', 'lineReply()', True)]), (906, 'mail', [('需要', 'userId', True), ('期限', '沒有回覆期限', False), ('額度', '依帳號方案', False), ('函式', 'linePush()', True)])):
        for i, (a, b, m) in enumerate(rows):
            y = 188 + i * 88; d.r(x, y, 224, 76, 10, '#FFFFFF', C[c][2]); d.t(x + 16, y + 29, a, 16, fill=MUTE); d.t(x + 16, y + 58, b, 19, 700, mono=m)
    d.note(48, 606, '能回覆就用回覆。訂餐提醒這類沒有人先傳訊息的情況，才使用推播', 'sheet')
    d.note(48, 640, '每次最多傳送 5 則訊息', 'none')
    return d


@fig
def line_signature():
    d = D('line-signature', 1200, 580, 'LINE 事件的驗證過程', 'LINE 用頻道金鑰產生簽章並送到 Cloudflare Worker。Worker 重新計算並比對，不符就回傳 401；相符才附上轉送憑證交給 Apps Script 再次核對。', '確認訊息真的來自 LINE，才交給程式處理', '簽章像封條，內容被改過或金鑰不同時就對不上')
    d.card(48, 176, 262, 130, 'LINE 平台', ['事件內容', '＋簽章（Signature）'], 'line', 'chat', 20, 16)
    d.r(382, 130, 420, 222, 16, C['cf'][1], C['cf'][2], 1.8); d.icon('shield', 416, 166, 32, C['cf'][0], 2); d.t(444, 173, 'Cloudflare Worker', 21, 700, C['cf'][0])
    d.r(402, 200, 176, 74, 10, '#FFFFFF', C['cf'][2]); d.t(490, 231, '收到的簽章', 17, 600, a='middle'); d.t(490, 258, 'k8Qf…=', 18, 700, C['line'][0], 'middle', True)
    d.r(606, 200, 176, 74, 10, '#FFFFFF', C['cf'][2]); d.t(694, 231, '自己算的簽章', 17, 600, a='middle'); d.t(694, 258, 'k8Qf…=', 18, 700, C['line'][0], 'middle', True)
    d.t(592, 244, '=', 26, 700, C['cf'][0], 'middle'); d.t(592, 316, '用 LINE_CHANNEL_SECRET 計算並比對', 17, 600, C['cf'][0], 'middle')
    d.card(920, 176, 232, 130, 'Apps Script', ['核對轉送憑證', '再處理事件'], 'gas', 'code', 20, 17)
    d.arrow([(316, 241), (376, 241)], c='line'); d.arrow([(808, 241), (914, 241)], c='sheet'); d.t(861, 220, '相符', 17, 700, C['sheet'][0], 'middle')
    d.arrow([(592, 358), (592, 414)], '不符', 'bad', at=(592, 384))
    d.card(452, 420, 280, 84, '拒絕：401', ['不會進入 Apps Script'], 'bad', 'cross', 20, 17)
    d.card(48, 420, 330, 84, '偽造的請求', ['沒有正確的頻道金鑰'], 'bad', 'user', 20, 17); d.arrow([(213, 414), (213, 340), (340, 340), (340, 290), (376, 290)], c='bad', dash=True)
    d.t(806, 446, 'Apps Script 讀不到簽章標頭，', 18, fill=MUTE); d.t(806, 474, '所以由 Worker 先檢查。', 18, fill=MUTE)
    d.note(48, 552, '正式使用時，保持 Apps Script 的教學直連關閉', 'gas', 'lock')
    return d


@fig
def html_vs_content():
    d = D('html-vs-content', 1200, 640, 'HtmlService 與 ContentService 的差別', '兩種網址都執行 doGet。上半部用 HtmlService 回傳網頁，同事打開就能操作。下半部用 ContentService 回傳資料，由活動網站或 LINE 讀取後再顯示給客人。', '網址要給人看，還是給程式讀？', '兩種做法都要部署，差別在 doGet 回傳什麼')
    d.r(48, 118, 1104, 236, 16, C['web'][1], None); d.r(48, 374, 1104, 236, 16, C['gas'][1], None)
    d.t(72, 154, 'HtmlService 回傳網頁，人直接操作', 21, 700, C['web'][0]); d.t(72, 410, 'ContentService 回傳資料，由其他程式讀取', 21, 700, C['gas'][0])
    d.card(72, 196, 250, 110, 'doGet', ['送出 index 網頁'], 'gas', 'code'); d.card(72, 452, 250, 110, 'doGet', ['送出活動資料'], 'gas', 'code')
    d.browser(520, 176, 330, 160, '…/exec')
    d.t(540, 248, '辦公用品領用登記', 18, 700); d.t(540, 280, '原子筆', 17); d.t(660, 280, '20 支', 17)
    d.r(540, 294, 76, 30, 7, C['web'][0], None); d.t(578, 315, '送出', 16, 700, '#FFFFFF', 'middle')
    d.card(960, 206, 170, 90, '同事', ['看畫面填寫'], 'web', None, 20, 17)
    d.arrow([(328, 251), (514, 251)], '網頁', 'web'); d.arrow([(954, 251), (856, 251)], c='web')
    d.code(520, 432, 330, ['{ "ok": true,', '  "data": [', '    { "編號": "E001" }', '  ] }'], '…/exec?action=list', size=16, lh=26)
    d.card(960, 432, 170, 66, '活動網站', (), 'web', None, 20); d.card(960, 518, 170, 66, 'LINE', (), 'line', None, 20)
    d.arrow([(328, 507), (514, 507)], '資料', 'gas'); d.arrow([(856, 465), (954, 465)], c='gas'); d.arrow([(856, 551), (954, 551)], c='gas')
    return d


@fig
def script_run():
    d = D('script-run', 1200, 560, '網頁如何請 Apps Script 寫入試算表', '同事在網頁送出領用資料，google.script.run 請 takeSupply 檢查並寫入試算表。成功時執行成功函式，失敗時執行失敗函式，在網頁顯示結果。', '按下送出後，發生了什麼事？', 'google.script.run 讓網頁可以呼叫 Apps Script 的函式')
    d.browser(48, 126, 330, 330, '辦公用品領用登記')
    for i, (a, b) in enumerate([('用品', '原子筆'), ('數量', '3'), ('領用人', '測試甲')]):
        y = 188 + i * 50; d.t(68, y + 25, a, 17, fill=MUTE); d.r(140, y, 216, 38, 7, '#FFFFFF', LINE); d.t(154, y + 25, b, 17)
    d.r(140, 342, 92, 38, 8, C['web'][0], None); d.t(186, 367, '送出', 17, 700, '#FFFFFF', 'middle')
    d.t(68, 424, '已登記，剩 17 支', 18, 700, C['sheet'][0])
    d.panel(610, 126, 240, 330, 'takeSupply', 'gas', 'code')
    for i, s in enumerate(['檢查欄位', '排隊取得鎖', '確認庫存足夠', '扣庫存、寫紀錄']): d.r(628, 184 + i * 62, 204, 48, 9, '#FFFFFF', C['gas'][2]); d.t(644, 215 + i * 62, f'{i + 1} {s}', 18, box=(628, 832))
    d.sheet(940, 150, [106, 90], [['名稱', '庫存'], ['原子筆', '17']], '用品', hl={(1, 1)}, hc='sheet', letters=False)
    d.sheet(940, 312, [106, 90], [['領用人', '數量'], ['測試甲', '3']], '領用紀錄', hl={(1, 0), (1, 1)}, hc='sheet', letters=False)
    d.arrow([(384, 230), (604, 230)], 'google.script.run', 'web', at=(494, 206), size=16, mono=True)
    d.arrow([(604, 400), (384, 400)], '成功或失敗的訊息', 'gas', at=(494, 376), size=16)
    d.arrow([(856, 224), (934, 224)], c='sheet', both=True); d.arrow([(856, 388), (934, 388)], c='sheet')
    d.note(48, 516, '網頁只負責填寫和顯示，檢查與寫入都在 Apps Script 完成', 'sheet')
    return d


@fig
def post_checks():
    d = D('post-checks', 1200, 540, '修改活動要通過的三道檢查', '收到修改活動的請求後，依序檢查功能名稱、金鑰與資料內容。全部通過才寫入試算表，任何一道沒通過就回傳錯誤，試算表不會改變。', '修改資料要依序通過三道檢查', '應用程式介面（API）收到提交請求（POST）後，全部通過才寫入試算表')
    for i, (ic, h, a, c, m) in enumerate([
        ('code', '1 功能名稱', '有沒有這個 action', 'web', '不支援的 action'),
        ('lock', '2 金鑰', '有沒有權限修改', 'gas', 'API 金鑰錯誤'),
        ('check', '3 資料內容', '日期、名額對不對', 'gas', '「日期」為必填'),
        ('sheet', '寫入試算表', '回傳 ok: true', 'sheet', None)]):
        x = 48 + i * 284
        d.card(x, 140, 252, 116, h, [a], c, ic, 20, 17)
        if i < 3:
            d.arrow([(x + 256, 198), (x + 280, 198)], c='sheet')
            d.arrow([(x + 126, 262), (x + 126, 334)], c='bad')
            d.r(x, 342, 252, 76, 12, C['bad'][1], C['bad'][2]); d.t(x + 126, 387, m, 19, 700, C['bad'][0], 'middle')
    d.note(48, 482, '任何一道沒通過就回傳 ok: false，試算表不會改變', 'bad', 'bell')
    return d
