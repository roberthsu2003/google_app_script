"""把各章需要的檔案打包成 downloads/ 裡的 zip。在專案根目錄執行 python3 scripts/build-downloads.py。

每個 zip 只放一章要用的檔案，連結放在該章開頭。新增章節檔案時，在下方的 ZIPS 加一筆。
"""
from pathlib import Path
import io
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'downloads'
URL = 'https://github.com/roberthsu2003/google_app_script/raw/main/downloads/'

U02 = '辦公自動化/02_Google試算表自動化'
U03 = '辦公自動化/03_Gmail日曆與雲端硬碟'
U04 = '辦公自動化/04_觸發器與Google表單'
U05 = 'API與AI/05_WebApp與API基礎'
U05A = 'API與AI/05A_用HtmlService做內部小工具'
U06 = 'API與AI/06_在AppsScript使用Gemini'
U07 = '網站設計與部署/07_建立型錄網站'
U07A = '網站設計與部署/07A_用Skill設計型錄網站'
U08 = 'LINE機器人/08_LINE官方帳號與MessagingAPI'
U09 = 'LINE機器人/09_LINE智慧客服機器人'
U10 = '綜合專案/10_設備報修系統'
U11 = '延伸學習/11_用MCP連接GoogleWorkspace'

# zip 檔名: (使用的單元, 頁面, 檔案)。檔案是單元資料夾內的路徑，../ 開頭表示從「課程教材」算起。
# 用「來源 > 名稱」改名。來源以 / 結尾時收整個資料夾，名稱是 . 表示直接放在最外層。
ZIPS = {
    'gas-course': ('共用資源', 'clasp/01_準備電腦與資料夾.md', 
                   'clasp-starter/.gitignore > gas-course/.gitignore', 'clasp-starter/scripts/ > gas-course/scripts'),
    'unit02-01': (U02, '01_準備範例資料.md', 'code/00-sample-data.gs', 'code/01-sheet-basics.gs',
                  'code/02-rows-to-objects.gs', 'code/04-custom-functions.gs', 'code/05-batch-vs-loop.gs'),
    'unit02-06': (U02, '06_業績自動整理與統計.md', 'code/03-sales-report.gs'),
    'unit02-09': (U02, '09_課堂練習.md', 'code/06-sales-ranking.gs', 'code/07-clean-contacts.gs', 'code/08-workdays.gs'),
    'unit02-exercise': (U02, 'exercises/README.md', 'exercises/answers-order-report.gs'),
    'unit03-01': (U03, '01_準備與安全測試原則.md', 'code/00-sample-data.gs', 'code/01-mail-basics.gs',
                  'code/02-template.gs', 'code/04-calendar.gs', 'code/05-drive.gs'),
    'unit03-04': (U03, '04_自動寄送個人化繳費通知信.md', 'code/03-send-notifications.gs'),
    'unit03-07': (U03, '07_文件範本產生PDF.md', 'code/03-send-notifications.gs', 'code/06-pdf-from-template.gs'),
    'unit03-08': (U03, '08_課堂練習.md', 'code/07-payment-reminders.gs', 'code/08-meetings.gs', 'code/09-quotes.gs'),
    'unit03-exercise': (U03, 'exercises/README.md', 'code/03-send-notifications.gs', 'exercises/answers-unit03.gs'),
    'unit04-03': (U04, '03_簡單觸發器與事件物件.md', 'code/00-config.gs', 'code/01-helpers.gs', 'code/02-setup-form.gs',
                  'code/03-simple-triggers.gs', 'code/04-form-auto-reply.gs', 'code/05-daily-summary.gs', 'code/06-setup-triggers.gs'),
    'unit04-08': (U04, '08_課堂練習.md', 'code/07-leave-request.gs', 'code/08-weekly-todo.gs', 'code/09-room-booking.gs'),
    'unit04-exercise': (U04, 'exercises/README.md', 'exercises/answers-unit04.gs'),
    'unit05-03': (U05, '03_準備資料與資料層.md', 'code/00-setup.gs', 'code/01-json-basics.gs', 'code/02-events-service.gs',
                  'code/03-api.gs', 'code/04-test-client.gs', 'code/05-fetch-open-data.gs'),
    'unit05-05': (U05, '05_部署為WebApp.md', 'code/api-tester.html'),
    'unit05-08': (U05, '08_課堂練習.md', 'code/practice/a-directory.gs', 'code/practice/b-inventory.gs', 'code/practice/c-punch.gs'),
    'unit05-exercise': (U05, 'exercises/README.md', 'code/03-api.gs', 'exercises/answers-unit05.gs'),
    'unit05A-02': (U05A, '02_做出第一個網頁.md', 'code/00-setup.gs', 'code/01-supply-service.gs', 'code/02-page.gs',
                   'code/steps/02-first-page.html > index.html'),
    'unit05A-03': (U05A, '03_顯示試算表的資料.md', 'code/steps/03-show-supplies.html > index.html'),
    'unit05A-04': (U05A, '04_送出表單並寫入試算表.md', 'code/index.html'),
    'unit05A-06': (U05A, '06_課堂練習.md', 'code/practice/a-room/ > a-room', 'code/practice/b-visitor/ > b-visitor',
                   'code/practice/c-todo/ > c-todo'),
    'unit05A-exercise': (U05A, 'exercises/README.md', 'exercises/answers-unit05A.gs'),
    'unit06-02': (U06, '02_取得API金鑰.md', 'code/00-setup.gs', 'code/01-gemini.gs', 'code/02-prompt-basics.gs',
                  'code/03-analyze-feedback.gs', 'code/04-custom-function.gs', 'code/05-reply-drafts.gs'),
    'unit06-09': (U06, '09_課堂練習.md', 'code/06-complaints.gs', 'code/07-meeting-summary.gs', 'code/08-inquiry-drafts.gs'),
    'unit06-exercise': (U06, 'exercises/README.md', 'exercises/answers-unit06.gs'),
    'unit07-01': (U07, '01_做出靜態型錄.md', 'code/steps/01-index.html > index.html'),
    'unit07-02': (U07, '02_用Wrangler部署網頁.md', 'code/web/package.json > web/package.json',
                  'code/web/package-lock.json > web/package-lock.json', 'code/web/.gitignore > web/.gitignore'),
    'unit07-03': (U07, '03_用clasp建立商品API.md', 'code/gas/00-setup.gs', 'code/gas/01-catalog-api.gs'),
    'unit07-04': (U07, '04_用Worker連接試算表.md', 'code/steps/04-worker.js > src/index.js',
                  'code/steps/04-index.html > public/index.html'),
    'unit07-05': (U07, '05_用D1儲存詢價單.md', 'code/web/migrations/ > migrations',
                  'code/steps/05-worker.js > src/index.js', 'code/web/public/index.html > public/index.html'),
    'unit07-06': (U07, '06_用密碼保護詢價單.md', 'code/web/src/index.js > src/index.js',
                  'code/web/public/admin.html > public/admin.html', 'code/web/test/ > test'),
    'unit07-09': (U07, '09_課堂練習.md', 'code/practice/dashboard.html', 'code/practice/mobile.html'),
    'catalog-web': (U07, '10_常見問題與自我檢核.md', 'code/web/ > web'),
    'unit07A-02': (U07A, '02_用DESIGN_md定義風格.md', 'examples/DESIGN.md'),
    'unit07A-03': (U07A, '03_安裝網頁設計Skill.md', '../../skills/catalog-web-design/ > catalog-web-design',
                   '../../skills/design_md/ > design_md'),
    'unit07A-04': (U07A, '04_套用設計並核對功能.md', 'examples/index.html'),
    'unit07A-06': (U07A, '06_延伸到詢價單頁與列印型錄.md', 'examples/admin.html'),
    'unit07A-07': (U07A, '07_課堂練習.md', 'examples/board.html', 'examples/company-notice/ > company-notice'),
    'unit08-02': (U08, '02_準備專案並模擬訂餐.md', 'code/00-line-setup.gs', 'code/01-line.gs', 'code/02-webhook.gs',
                  'code/03-web-app.gs', 'code/04-bot-commands.gs', 'code/05-flex.gs', 'code/06-users.gs',
                  'code/07-lunch-remind.gs', 'code/08-lunch-service.gs'),
    'unit08-04': (U08, '04_用Wrangler部署LINE入口.md', 'code/worker/ > worker'),
    'unit08-05': (U08, '05_課堂練習.md', 'code/practice/21-announcement.gs', 'code/practice/22-extension.gs', 'code/practice/23-morning.gs'),
    'unit08-exercise': (U08, 'exercises/README.md', 'exercises/answers-unit08.gs'),
    'unit09-02': (U09, '02_準備專案.md', f'../{U06}/code/01-gemini.gs', 'code/00-line-setup.gs', 'code/01-knowledge.gs', 'code/02-memory.gs',
                  'code/03-ai-chat.gs', 'code/04-bot-commands.gs', 'code/05-chat-log.gs'),
    'unit09-09': (U09, '09_課堂練習.md', 'code/practice/30-practice-common.gs', 'code/practice/31-policy.gs',
                  'code/practice/32-after-sales.gs', 'code/practice/33-onboarding.gs'),
    'unit09-exercise': (U09, 'exercises/README.md', 'exercises/answers-unit09.gs'),
    # 前六個是共用模組，和單元 06、08、09 使用同一份原始檔。
    'unit10-02': (U10, '02_建立試算表與報修規則.md', f'../{U06}/code/01-gemini.gs', f'../{U08}/code/01-line.gs',
                  f'../{U08}/code/02-webhook.gs', f'../{U08}/code/06-users.gs', f'../{U09}/code/02-memory.gs',
                  f'../{U09}/code/05-chat-log.gs', 'code/10-setup.gs', 'code/11-repair-service.gs', 'code/12-api.gs',
                  'code/13-notify.gs', 'code/14-ai-classify.gs', 'code/15-bot-commands.gs', 'code/16-knowledge.gs',
                  'code/17-ai-chat.gs'),
    'unit10-03': (U10, '03_做出報修網頁.md', 'code/web/package.json > web/package.json',
                  'code/web/package-lock.json > web/package-lock.json', 'code/web/.gitignore > web/.gitignore',
                  'code/web/wrangler.jsonc > web/wrangler.jsonc', 'code/web/src/ > web/src',
                  'code/web/migrations/ > web/migrations', 'code/web/test/ > web/test',
                  'code/web/public/index.html > web/public/index.html'),
    'unit10-04': (U10, '04_管理頁與每日統計.md', 'code/web/public/admin.html'),
    'unit10-09': (U10, '09_課堂練習.md', 'code/practice/40-practice-common.gs', 'code/practice/41-keeper.gs',
                  'code/practice/42-record.gs', 'code/practice/43-weekly.gs'),
    'repair-web': (U10, '10_常見問題與自我檢核.md', 'code/web/ > web'),
    'unit10-exercise': (U10, 'exercises/README.md', 'exercises/answers-unit10.gs'),
    'unit11-06': (U11, '06_MCP還是AppsScript.md', 'code/02-draft-reminders.gs'),
    'unit11-exercise': (U11, 'exercises/README.md', 'code/03-event-stats.gs'),
}


