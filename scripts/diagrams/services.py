"""單元 05、06、08、09 的圖解。"""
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
    for i, (a, ic, c, fn, m) in enumerate([('活動網站', 'browser', 'web', 'doGet／doPost', '03-api.gs'), ('LINE', 'chat', 'line', 'doPost', '單元 08 的做法'), ('編輯器', 'code', 'gas', 'testService', '部署前先測試')]):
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
def program_calls_ai():
    d = D('program-calls-ai', 1200, 620, '從 AI 幫你寫程式到程式使用 AI', '單元 01 到 05 由你向 AI 取得程式，單元 06 起由 Apps Script 把每筆回饋送給 Gemini，再將分類結果寫回試算表。', '人工智慧（AI）從寫程式的助手，變成程式的一部分', '單元 06 起，程式會自己把資料送給 Gemini')
    d.t(48, 142, '單元 01～05：你請 AI 寫程式', 21, 700, C['web'][0])
    d.r(48, 158, 1104, 142, 16, C['web'][1], None)
    d.card(68, 180, 230, 98, '你', ['描述需求'], 'web', 'user'); d.card(424, 180, 250, 98, 'AI', ['產生程式碼'], 'ai', 'spark'); d.card(800, 180, 332, 98, 'Apps Script', ['檢查後執行，不再需要 AI'], 'gas', 'code')
    d.arrow([(304, 229), (418, 229)], '提示詞', 'web'); d.arrow([(680, 229), (794, 229)], '程式碼', 'ai')
    d.t(48, 348, '單元 06 起：程式呼叫 AI', 21, 700, C['ai'][0])
    d.r(48, 364, 1104, 226, 16, C['ai'][1], None)
    s = d.sheet(68, 388, [230], [['意見回饋'], ['冷氣太冷了'], ['老師講得很清楚'], ['可以提供講義嗎？']], '回饋', letters=False, rh=36)
    d.card(376, 424, 200, 98, '程式', ['逐筆處理'], 'gas', 'code', 20); d.card(376 + 288, 424, 200, 98, 'Gemini', ['閱讀與判斷'], 'ai', 'spark', 20)
    d.arrow([(304, 473), (370, 473)], c='sheet'); d.arrow([(582, 452), (658, 452)], c='ai'); d.arrow([(658, 496), (582, 496)], c='ai')
    d.t(620, 436, '提示詞', 16, 600, C['ai'][0], 'middle'); d.t(620, 524, '結果', 16, 600, C['ai'][0], 'middle')
    d.sheet(910, 388, [96, 126], [['分類', '需要回覆'], ['抱怨', '否'], ['讚美', '否'], ['問題', '是']], '寫回結果', letters=False, rh=36)
    d.arrow([(476, 528), (476, 570), (884, 570), (884, 490), (904, 490)], c='sheet')
    return d


