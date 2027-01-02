"""在專案根目錄執行 python3 scripts/check-course.py，無須安裝套件。"""
from pathlib import Path
import json
import re
import runpy
import sys
from urllib.parse import unquote
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
errors = []
links = 0
chapters = 0
examples = diagnostics = exercises = prompts = 0


def check(condition, path, message):
    if not condition:
        errors.append(f'{path.relative_to(root)}：{message}')


def anchors(text):
    ids = set(re.findall(r'<a id="([^"]+)"', text))
    for title in re.findall(r'^#+ (.+)$', text, re.M):
        ids.add(re.sub(r'[^\w -]', '', title.lower()).replace(' ', '-'))
    return ids


docs = {p: p.read_text(encoding='utf-8') for base in ('課程教材', 'skills')
        for p in (root / base).rglob('*.md')
        if not {'node_modules', '.wrangler', 'AGENTS.md'}.intersection(p.parts)}
docs[root / 'README.md'] = (root / 'README.md').read_text(encoding='utf-8')
for path, text in docs.items():
    code = False
    seen = set()
    for number, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith('```'):
            code = not code
            check('mermaid' not in line.lower(), path, '請改用獨立圖檔')
        if code:
            continue
        for target in re.findall(r'\]\(([^)]+)\)', line):
            if re.match(r'^\w+:', target):
                continue
            links += 1
            name, _, fragment = unquote(target).partition('#')
            dest = (path.parent / name).resolve() if name else path
            # 同一頁的每個目的地只留一個入口，避免讀者分心。圖片不算連結。
            if '![' not in line:
                key = (dest, '' if name else fragment)
                check(key not in seen, path, f'第 {number} 行重複連到 {target}')
                seen.add(key)
            check(dest.is_file(), path, f'第 {number} 行連結缺檔或指向資料夾 {target}')
            if fragment:
                check(fragment in anchors(docs.get(dest, '')), path,
                      f'第 {number} 行找不到錨點 {target}')
    check(not code, path, '程式碼區塊未關閉')
    # 有「要學的觀念」就要有解說提示詞，想學原理與只想完成的學生才都用得到。
    if '📘 **要學的觀念**' in text and 'AGENTS' not in path.name:
        check('🔍 **請 AI 解說程式**' in text, path, '有「📘 要學的觀念」，缺少「🔍 請 AI 解說程式」')
    # 要貼給 AI 的文字方框，上方都要說明目的。執行結果、網址與範例資料不算提示詞。
    if 'exercises' not in path.parts:
        above = 0
        for block in re.finditer(r'^([ >]*)```(\w*)\n(.*?)^[ >]*```[ ]*$', text, re.M | re.S):
            body = block[3]
            if block[2] in ('', 'text') and re.search(r'^[ >]*(?:請(?!於)|我|你好，|你是|/[\w-]+ *\n)', body, re.M) \
                    and not re.search(r'應看到|填好後', text[above:block.start()].rstrip().rsplit('\n', 1)[-1]):
                prompts += 1
                check('🎯 **目的**' in text[above:block.start()], path,
                      f'第 {text.count(chr(10), 0, block.start()) + 1} 行的提示詞上方缺少「🎯 **目的**」')
            above = block.end()
    check(text.count('<details>') == text.count('</details>'), path, '折疊區塊不成對')

