"""教材圖解的共用繪圖元件。只使用 Python 標準函式庫。

座標單位等於 viewBox 單位。每段文字會估算寬度，超出畫布、超出框線
或彼此重疊時記為問題，由 build.py 回報。
"""
from html import escape
from pathlib import Path
import unicodedata

OUT = Path(__file__).resolve().parents[2] / '課程教材/共用資源/diagrams'
SANS = "system-ui, -apple-system, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif"
MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', monospace"
INK, MUTE, LINE, SOFT = '#1B2B3A', '#506274', '#C5D0DB', '#F4F7FA'
# 顏色代表角色，每張圖都一致：（深色, 淺底, 框線）
C = {
    'web': ('#1D5FBF', '#E8F0FC', '#9DBDEB'),     # 網頁、瀏覽器、使用者操作
    'gas': ('#22406B', '#E9EEF6', '#9FB2CE'),     # Apps Script 與程式
    'sheet': ('#1B7A43', '#E6F4EB', '#93CBA8'),   # 試算表、資料、成功
    'ai': ('#6B3FB5', '#F1EBFB', '#C1A9E8'),      # Gemini 與 AI
    'cf': ('#B4560B', '#FDF0E3', '#EBB98A'),      # Cloudflare
    'line': ('#067A3C', '#E3F7EB', '#7FD3A2'),    # LINE
    'mail': ('#9A6700', '#FFF6DB', '#E6CB7A'),    # 信件、通知、提醒
    'bad': ('#B3261E', '#FCEBE9', '#E9A9A4'),     # 錯誤、風險
    'none': ('#506274', '#F4F7FA', '#C5D0DB'),
}
# 24×24 線條圖示
I = {
    'browser': '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 9h19M6 6.5h.01M9 6.5h.01"/>',
    'phone': '<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.8h3"/>',
    'sheet': '<rect x="3" y="3.5" width="18" height="17" rx="2"/><path d="M3 9h18M3 14.7h18M9 3.5v17"/>',
    'code': '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.6 4.5l-3.2 15"/>',
    'mail': '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 6.5l9 7 9-7"/>',
    'calendar': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2.8v4M16 2.8v4M8 14h2M14 14h2M8 17.5h2"/>',
    'doc': '<path d="M6 2.5h8l5 5v14H6z"/><path d="M14 2.5v5h5M9 12h7M9 15.5h7"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.6 2.2"/>',
    'lock': '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1M12 14.5v2.6"/>',
    'key': '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.8 12.2L20.5 2.5M16.5 6.5l3 3"/>',
    'user': '<circle cx="12" cy="7.8" r="4.3"/><path d="M3.8 21c.6-4.6 4-6.8 8.2-6.8s7.6 2.2 8.2 6.8"/>',
    'spark': '<path d="M11 3l2.1 6.9L20 12l-6.9 2.1L11 21l-2.1-6.9L2 12l6.9-2.1zM19.5 2.5v4M17.5 4.5h4"/>',
    'db': '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    'cloud': '<path d="M7 19a4.8 4.8 0 0 1-.6-9.6 6 6 0 0 1 11.5 1.3A4.2 4.2 0 0 1 17.5 19z"/>',
    'bell': '<path d="M5.5 17V11a6.5 6.5 0 0 1 13 0v6l1.5 1.5H4zM10 21h4"/>',
    'shield': '<path d="M12 2.5l8 3v6c0 5-3.3 8.5-8 10-4.7-1.5-8-5-8-10v-6z"/><path d="M8.3 12l2.6 2.6 4.8-5"/>',
    'folder': '<path d="M2.5 19.5v-14h7l2 2.5h10v11.5z"/>',
    'check': '<path d="M4.5 12.5l5 5 10-11"/>',
    'cross': '<path d="M6 6l12 12M18 6L6 18"/>',
    'trash': '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14M10 10.5v6M14 10.5v6"/>',
    'chat': '<path d="M3 4.5h18v12.5H11l-5 4v-4H3z"/><path d="M7.5 9h9M7.5 12.5h6"/>',
    'form': '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M8 8h.01M11 8h5.5M8 12h.01M11 12h5.5M8 16h.01M11 16h5.5"/>',
    'plug': '<path d="M8.5 2.5v5M15.5 2.5v5M5.5 7.5h13v3.5a6.5 6.5 0 0 1-13 0zM12 17.5v4"/>',
    'play': '<path d="M7 4l13 8-13 8z"/>',
}


def width(s, size, mono=False, bold=False):
    w = 0
    for ch in s:
        if unicodedata.east_asian_width(ch) in 'WFA' and ch not in '·…→←↑↓×':
            w += 1
        elif mono:
            w += .61
        elif ch in ' ilj.,:;|\'!()[]':
            w += .32
        elif ch.isupper() or ch in 'mwMW@%':
            w += .70
        else:
            w += .565
    return w * size * (1.03 if bold else 1)