@fig
def gemini_request():
    d = D('gemini-request', 1200, 600, 'Gemini 共用模組的處理過程', 'askGemini 接收問題，buildRequest 組合系統指示、對話紀錄與問題，callGemini 附上金鑰送出並在暫時性錯誤時重試，extractText 取出回答文字。', '呼叫 askGemini 後，模組替你完成四件事', '你只要寫一行程式，其餘細節放在 01-gemini.gs')
    d.code(48, 122, 1104, [("askGemini('我想請假三天', { system: '你是人資專員，回答不超過 80 字' })", '#F7D774')], size=20, lh=34)
    X = [48, 332, 616, 900]
    for i, (n, fn, z, c) in enumerate([(1, 'askGemini', '接收問題', 'web'), (2, 'buildRequest', '組合內容', 'mail'), (3, 'callGemini', '送出請求', 'gas'), (4, 'extractText', '取出文字', 'sheet')]):
        x = X[i]; d.r(x, 212, 252, 270, 14, C[c][1], C[c][2], 1.8); d.badge(n, x + 32, 246, c); d.t(x + 60, 244, fn, 18, 700, C[c][0], mono=True); d.t(x + 60, 268, z, 17, fill=MUTE)
        if i < 3: d.arrow([(x + 255, 350), (x + 281, 350)], c='gas')
    for i, s in enumerate(['問題', '選項：system', '選項：history']): d.r(66, 292 + i * 56, 216, 44, 8, '#FFFFFF', C['web'][2]); d.t(82, 321 + i * 56, s, 18)
    for i, (s, m) in enumerate([('系統指示', '角色與規則'), ('對話紀錄', '前幾輪問答'), ('這次的問題', '')]): d.r(350, 292 + i * 56, 216, 44, 8, '#FFFFFF', C['mail'][2]); d.t(364, 321 + i * 56, s, 18, 600); d.t(556, 321 + i * 56, m, 15, fill=MUTE, a='end')
    d.icon('key', 648, 312, 26, C['gas'][0], 2); d.t(672, 319, '附上金鑰', 18, 600)
    d.icon('spark', 648, 356, 26, C['ai'][0], 2); d.t(672, 363, '傳送到 Gemini', 18, 600)
    d.r(634, 388, 216, 78, 8, '#FFFFFF', C['gas'][2]); d.t(648, 418, '忙碌或服務異常', 17, 600); d.t(648, 446, '等待再試，最多 3 次', 17, fill=MUTE)
    d.r(918, 292, 216, 60, 8, '#FFFFFF', C['bad'][2], dash=True); d.t(1026, 328, '略過思考摘要', 18, fill=MUTE, a='middle')
    d.r(918, 366, 216, 100, 8, '#FFFFFF', C['sheet'][0], 2.2); d.t(934, 398, '您好，請填寫請', 18); d.t(934, 426, '假單並通知主管…', 18); d.t(934, 454, '（回答範例）', 15, fill=MUTE)
    d.note(48, 540, '金鑰存在指令碼屬性，不寫在程式裡。金鑰錯誤時重試也沒有用，要先檢查設定', 'gas', 'lock')
    return d


