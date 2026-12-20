"""在專案根目錄執行 python3 scripts/check-course.py，無須安裝套件。"""
from pathlib import Path
import re
import sys
from urllib.parse import unquote
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
errors = []
links = 0
chapters = 0


def check(condition, path, message):
    if not condition:
        errors.append(f'{path.relative_to(root)}：{message}')


def anchors(text):
    ids = set(re.findall(r'<a id="([^"]+)"', text))
    for title in re.findall(r'^#+ (.+)$', text, re.M):
        ids.add(re.sub(r'[^\w -]', '', title.lower()).replace(' ', '-'))
    return ids


docs = {p: p.read_text(encoding='utf-8') for base in ('units', 'resources')
        for p in (root / base).rglob('*.md')
        if not {'node_modules', '.wrangler', 'AGENTS.md'}.intersection(p.parts)}
docs[root / 'README.md'] = (root / 'README.md').read_text(encoding='utf-8')
for path, text in docs.items():
    code = False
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
            check(dest.is_file(), path, f'第 {number} 行連結缺檔或指向資料夾 {target}')
            if fragment:
                check(fragment in anchors(docs.get(dest, '')), path,
                      f'第 {number} 行找不到錨點 {target}')
    check(not code, path, '程式碼區塊未關閉')
    check(text.count('<details>') == text.count('</details>'), path, '折疊區塊不成對')

for unit in sorted((root / 'units').glob('[0-9][0-9]-*')):
    pages = sorted(unit.glob('[0-9][0-9]_*.md'))
    home = unit / 'README.md'
    full = '\n'.join(docs[p] for p in [home, *pages])
    for section in ('常見問題', '自我檢核', '課堂練習（三選一）' if not pages else '課堂練習'):
        check(section in full, home, f'缺少{section}')
    for index, page in enumerate(pages):
        chapters += 1
        text = docs[page]
        check(page.name.startswith(f'{index + 1:02}_'), page, '章節編號不連續')
        check(f'](./{page.name})' in docs[home], home, f'未列出 {page.name}')
        check(text.startswith('[課程總覽]') and '[🏠 回總覽](./README.md)' in text,
              page, '缺少麵包屑或回總覽')
        if text.count('\n## ') > 1:
            check('**本章導覽**' in text, page, '缺少章內導覽')
        for offset, label in [(-1, '⬅️ 上一章'), (1, '下一章 ➔')]:
            if 0 <= index + offset < len(pages):
                check(f'[{label}](./{pages[index + offset].name})' in text,
                      page, f'{label}目的地錯誤')

images = list((root / 'resources/diagrams').glob('*.svg'))
for path in images:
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

print(f'{len(docs)} 份文件、{chapters} 章、{links} 個本機連結、{len(images)} 張圖')
if errors:
    sys.exit('\n'.join(errors))