for unit in sorted(p for p in (root / '課程教材').glob('*/*') if p.parent.name != '共用資源' and (p / 'README.md').is_file()):
    home = unit / 'README.md'
    check(not re.match(r'^[0-9]+[A-Z]?_', unit.name), home, '單元資料夾請直接使用主題名稱')
    check(f'](./{unit.name}/README.md)' in docs[unit.parent / 'README.md'], home, '部首頁缺少單元入口')
    # 以首頁導覽表決定閱讀順序，檔案系統的排序不代表篇章順序。
    chapter_files = {p for p in unit.glob('*.md') if p != home and p.name not in {'planning-template.md', 'presentation-guide.md'}}
    pages = [unit / name for name in re.findall(r'\]\(\./([^/]+\.md)\)', docs[home])
             if unit / name in chapter_files]
    check(set(pages) == chapter_files, home, '章節導覽與實際檔案不一致')
    full = '\n'.join(docs[p] for p in [home, *pages])
    setup_only = unit.name in {'連接GoogleWorkspaceMCP', '準備OpenCode', '讓OpenCode連接GoogleWorkspace', '用MCP連接Cloudflare', '認識Wrangler'}
    if not setup_only:
        for section in ('常見問題', '自我檢核', '課堂練習（三選一）' if not pages else '課堂練習'):
            check(section in full, home, f'缺少{section}')
    # 每題都能獨立取得提示詞和驗收條件，避免只在單元總覽提到提示詞。
    practice = [] if setup_only else ([p for p in pages if '課堂練習' in p.name] if pages else [home])
    if not setup_only:
        check(len(practice) == 1, home, '應有一份課堂練習')
    for page in practice:
        tasks = re.split(r'^#{2,3} 練習 [ABC]', docs[page], flags=re.M)[1:]
        check(len(tasks) == 3, page, '課堂練習應有三題')
        for letter, task in zip('ABC', tasks):
            exercises += 1
            check(all(word in task for word in ('情境', '要做出', '完成標準')),
                  page, f'練習 {letter} 缺少情境、成品或完成標準')
            check(re.search(r'<summary>[^<]*提示詞[^<]*</summary>\s*(?:🎯[^\n]+\s*)?```(?:text)?\n\S.+?\n```',
                            task, re.S), page, f'練習 {letter} 缺少可複製的提示詞')
    for index, page in enumerate(pages):
        chapters += 1
        text = docs[page]
        # 純觀念或只在網頁上操作的章節，沒有要貼給 AI 的提示詞。
        if page not in practice and page.name not in {'AppsScript可以幫你做什麼.md', '建立GoogleCloud專案.md'}:
            diagnostic = '自我檢核' in page.name
            label = '除錯提示詞' if diagnostic else '練習提示詞'
            prompt = re.search(r'\*\*' + label + r'\*\*([^\n]+)\s*```text\n(.+?)\n```\s*\*\*自己核對\*\*[^\n]+',
                               text, re.S)
            # 已有解說提示詞，或提示詞寫在 prompts/ 時，不用再放一段重複的練習提示詞。
            linked = 'prompts/' in text
            tested = re.search(r'🎯 \*\*目的\*\*[^\n]+\s*```text\n', text) and '核對結果' in text
            check((prompt and '工具' in prompt[1] and prompt[2].strip())
                  or not diagnostic and ('🔍 **請 AI 解說程式**' in text or linked or tested), page,
                  f'章節須有{label}、使用的工具與核對方式')
            if diagnostic:
                diagnostics += 1
            elif prompt:
                examples += 1
        check(not re.match(r'^[0-9]+[A-Z]?_', page.name), page, '章節檔名請直接使用主題')
        check(f'](./{page.name})' in docs[home], home, f'未列出 {page.name}')
        check(text.startswith('[課程總覽]') and '](./README.md)' in text.split('\n', 1)[0],
              page, '缺少麵包屑')
        if text.count('\n## ') > 1:
            check('**本章導覽**' in text, page, '缺少章內導覽')
        for offset, label in [(-1, '⬅️ 上一章'), (1, '下一章 ➔')]:
            if 0 <= index + offset < len(pages):
                check(f'[{label}](./{pages[index + offset].name})' in text,
                      page, f'{label}目的地錯誤')

alltext = '\n'.join(docs.values())
images = list((root / '課程教材/共用資源/diagrams').glob('*.svg'))
for path in images:
    check(path.name in alltext, path, '沒有任何教材使用這張圖')
    svg = ElementTree.parse(path).getroot()
    for key, expected in [('width', '100%'), ('height', '100%'),
                          ('preserveAspectRatio', 'xMidYMid meet')]:
        check(svg.get(key) == expected, path, f'{key} 屬性錯誤')
    for key in ('viewBox', 'font-family', 'style'):
        check(svg.get(key), path, f'缺少 {key}')
    for tag in ('title', 'desc'):
        check(svg.findtext('{*}' + tag), path, f'缺少 {tag}')
    first = next(child for child in svg if child.tag.split('}')[-1] not in ('title', 'desc', 'defs'))
    check(first.tag.endswith('}rect') and first.get('fill') not in (None, 'none', 'transparent'),
          path, '底層缺少背景矩形')

# 學生分次建立的 package.json 與 AGENTS.md，要和 clasp-starter 的完成版一致。
starter = root / '課程教材/共用資源/clasp-starter'
page = root / '課程教材/共用資源/clasp/安裝clasp.md'
check(json.loads(re.search(r'```json\n(.+?)\n *```', docs[page], re.S)[1])
      == json.loads((starter / 'package.json').read_text(encoding='utf-8')), page, 'package.json 和完成版不同')

