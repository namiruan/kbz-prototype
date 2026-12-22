# 순환 섹션 오브젝트 프레임(640×640 RGBA, 67장)을 웹용으로 묶는다
#   <이름>-sheet.webp — 10×7칸 판, 칸 360×360(재생 중)
#   <이름>.webp       — 마지막 프레임 640×640(다 돈 뒤 서는 또렷한 정지 그림)
# 그림자 받이 판의 가장자리가 옅은 선으로 남지 않게, 가장자리 8% 를 알파로 서서히 지운다
# 쓰는 법: python pack_cycle.py 프레임폴더   (anim_obj.py 로 OBJ=cyc_bars · cyc_env · cyc_doc 를 렌더한 폴더)
import sys, os
from PIL import Image, ImageChops
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../images/card-reader/cycle')
os.makedirs(OUT, exist_ok=True)
def edge_mask(n):
    m = Image.new('L', (n, n)); px = m.load(); e = n * .08
    for y in range(n):
        for x in range(n):
            d = min(x, y, n - 1 - x, n - 1 - y)
            px[x, y] = 255 if d >= e else int(255 * (d / e) ** 2)
    return m
MASK = None
for obj, name in (('cyc_bars', 'bars'), ('cyc_env', 'env'), ('cyc_doc', 'doc')):
    fr = sorted(f for f in os.listdir(SRC) if f.startswith(obj + '_') and f.endswith('.png'))[:67]
    if len(fr) < 67: print(name, '프레임 부족', len(fr)); continue
    C = 360; sh = Image.new('RGBA', (C * 10, C * 7), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        im = Image.open(os.path.join(SRC, f)).convert('RGBA')
        if MASK is None: MASK = edge_mask(im.width)
        im.putalpha(ImageChops.multiply(im.getchannel('A'), MASK))
        if i == len(fr) - 1: im.save(os.path.join(OUT, name + '.webp'), quality=88, method=6, alpha_quality=95)
        sh.paste(im.resize((C, C), Image.LANCZOS), ((i % 10) * C, (i // 10) * C))
    sh.save(os.path.join(OUT, name + '-sheet.webp'), quality=82, method=6, alpha_quality=90)
    print(name, len(fr), os.path.getsize(os.path.join(OUT, name + '-sheet.webp')) // 1024, 'KB')