def contents(unit, items):
    """回傳 {zip 內的路徑: 內容}。資料夾只收 Git 管理的檔案，避免收進 node_modules 或個人金鑰。"""
    base = ROOT / '課程教材'
    files = {}
    for item in items:
        source, _, name = item.partition(' > ')
        path = (base / source[3:] if source.startswith('../') else base / unit / source).resolve()
        if not source.endswith('/'):
            files[name or path.name] = path.read_bytes()
            continue
        listed = subprocess.run(['git', 'ls-files', '-z'], cwd=path, check=True, capture_output=True)
        for child in filter(None, listed.stdout.decode().split('\0')):
            # README.md 是給網頁讀者看的，裡面的連結離開教材就會失效。
            if Path(child).name != 'README.md':
                files[child if name == '.' else f'{name}/{child}'] = (path / child).read_bytes()
    return dict(sorted(files.items()))


def packed(path):
    if not path.is_file():
        return {}
    with zipfile.ZipFile(path) as z:
        return {name: z.read(name) for name in z.namelist()}


def problems():
    """給 check-course.py 使用：zip 內容要是最新的，而且該章有下載連結。"""
    for name, (unit, page, *items) in ZIPS.items():
        path = FOLDER / f'{name}.zip'
        if packed(path) != contents(unit, items):
            yield path, '和教材的檔案不同，請執行 python3 scripts/build-downloads.py'
        page = ROOT / '課程教材' / unit / page
        text = page.read_text(encoding='utf-8')
        # gas-course 是設定步驟的一部分，連結放在步驟 3，其他章放在開頭。
        if f']({URL}{name}.zip)' not in (text if name == 'gas-course' else text[:1200]):
            yield page, f'缺少 {name}.zip 的下載連結'
    for path in FOLDER.glob('*'):
        if path.stem not in ZIPS:
            yield path, '不在 build-downloads.py 的清單中'


if __name__ == '__main__':
    FOLDER.mkdir(exist_ok=True)
    changed = 0
    for name, (unit, _, *items) in ZIPS.items():
        path, files = FOLDER / f'{name}.zip', contents(unit, items)
        if packed(path) == files:
            continue
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, 'w') as z:
            for child, data in files.items():
                # 固定時間，內容相同時產生的檔案也相同。
                info = zipfile.ZipInfo(child, (2026, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, data)
        path.write_bytes(buffer.getvalue())
        changed += 1
    print(f'{len(ZIPS)} 個 zip，更新 {changed} 個')
