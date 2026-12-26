"""把學生會複製使用的檔案打包成 zip。在專案根目錄執行 python3 scripts/build-student-zip.py。

只收程式檔、範本與 Skill。教材文章與圖片在 GitHub 上閱讀，不放進 zip。
zip 內保留原本的資料夾路徑，教材寫的「從 課程教材/… 複製」才找得到檔案。
"""
from pathlib import Path
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '課程教材/共用資源/downloads/gas-course-files.zip'
TOP = 'gas-course-教材'
CODE = {'.gs', '.html'}
# 這些資料夾要整個複製，除了說明用的 README.md 以外都收。
WHOLE = ('課程教材/共用資源/clasp-starter/', '課程教材/共用資源/event-web/',
         '課程教材/網站設計與部署/07A_用Skill設計活動網站/examples/', 'skills/')


def student_files():
    """只看 Git 管理的檔案，避免收進 node_modules 或個人的金鑰設定。"""
    names = subprocess.run(['git', 'ls-files', '-z', '課程教材', 'skills'], cwd=ROOT,
                           check=True, capture_output=True).stdout.decode().split('\0')
    return {f'{TOP}/{name}': (ROOT / name).read_bytes() for name in sorted(filter(None, names))
            if (ROOT / name).is_file() and (Path(name).suffix in CODE
                or name.startswith(WHOLE) and Path(name).name != 'README.md')}


def packed_files():
    if not OUTPUT.is_file():
        return {}
    with zipfile.ZipFile(OUTPUT) as z:
        return {name: z.read(name) for name in z.namelist()}


if __name__ == '__main__':
    files = student_files()
    if packed_files() == files:
        print(f'內容沒有變動，{len(files)} 個檔案')
    else:
        OUTPUT.parent.mkdir(exist_ok=True)
        with zipfile.ZipFile(OUTPUT, 'w', zipfile.ZIP_DEFLATED) as z:
            for name, data in files.items():
                # 固定時間，內容相同時產生的檔案也相同。
                info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, data)
        print(f'已打包 {len(files)} 個檔案，{OUTPUT.stat().st_size // 1024} KB')