@fig
def structured_output():
    d = D('structured-output', 1200, 580, '把一句話變成固定欄位', '學員回饋「冷氣太冷了」經 Gemini 依欄位規則分析，回傳摘要、分類、情緒分數與需要回覆，程式再寫入試算表。', '讓人工智慧（AI）按照表格欄位回答', '欄位規則（Schema）規定名稱、資料種類與可用選項')
    d.t(48, 142, '原始回饋', 19, 700, MUTE); d.r(48, 158, 260, 82, 14, C['web'][1], C['web'][2]); d.t(178, 207, '「冷氣太冷了」', 23, 700, C['web'][0], 'middle')
    d.t(48, 286, '欄位規則', 19, 700, MUTE)
    d.r(48, 302, 480, 206, 14, C['mail'][1], C['mail'][2])
    for i, (a, b, c) in enumerate([('摘要', '文字', '20 字以內'), ('分類', '選項', '讚美／建議／抱怨／問題'), ('情緒分數', '整數', '1～5'), ('需要回覆', '是或否', 'true／false')]):
        y = 338 + i * 48; d.t(68, y, a, 19, 700, C['mail'][0]); d.t(170, y, b, 18); d.t(262, y, c, 18, fill=MUTE)
        if i < 3: d.raw(f'<path d="M66 {y + 17}h444" stroke="{C["mail"][2]}"/>')
    d.card(600, 250, 190, 110, 'Gemini', ['依規則填寫'], 'ai', 'spark', 20, 17)
    d.arrow([(314, 199), (695, 199), (695, 244)], c='web'); d.arrow([(534, 405), (695, 405), (695, 366)], c='mail')
    d.t(872, 142, '固定格式的結果', 19, 700, MUTE)
    d.code(862, 158, 290, ['{', '  摘要: "教室冷氣過冷",', '  分類: "抱怨",', '  情緒分數: 2,', '  需要回覆: false', '}'], size=17, lh=30)
    d.arrow([(796, 285), (856, 285)], c='ai')
    d.arrow([(1007, 372), (1007, 410)], c='sheet')
    d.sheet(742, 420, [138, 76, 98, 98], [['摘要', '分類', '情緒分數', '需要回覆'], ['教室冷氣過冷', '抱怨', '2', '否']], letters=False, rh=44, size=18)
    d.note(48, 554, '格式固定不代表判斷一定正確，分類與分數仍要抽查', 'bad', 'bell')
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
def ai_chatbot_flow():
    d = D('ai-chatbot-flow', 1200, 700, '客服如何核對草稿再回覆', '使用者的問題由 Gemini 依知識庫擬稿，手機先收到固定通知。草稿存入對話紀錄，客服核對並填寫真人回覆後才傳給使用者。', '人工智慧（AI）先擬稿，客服確認後才回覆', '使用者不會直接收到尚未審核的內容')
    d.phone(48, 122, 290, 420, '訂便當小幫手', [('me', ['便當要去哪裡拿？']), ('bot', ['已收到你的問題，', '工作人員確認後', '會再回覆。']), ('bot', ['在 1 樓茶水間，', '請拿自己訂的品項。'])])
    d.t(48, 574, '第一則通知由程式傳送，', 17, fill=MUTE); d.t(48, 600, '最後一則由客服確認後送出', 17, 600, C['sheet'][0])
    d.card(430, 122, 330, 100, '1 判斷是不是指令', ['「菜單」等指令直接回覆'], 'gas', 'code', 20, 17)
    d.card(822, 122, 330, 100, '2 Gemini 擬稿', ['參考知識庫、菜單與最近對話'], 'ai', 'spark', 20, 16)
    d.arrow([(344, 172), (424, 172)], '提問', 'line'); d.arrow([(766, 172), (816, 172)], c='gas')
    d.t(624, 288, '3 存入「對話紀錄」', 20, 700, C['sheet'][0])
    d.r(430, 304, 722, 124, 12, '#FFFFFF', C['sheet'][2], 1.8)
    for x, h, v, v2, c in [(446, '問題', '便當要去', '哪裡拿？', INK), (590, 'AI回答', '在 1 樓', '茶水間', C['ai'][0]), (760, '真人回覆', '（空白）', '', C['bad'][0]), (900, '處理狀態', '待處理', '', C['bad'][0]), (1030, '需要真人', '否', '', INK)]:
        d.t(x, 334, h, 17, 700, MUTE); d.t(x, 372, v, 18, 600, c); 
        if v2: d.t(x, 400, v2, 18, 600, c)
    d.raw(f'<path d="M430 348h722" stroke="{C["sheet"][2]}"/>')
    d.arrow([(987, 228), (987, 298)], c='ai'); d.arrow([(595, 298), (595, 262), (382, 262), (382, 240), (344, 240)], '固定通知', 'gas', at=(490, 262))
    d.card(610, 478, 542, 108, '4 客服核對並填寫「真人回覆」', ['確認取餐規定、收件人與問題', '再從選單傳送選取列'], 'mail', 'user', 20, 17)
    d.arrow([(880, 434), (880, 472)], c='sheet'); d.arrow([(604, 532), (470, 532), (470, 460), (344, 460)], '5 送出', 'sheet', at=(470, 500))
    d.note(48, 664, '「需要真人」是 AI 的判斷。即使是「否」，客服仍要核對後才能送出', 'bad', 'bell')
    return d


