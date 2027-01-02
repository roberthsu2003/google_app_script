"""產生教材圖解。用法：python3 scripts/diagrams/build.py [圖名 …]"""
import sys

sys.dont_write_bytecode = True
import basics, concepts, services, projects, folders, chapters

want = set(sys.argv[1:])
bad = total = 0
for module in (basics, concepts, services, projects, folders, chapters):
    for make in module.ALL:
        d = make()
        if want and d.name not in want:
            continue
        total += 1
        for issue in d.save():
            bad += 1
            print(f'{d.name}：{issue}')
print(f'產生 {total} 張圖，{bad} 個版面問題')
sys.exit(bool(bad))
