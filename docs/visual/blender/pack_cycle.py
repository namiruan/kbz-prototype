# 순환 섹션 오브젝트 프레임을 웹용으로 묶는다
#   <이름>.mp4  — 1024px 로 렌더한 67장(30fps). 투명 배경을 담으려고 한 화면을 위아래로 나눈다:
#                 위 1024×1024 = 색(알파를 곱해 둔 색 — 빈 곳이 검정이라 압축 번짐이 없다), 아래 1024×1024 = 알파(회색).
#                 페이지(card-reader-2027-symbol.js)가 WebGL 로 둘을 합쳐 그린다. H.264 라 아이폰 사파리에서도 하드웨어로 풀린다
#   <이름>.webp — 마지막 프레임만 1280px · 샘플 64 로 따로 렌더한 것(정지 그림). 영상을 못 틀 때(저전력 모드 · 움직임 줄이기 · WebGL 없음) 선다
#   예전에는 판(스프라이트) 한 장에 프레임을 묶었는데, 폰 메모리 때문에 칸을 400px 로 줄여야 해서 움직이는 동안 흐렸다
# 그림자: 렌더된 검은 그림자(그림자 받이)는 바닥 자리를 알려 주는 맞닿음 그림자로만 조금 남기고,
#   그 자리에 물체 폭만큼 넓게 번지는 푸른 웅덩이를 더한다 — 파란 바탕 위에서 회색으로 탁해지지 않게 바탕 계열 파랑으로 칠한다
# 그림자 받이 판의 가장자리가 옅은 선으로 남지 않게, 가장자리 8% 를 알파로 서서히 지운다
# 쓰는 법: python pack_cycle.py 프레임폴더 [정지그림폴더]
#   프레임폴더: anim_obj.py 로 OBJ=cyc_bars · cyc_env · cyc_doc 를 RES=1024x1024 로 렌더한 곳
#   정지그림폴더: 같은 설정에 RES=1280x1280 STILL=66 으로 렌더한 곳(없으면 정지 그림은 그대로 둔다)
#   numpy · scipy · ffmpeg 필요
import sys, os, subprocess, tempfile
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
HI = sys.argv[2] if len(sys.argv) > 2 else None
for obj, name in (('cyc_bars', 'bars'), ('cyc_env', 'env'), ('cyc_doc', 'doc')):
    fr = sorted(f for f in os.listdir(SRC) if f.startswith(obj + '_') and f.endswith('.png'))[:67]
    if len(fr) < 67: print(name, '프레임 부족', len(fr)); continue
    if HI and os.path.exists(os.path.join(HI, obj + '_66.png')):
        masked(restyle(Image.open(os.path.join(HI, obj + '_66.png')))).save(os.path.join(OUT, name + '.webp'), quality=90, method=6, alpha_quality=95)
    with tempfile.TemporaryDirectory() as td:
        for i, f in enumerate(fr):
            im = masked(restyle(Image.open(os.path.join(SRC, f))))
            a = np.asarray(im).astype(np.float32) / 255
            col = a[..., :3] * a[..., 3:4]                              # 알파를 곱한 색
            alp = np.repeat(a[..., 3:4], 3, axis=2)
            Image.fromarray((np.vstack([col, alp]) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGB').save(os.path.join(td, '%03d.png' % i))
        out = os.path.join(OUT, name + '.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(td, '%03d.png'),
                        '-c:v', 'libx264', '-profile:v', 'high', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                        '-tune', 'animation', '-movflags', '+faststart', '-an', out], check=True)
    print(name, len(fr), os.path.getsize(out) // 1024, 'KB')