class D:
    def __init__(self, name, w, h, title, desc, head=None, sub=None):
        self.name, self.w, self.h, self.title, self.desc = name, w, h, title, desc
        self.o, self.texts, self.issues, self.cols = [], [], [], set()
        if head:
            self.t(48, 58, head, 30, 700)
        if sub:
            self.t(48, 92, sub, 19, fill=MUTE)

    # ---- 基本元素 ----
    def raw(self, s): self.o.append('  ' + s)

    def t(self, x, y, s, size=20, w=400, fill=INK, a='start', mono=False, box=None):
        tw = width(s, size, mono, w >= 600)
        x0 = {'start': x, 'middle': x - tw / 2, 'end': x - tw}[a]
        r = (x0, y - size * .82, x0 + tw, y + size * .2)
        lo, hi = box or (12, self.w - 12)
        if r[0] < lo - 1 or r[2] > hi + 1:
            self.issues.append(f'超出範圍 {max(lo - r[0], r[2] - hi):.0f}：{s}')
        if r[3] > self.h - 8:
            self.issues.append(f'超出底部：{s}')
        for q, other in self.texts:
            if r[0] < q[2] - 2 and q[0] < r[2] - 2 and r[1] < q[3] - 2 and q[1] < r[3] - 2:
                self.issues.append(f'文字重疊：{s} / {other}')
        self.texts.append((r, s))
        f = f' font-family="{MONO}"' if mono else ''
        an = '' if a == 'start' else f' text-anchor="{a}"'
        wt = '' if w == 400 else f' font-weight="{w}"'
        self.raw(f'<text x="{x:g}" y="{y:g}" font-size="{size}"{wt} fill="{fill}"{an}{f} xml:space="preserve">{escape(s)}</text>')
        return x0 + tw

    def r(self, x, y, w, h, rx=12, fill='#FFFFFF', stroke=LINE, sw=1.5, dash=False):
        d = ' stroke-dasharray="7 6"' if dash else ''
        st = f' stroke="{stroke}" stroke-width="{sw}"{d}' if stroke else ''
        self.raw(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{rx}" fill="{fill}"{st}/>')

    def icon(self, n, cx, cy, size=30, color=INK, sw=1.8):
        k = size / 24
        self.raw(f'<g transform="translate({cx - size / 2:g} {cy - size / 2:g}) scale({k:.3f})" fill="none" stroke="{color}" stroke-width="{sw / k * 1.15:.2f}" stroke-linecap="round" stroke-linejoin="round">{I[n]}</g>')

    def tile(self, n, x, y, c, size=48):
        self.r(x, y, size, size, 12, C[c][0], None)
        self.icon(n, x + size / 2, y + size / 2, size * .58, '#FFFFFF', 2)

    def badge(self, n, cx, cy, c='gas', r=17):
        self.raw(f'<circle cx="{cx:g}" cy="{cy:g}" r="{r}" fill="{C[c][0]}"/>')
        self.t(cx, cy + 6.5, str(n), 18, 700, '#FFFFFF', 'middle')

    def pill(self, x, y, s, c='none', size=17, solid=False, a='start', mono=False):
        w = width(s, size, mono, True) + 26
        x0 = {'start': x, 'middle': x - w / 2, 'end': x - w}[a]
        h = size + 15
        self.r(x0, y, w, h, h / 2, C[c][0] if solid else C[c][1], None if solid else C[c][2])
        self.t(x0 + w / 2, y + h / 2 + size * .36, s, size, 600, '#FFFFFF' if solid else C[c][0], 'middle', mono)
        return x0 + w

    def arrow(self, pts, label=None, c='none', dash=False, both=False, at=None, lc=None, size=17, mono=False, r=12):
        """pts 為折線座標，轉角自動圓角。at 為標籤中心，預設放在最長線段中央。"""
        col = C[c][0]; self.cols.add(c)
        d = f'M{pts[0][0]:g} {pts[0][1]:g}'
        for i in range(1, len(pts) - 1):
            (ax, ay), (bx, by), (cx, cy) = pts[i - 1:i + 2]
            def step(px, py):
                L = max(abs(px - bx) + abs(py - by), 1); k = min(r, L / 2) / L
                return bx + (px - bx) * k, by + (py - by) * k
            p, q = step(ax, ay), step(cx, cy)
            d += f' L{p[0]:g} {p[1]:g} Q{bx:g} {by:g} {q[0]:g} {q[1]:g}'
        d += f' L{pts[-1][0]:g} {pts[-1][1]:g}'
        ds = ' stroke-dasharray="7 6"' if dash else ''
        st = f' marker-start="url(#m-{c})"' if both else ''
        self.raw(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.4" stroke-linecap="round"{ds}{st} marker-end="url(#m-{c})"/>')
        if label:
            if not at:
                a, b = max(zip(pts, pts[1:]), key=lambda s: abs(s[0][0] - s[1][0]) + abs(s[0][1] - s[1][1]))
                at = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (18 if a[1] == b[1] else 0))
            w = width(label, size, mono, True)
            self.r(at[0] - w / 2 - 7, at[1] - size * .72, w + 14, size * 1.44, 6, '#FFFFFF', None)
            self.t(at[0], at[1] + size * .36, label, size, 600, C[lc or c][0], 'middle', mono)

    # ---- 組合元件 ----
    def card(self, x, y, w, h, title, lines=(), c='none', icon=None, size=21, ls=18, fill=None):
        self.r(x, y, w, h, 14, fill or '#FFFFFF', C[c][2], 1.8)
        tx = x + 20
        if icon:
            self.tile(icon, x + 16, y + 16 if lines and h > 100 else y + h / 2 - 24, c); tx = x + 78
        n = len(lines); lh = ls * 1.5
        y0 = y + h / 2 - (n * lh) / 2 + size * .36
        self.t(tx, y0, title, size, 700, box=(x, x + w - 8))
        for i, s in enumerate(lines):
            self.t(tx, y0 + lh * (i + 1) + 1, s, ls, fill=MUTE, box=(x, x + w - 8))

    def panel(self, x, y, w, h, label, c='none', icon=None, size=20):
        """有標題列的分區。"""
        self.r(x, y, w, h, 16, C[c][1], C[c][2])
        tx = x + 20
        if icon:
            self.icon(icon, x + 34, y + 29, 26, C[c][0], 2); tx = x + 58
        self.t(tx, y + 36, label, size, 700, C[c][0], box=(x, x + w - 8))

    def sheet(self, x, y, cols, rows, name=None, hl=(), hc='mail', rh=36, size=18, letters=True, head=True, r0=1):
        """試算表。cols 為欄寬，rows 為文字，hl 為要標示的 (列, 欄)。
        letters 可傳入欄名字串，例如 'FGHI'，用來只畫出部分欄位。"""
        g = 38 if letters else 0
        W = g + sum(cols); top = y
        if name:
            self.r(x, y, width(name, 17, bold=True) + 58, 34, 8, C['sheet'][0], None)
            self.icon('sheet', x + 21, y + 17, 19, '#FFFFFF', 1.8)
            self.t(x + 38, y + 23, name, 17, 700, '#FFFFFF'); y += 38
        H = (28 if letters else 0) + rh * len(rows)
        self.r(x, y, W, H, 4, '#FFFFFF', '#9FB3A6')
        yy = y
        if letters:
            self.r(x, y, W, 28, 4, '#EEF2F0', None)
            cx = x + g
            for i, cw in enumerate(cols):
                self.t(cx + cw / 2, y + 20, letters[i] if isinstance(letters, str) else chr(65 + i), 15, fill=MUTE, a='middle'); cx += cw
            self.r(x, y + 28, g, H - 28, 0, '#EEF2F0', None); yy += 28
        cells = {}
        for ri, row in enumerate(rows):
            if head and ri == 0:
                self.r(x + g, yy, W - g, rh, 0, '#DCEFE3', None)
            if letters:
                self.t(x + g / 2, yy + rh / 2 + 5, str(ri + r0), 15, fill=MUTE, a='middle')
            cx = x + g
            for ci, cw in enumerate(cols):
                cells[ri, ci] = (cx, yy, cw, rh)
                if (ri, ci) in hl:
                    self.r(cx, yy, cw, rh, 0, C[hc][1], None)
                s = str(row[ci]) if ci < len(row) else ''
                if s:
                    b = (head and ri == 0) or (ri, ci) in hl
                    self.t(cx + cw / 2, yy + rh / 2 + size * .36, s, size, 700 if b else 400, C[hc][0] if (ri, ci) in hl else INK, 'middle', box=(cx, cx + cw))
                cx += cw
            yy += rh
        p = ''.join(f'M{x:g} {y + (28 if letters else 0) + rh * i:g}h{W:g}' for i in range(1 if not letters else 0, len(rows)))
        cx = x + g
        for i, cw in enumerate(cols):
            if i or letters: p += f'M{cx:g} {y:g}v{H:g}'
            cx += cw
        self.raw(f'<path d="{p}" stroke="#C6D3CB" stroke-width="1" fill="none"/>')
        cells['end'] = y + H; cells['right'] = x + W; cells['top'] = y
        return cells

    def outline(self, a, b, c='mail'):
        """框住兩個儲存格之間的範圍。"""
        self.r(a[0], a[1], b[0] + b[2] - a[0], b[1] + b[3] - a[1], 2, 'none', C[c][0], 3)

    def code(self, x, y, w, lines, name=None, size=17, lh=28, h=None):
        """程式碼面板。以 (文字, 顏色) 標示重點，# 開頭的行視為註解。"""
        top = 36 if name else 12
        H = h or top + lh * len(lines) + 14
        self.r(x, y, w, H, 12, '#1E2B3A', None)
        if name:
            self.raw(f'<path d="M{x} {y + 34}h{w}" stroke="#3A4A5C"/>')
            for i, col in enumerate(('#F2766B', '#F2C14E', '#5FC27E')):
                self.raw(f'<circle cx="{x + 20 + i * 18}" cy="{y + 17}" r="5" fill="{col}"/>')
            self.t(x + 82, y + 23, name, 15, 600, '#C9D6E4', mono=True, box=(x, x + w - 8))
        yy = y + top + lh * .78
        for ln in lines:
            s, col = ln if isinstance(ln, tuple) else (ln, '#E6EDF5')
            if s.lstrip().startswith('//'): col = '#93A9BF'
            if s: self.t(x + 20, yy, s, size, fill=col, mono=True, box=(x, x + w - 8))
            yy += lh
        return y + H

    def browser(self, x, y, w, h, url):
        self.r(x, y, w, h, 12, '#FFFFFF', C['web'][2], 1.8)
        self.raw(f'<path d="M{x + 1} {y + 42}h{w - 2}" stroke="{C["web"][2]}"/>')
        for i in range(3): self.raw(f'<circle cx="{x + 20 + i * 16}" cy="{y + 21}" r="4.5" fill="#B9C7D6"/>')
        self.r(x + 72, y + 8, w - 86, 26, 13, '#EEF3F9', None)
        self.t(x + 86, y + 27, url, 15, fill=MUTE, mono=True, box=(x, x + w - 14))

    def phone(self, x, y, w, h, name, msgs, size=17):
        """LINE 對話。msgs 為 (誰, [行]) ，誰為 me 或 bot。"""
        self.r(x, y, w, h, 26, '#1B2B3A', None)
        self.r(x + 8, y + 8, w - 16, h - 16, 19, '#DCE7F1', None)
        self.r(x + 8, y + 8, w - 16, 42, 19, '#FFFFFF', None)
        self.r(x + 8, y + 32, w - 16, 18, 0, '#FFFFFF', None)
        self.t(x + w / 2, y + 36, name, 17, 700, a='middle')
        yy = y + 64
        for who, ls in msgs:
            bw = max(width(s, size) for s in ls) + 28; bh = len(ls) * size * 1.45 + 16
            bx = x + w - 20 - bw if who == 'me' else x + 20
            if bx < x + 12 or bx + bw > x + w - 12: self.issues.append(f'對話框過寬：{ls}')
            self.r(bx, yy, bw, bh, 14, '#A9EBC2' if who == 'me' else '#FFFFFF', None)
            for i, s in enumerate(ls): self.t(bx + 14, yy + 8 + size * 1.08 + i * size * 1.45, s, size)
            yy += bh + 12
        if yy > y + h - 8: self.issues.append(f'對話超出手機：{name}')

    def mail(self, x, y, w, h, to, subject, lines, c='mail', size=18):
        self.r(x, y, w, h, 12, '#FFFFFF', C[c][2], 1.8)
        self.r(x, y, w, 46, 12, C[c][1], None); self.r(x, y + 30, w, 16, 0, C[c][1], None)
        self.icon('mail', x + 28, y + 23, 24, C[c][0], 2)
        self.t(x + 50, y + 30, subject, 18, 700, C[c][0], box=(x, x + w - 8))
        self.t(x + 18, y + 74, '收件人　' + to, 16, fill=MUTE, box=(x, x + w - 8))
        self.raw(f'<path d="M{x + 18} {y + 88}h{w - 36}" stroke="{LINE}"/>')
        for i, s in enumerate(lines): self.t(x + 18, y + 118 + i * 29, s, size, box=(x, x + w - 8))

    def note(self, x, y, s, c='none', icon='check', size=19):
        """結論或提醒，一張圖最多一行。"""
        self.icon(icon, x + 13, y - 7, 24, C[c][0], 2.4)
        self.t(x + 34, y, s, size, 600, C[c][0])

    def save(self):
        mk = ''.join(f'<marker id="m-{c}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 .8L9.5 5 0 9.2z" fill="{C[c][0]}"/></marker>' for c in sorted(self.cols))
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="background-color: #fff" font-family="{SANS}" role="img" aria-labelledby="title desc">
  <title id="title">{escape(self.title)}</title>
  <desc id="desc">{escape(self.desc)}</desc>
  <rect width="100%" height="100%" fill="#FFFFFF"/>
  <defs>{mk}</defs>
''' + '\n'.join(self.o) + '\n</svg>\n'
        (OUT / (self.name + '.svg')).write_text(svg, encoding='utf-8')
        return self.issues