# 章節請 AI 建立的 package.json，要和參考程式一致。
for page, name in (('LINE機器人/LINE官方帳號與MessagingAPI/用Wrangler部署LINE入口.md', 'code/worker'),
                   ('綜合專案/設備報修系統/做出報修網頁.md', 'code/web')):
    page = root / '課程教材' / page
    check(json.loads(re.search(r'```json\n(.+?)\n```', docs[page], re.S)[1])
          == json.loads((page.parent / name / 'package.json').read_text(encoding='utf-8')), page, 'package.json 和參考程式不同')
    settings = [json.loads(re.sub(r'^\s*//.*$', '', text, flags=re.M)) for text in (
        re.search(r'```jsonc\n(.+?)\n```', docs[page], re.S)[1],
        (page.parent / name / 'wrangler.jsonc').read_text(encoding='utf-8'))]
    check(settings[0] == settings[1], page, 'wrangler.jsonc 和參考程式不同')


# 每一章都要告訴讀者工作資料夾，建立專案的章節也要讓學生自己輸入指令。
for path, text in docs.items():
    unit = path.parent
    if (unit.parent.name in {'辦公自動化', 'API與網頁工具', '網站設計與部署', 'LINE機器人', '綜合專案'}
            and unit.name not in {'用MCP連接Cloudflare', '認識Wrangler'}
            and path.name not in {'README.md', 'planning-template.md', 'presentation-guide.md'}):
        check('\n**工作資料夾**　' in text, path, '缺少「**工作資料夾**」')
    if re.search(r'已經在 \S+ 建立 Node\.js 專案', text):
        folder = re.search(r'已經在 (\S+) 建立 Node\.js 專案', text)[1]
        check('npm init -y' in text and 'npm install -D -E ' in text, path, '建立專案的步驟缺少 npm init 或安裝指令')
        check(f'目前的工作資料夾：{folder}\n' in text, path, f'沒有把 AGENTS.md 的工作資料夾改成 {folder}')


# Apps Script 的程式都放在「專案資料夾/gs」。
for path, text in docs.items():
    for value in re.findall(r'"rootDir": "([^"]*)"', text):
        check(value == 'gs', path, '.clasp.json 的 rootDir 要寫 gs')
    for hit in re.findall(r'(?<![\w/-])(?:unit0[1-6]A?(?:-practice)?|event-system|(?:catalog|lunch|repair)/gas)/[\w*.-]+\.(?:gs|html)', text):
        check(False, path, f'程式要放在 gs 資料夾：{hit}')
    for hit in re.findall(r'(?:請(?:先看|看|用) |只修改 `|寫在 `?)(?:unit0[1-6]A?(?:-practice)?|event-system|(?:catalog|lunch|repair)/gas)(?= 裡| 的|` )', text):
        check(False, path, f'要寫明 gs 資料夾：{hit}')
    # 新增程式、取代完成檔時，要寫出 gs 資料夾。「Apps Script 入門」用複製貼上，不檢查。
    if '認識AppsScript' not in str(path):
        for line in text.splitlines():
            if '/gs' not in line and re.search(r'(?:新檔案|新增檔案|【新增|【修改) `?[\w-]+\.gs|取代同名檔案', line):
                check(False, path, f'要寫明 gs 資料夾：{line.strip()[:40]}')


# 單元首頁只做導覽。這時還沒有資料，不能放要貼上執行的提示詞。
for path, text in docs.items():
    if path.name == 'README.md' and '## 章節導覽' in text:
        check('```text' not in text, path, '單元首頁不要放提示詞，請移到用到的章節')


def rules(text):
    return {re.sub(r'\s', '', r) for r in re.findall(r'^ *- (.+(?:\n +[^-\s`#].*)*)', text, re.M)}


taught = set()
for path, text in docs.items():
    for block in re.findall(r'```(?:text|md)\n(.+?)```', text, re.S):
        if re.search(r'AGENTS\.md 的最後|# 給 AI 工具的規則', block):
            taught |= rules(block)
complete = rules((starter / 'AGENTS.md').read_text(encoding='utf-8'))
for rule in taught ^ complete:
    check(False, starter / 'AGENTS.md', f'規則和章節不一致：{rule}')

for path, message in runpy.run_path(str(root / 'scripts/build-downloads.py'))['problems']():
    check(False, path, message)

print(f'{len(docs)} 份文件、{chapters} 章、{links} 個本機連結、{len(images)} 張圖')
print(f'練習提示詞 {examples} 章、除錯提示詞 {diagnostics} 章、課堂練習 {exercises} 題、已檢查目的的提示詞 {prompts} 段')
if errors:
    sys.exit('\n'.join(errors))
