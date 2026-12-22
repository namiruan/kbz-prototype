# 순환 섹션 오브젝트 프레임을 웹용으로 묶는다
#   <이름>-sheet.webp — 480px 로 렌더한 67장을 칸 400×400 으로 줄여 10×7칸 판 한 장(재생 중)
#   <이름>.webp       — 마지막 프레임만 1280px · 샘플 64 로 따로 렌더한 것(프레임폴더/hi/, 다 돈 뒤 서는 또렷한 정지 그림)
#   폰 레티나에서 무대가 620px 이라, 정지 그림이 작으면 늘어나 흐려진다
# 그림자: 렌더된 검은 그림자(그림자 받이)는 바닥 자리를 알려 주는 맞닿음 그림자로만 조금 남기고,
#   그 자리에 물체 폭만큼 넓게 번지는 푸른 웅덩이를 더한다 — 파란 바탕 위에서 회색으로 탁해지지 않게 바탕 계열 파랑으로 칠한다
# 그림자 받이 판의 가장자리가 옅은 선으로 남지 않게, 가장자리 8% 를 알파로 서서히 지운다
# 쓰는 법: python pack_cycle.py 프레임폴더   (anim_obj.py 로 OBJ=cyc_bars · cyc_env · cyc_doc 를 렌더한 폴더. numpy · scipy 필요)
import sys, os
import numpy as np
from PIL import Image, ImageChops
from scipy.ndimage import gaussian_filter

def restyle(im, tint=(38, 96, 182), pool_a=.42, contact=.32):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3]; H, W = al.shape; n = W / 640
    dark = 1 - np.clip((rgb.max(-1) - .1) / .2, 0, 1)                 # 물체는 밝다 — 어두운 픽셀이 그림자
    S = al * dark; O = al * (1 - dark)
    sh = gaussian_filter(S, 3 * n) * contact * 1.6                    # 맞닿음 그림자 — 조금 부드럽게
    ys, xs = np.nonzero(O > .5)
    if len(xs) and S.sum() > 1:
        yy, xx = np.mgrid[0:H, 0:W]
        cy = (S * yy).sum() / S.sum(); cx = (S * xx).sum() / S.sum()   # 바닥 그림자의 무게중심 = 웅덩이 자리
        w = (xs.max() - xs.min()) * .62; h = w * .24
        pool = np.exp(-(((xx - cx - w * .08) / w) ** 2 + ((yy - cy) / h) ** 2) * 2.2)
        sh = np.maximum(sh, gaussian_filter(pool, 10 * n) * pool_a)
    sh = np.clip(sh, 0, .42)
    t = np.array(tint, np.float32) / 255
    oa = O + sh * (1 - O)
    orgb = (rgb * O[..., None] + t * (sh * (1 - O))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    return Image.fromarray((np.dstack([orgb, oa]) * 255).clip(0, 255).astype(np.uint8), 'RGBA')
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
MASKS = {}
def masked(im):
    if im.width not in MASKS: MASKS[im.width] = edge_mask(im.width)
    im.putalpha(ImageChops.multiply(im.getchannel('A'), MASKS[im.width])); return im
for obj, name in (('cyc_bars', 'bars'), ('cyc_env', 'env'), ('cyc_doc', 'doc')):
    fr = sorted(f for f in os.listdir(SRC) if f.startswith(obj + '_') and f.endswith('.png'))[:67]
    if len(fr) < 67: print(name, '프레임 부족', len(fr)); continue
    C = 400; sh = Image.new('RGBA', (C * 10, C * 7), (0, 0, 0, 0))
    hi = os.path.join(SRC, 'hi', obj + '_66.png')
    masked(restyle(Image.open(hi))).save(os.path.join(OUT, name + '.webp'), quality=90, method=6, alpha_quality=95)
    for i, f in enumerate(fr):
        im = masked(restyle(Image.open(os.path.join(SRC, f))))
        sh.paste(im.resize((C, C), Image.LANCZOS), ((i % 10) * C, (i // 10) * C))
    sh.save(os.path.join(OUT, name + '-sheet.webp'), quality=82, method=6, alpha_quality=90)
    print(name, len(fr), os.path.getsize(os.path.join(OUT, name + '-sheet.webp')) // 1024, 'KB')