@fig
def knowledge_prompt():
    d = D('knowledge-prompt', 1200, 620, '把知識庫放進提示詞', '每次提問時，程式將規則、常見問答、今日菜單與使用者問題組成提示詞，交給 Gemini 產生有依據的草稿。找不到答案時標記需要真人。', '先給資料，再請人工智慧（AI）回答', '每次提問都重新讀取試算表，更新內容後不必重新部署')
    d.sheet(48, 122, [170, 170], [['問題', '答案'], ['去哪裡拿便當？', '1 樓茶水間…'], ['怎麼付款？', '每月 5 日前…']], '知識庫', letters=False, rh=40, size=17)
    d.sheet(48, 316, [70, 164, 106], [['代號', '品名', '價格'], ['B', '排骨便當', '100'], ['D', '素食便當', '95']], '菜單', letters=False, rh=40, size=17)
    d.r(48, 490, 340, 62, 14, C['web'][1], C['web'][2]); d.t(68, 528, '不超過 100 元的有哪些？', 19, 700, C['web'][0])
    d.r(490, 122, 320, 430, 16, C['ai'][1], C['ai'][2], 1.8); d.t(512, 160, '組合後的提示詞', 21, 700, C['ai'][0])
    for y, h, a, ls, c in [(180, 96, '回答規則', ['只能依下列資料回答', '找不到就轉真人'], 'none'), (286, 74, '【常見問答】', ['便當要去哪裡拿…'], 'sheet'), (370, 74, '【今日菜單】', ['B｜排骨便當｜100 元'], 'sheet'), (454, 80, '使用者的問題', ['不超過 100 元的有哪些？'], 'web')]:
        d.r(508, y, 284, h, 10, '#FFFFFF', C[c][2]); d.t(524, y + 28, a, 17, 700, C[c][0])
        for i, s in enumerate(ls): d.t(524, y + 54 + i * 25, s, 17)
    d.arrow([(394, 220), (440, 220), (440, 323), (502, 323)], c='sheet'); d.arrow([(394, 407), (502, 407)], c='sheet'); d.arrow([(394, 521), (502, 521)], c='web')
    d.card(892, 122, 260, 90, 'Gemini', ['閱讀後擬稿'], 'ai', 'spark', 20, 17); d.arrow([(816, 167), (886, 167)], c='ai')
    d.r(892, 262, 260, 156, 14, C['sheet'][1], C['sheet'][2], 1.8); d.t(910, 296, '找得到依據', 19, 700, C['sheet'][0]); d.t(910, 330, '排骨便當（B）100 元', 17); d.t(910, 358, '素食便當（D）95 元', 17)
    d.r(892, 436, 260, 116, 14, C['bad'][1], C['bad'][2], 1.8); d.t(910, 470, '找不到依據', 19, 700, C['bad'][0]); d.t(910, 504, '例如「有附湯嗎？」', 17); d.t(910, 532, '標記需要真人', 17, 600)
    d.arrow([(1022, 218), (1022, 256)], c='sheet')
    d.note(48, 594, '這種做法稱為檢索增強生成（RAG）。資料正確，回答才有正確的依據', 'ai')
    return d


@fig
def chat_memory():
    d = D('chat-memory', 1200, 560, '有無對話紀錄的差別', '追問第二個多少錢時，沒有對話紀錄就不知道所指便當；附上最近對話後，Gemini 能判斷是第二種便當。', '「第二個多少錢？」要靠前一句才看得懂', 'Gemini 每次呼叫都是新的，程式要把最近對話一起送出')
    for x, c, h in ((48, 'bad', '只送出這一句'), (438, 'sheet', '附上最近對話')):
        d.r(x, 120, 366, 380, 16, C[c][1], C[c][2]); d.t(x + 22, 158, h, 21, 700, C[c][0])
    def bub(x, y, w, ls, me):
        d.r(x, y, w, 20 + 26 * len(ls), 14, '#A9EBC2' if me else '#FFFFFF', None if me else LINE)
        for i, s in enumerate(ls): d.t(x + 14, y + 28 + i * 26, s, 17)
    bub(200, 268, 192, ['第二個多少錢？'], True); bub(70, 336, 240, ['請問您指的是哪一種便當？'], False)
    bub(616, 178, 168, ['今天有哪些便當？'], True); bub(460, 234, 262, ['1. 雞腿便當（A）', '2. 排骨便當（B）'], False); bub(592, 318, 192, ['第二個多少錢？'], True); bub(460, 376, 262, ['排骨便當（B）是 100 元。'], False)
    d.t(828, 146, '程式如何記住', 21, 700)
    for i, (ic, a, b, c) in enumerate([('user', '依 userId 分開保存', '不會混到別人的對話', 'web'), ('chat', '只留最近 5 輪', '太舊的內容用不到', 'gas'), ('clock', '保存 30 分鐘', '之後視為新的對話', 'mail'), ('trash', '傳「重新開始」', '立即清除對話紀錄', 'bad')]):
        d.card(828, 166 + i * 85, 324, 76, a, [b], c, ic, 19, 17)
    d.note(48, 536, '實際對話要等客服送出「真人回覆」後才保存，避免引用未審核的草稿', 'gas', 'shield')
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
