# 순환 섹션 오브젝트 프레임을 웹용으로 묶는다
#   <이름>.mp4  — 1024px 로 렌더한 프레임 전부(30fps, 보통 67장 · 얼굴 인증은 121장). 투명 배경을 담으려고 한 화면을 위아래로 나눈다:
#                 위 1024×1024 = 색(알파를 곱해 둔 색 — 빈 곳이 검정이라 압축 번짐이 없다), 아래 1024×1024 = 알파(회색).
#                 페이지(card-reader-2027-symbol.js)가 WebGL 로 둘을 합쳐 그린다. H.264 라 아이폰 사파리에서도 하드웨어로 풀린다
#   <이름>.webp — 마지막 프레임만 1280px · 샘플 64 로 따로 렌더한 것(정지 그림). 영상을 못 틀 때(저전력 모드 · 움직임 줄이기 · WebGL 없음) 선다
#   예전에는 판(스프라이트) 한 장에 프레임을 묶었는데, 폰 메모리 때문에 칸을 400px 로 줄여야 해서 움직이는 동안 흐렸다
# 그림자: 렌더된 검은 그림자(그림자 받이)는 조명 쪽으로 밀려 물체 옆에 따로 덩어리져 보이므로 쓰지 않고, 바닥 높이를 잡는 데만 쓴다.
#   그 자리 · 물체 가로 가운데에 안쪽(짙고 좁게)과 바깥(옅고 넓게) 두 겹 타원을 바탕 계열 파랑으로 칠한다 — 파란 바탕 위에서 회색으로 탁해지지 않게.
#   자리 · 폭은 프레임마다 재면 그림자가 떨려서, 앞뒤 프레임과 이어 부드럽게 한다(smooth)
# 그림자 받이 판의 가장자리가 옅은 선으로 남지 않게, 가장자리 8% 를 알파로 서서히 지운다
# 쓰는 법: python pack_cycle.py 프레임폴더 [정지그림폴더]
#   프레임폴더: anim_obj.py 로 OBJ=cyc_bars · cyc_env · cyc_doc 를 RES=1024x1024 로 렌더한 곳
#   정지그림폴더: 같은 설정에 RES=1280x1280 STILL=<마지막 프레임: 66, 한 흐름 셋은 108> 로 렌더한 곳(없으면 정지 그림은 그대로 둔다)
#   안면인식 단말기 장: SHADOW=real OBJS=cyc_face:face,cyc_crew:crew,cyc_slip:slip OUTDIR=images/face-attendance/flow  (ZOOM: face .7 · crew .86 · slip .9)
#   numpy · scipy · ffmpeg 필요
import sys, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageChops
from scipy.ndimage import gaussian_filter

TINT = np.array((38, 96, 182), np.float32) / 255
def split(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3]
    dark = 1 - np.clip((rgb.max(-1) - .1) / .2, 0, 1)                 # 물체는 밝다 — 어두운 픽셀이 그림자
    return rgb, al * (1 - dark), al * dark
def measure(im):
    rgb, O, S = split(im); H, W = O.shape
    ys, xs = np.nonzero(O > .5)
    if not len(xs) or S.sum() < 1: return None
    yy = np.arange(H)[:, None]
    cy = (S * yy).sum() / S.sum()                                     # 바닥 그림자의 높이
    return np.array([(xs.min() + xs.max()) / 2, max(cy, ys.max() * .985), (xs.max() - xs.min())]) / W
def smooth(ms, k=4):
    idx = [i for i, m in enumerate(ms) if m is not None]
    if not idx: return ms
    arr = np.array([ms[i] if ms[i] is not None else ms[min(idx, key=lambda j: abs(j - i))] for i in range(len(ms))])
    out = arr.copy()
    for i in range(len(arr)):
        lo, hi = max(0, i - k), min(len(arr), i + k + 1); out[i] = arr[lo:hi].mean(0)
    return list(out)
def restyle(im, m, inner=.34, outer=.2):
    rgb, O, S = split(im); H, W = O.shape
    sh = np.zeros_like(O)
    if m is not None:
        cx, cy, w = m * W
        yy, xx = np.mgrid[0:H, 0:W]
        def ell(rx, ry): return np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
        sh = np.clip(ell(w * .3, w * .05) * inner + ell(w * .46, w * .11) * outer, 0, .5)
        sh = gaussian_filter(sh, W / 160)
    t = TINT
    oa = O + sh * (1 - O)
    orgb = (rgb * O[..., None] + t * (sh * (1 - O))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    return Image.fromarray((np.dstack([orgb, oa]) * 255).clip(0, 255).astype(np.uint8), 'RGBA')
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../' + os.environ.get('OUTDIR', 'images/card-reader/cycle'))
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
# SHADOW=foot — 안면인식 단말기 장(한 흐름). 빛은 모두 바로 위에서 온다고 보고, 물체 바닥(아래 12% 줄)의 폭만큼
#   바로 아래에 옅은 그림자 두 겹(짙고 좁게 · 옅고 넓게)을 남색으로 깐다. 셋이 같은 규칙이라 빛 방향 · 진하기가 같다.
#   (예전 타원은 물체 너비 전체에 깔려 얼룩 같았고, 실제 렌더 그림자는 물체 높이마다 밀리는 방향 · 진하기가 달랐다)
NAVY = np.array((24, 56, 118), np.float32) / 255
def measure_foot(im):
    rgb, O, S = split(im); H, W = O.shape
    ys, xs = np.nonzero(O > .5)
    if not len(xs): return None
    top, bot = ys.min(), ys.max(); band = ys >= bot - (bot - top) * .12; fx = xs[band]
    return np.array([(fx.min() + fx.max()) / 2, bot + W * .012, fx.max() - fx.min()]) / W
def restyle_foot(im, m, core=.2, soft=.09):
    rgb, O, S = split(im); H, W = O.shape
    sh = np.zeros_like(O)
    if m is not None:
        cx, cy, fw = m * W; yy, xx = np.mgrid[0:H, 0:W]
        def ell(rx, ry): return np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
        sh = gaussian_filter(ell(fw * .5, fw * .06) * core + ell(fw * .75, fw * .13) * soft, W / 200)
    oa = O + sh * (1 - O)
    orgb = (rgb * O[..., None] + NAVY * (sh * (1 - O))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    return Image.fromarray((np.dstack([orgb, oa]) * 255).clip(0, 255).astype(np.uint8), 'RGBA')
if os.environ.get('SHADOW') == 'foot': restyle, measure = restyle_foot, measure_foot
# SHADOW=real — Blender 조명이 그림 받이에 실제로 드리운 그림자를 그대로 쓴다(물체를 따라 움직이고 빛 아래 그대로 남는다).
#   anim_obj.py 를 CATCHZ=auto 로 렌더해 받이를 가장 낮은 물체 바로 아래에 두고, 여기서는 옅게(SHADOW_K) 살짝 흐려 남색으로 물들인다
def restyle_real(im, m=None, k=float(os.environ.get('SHADOW_K', '.45'))):
    rgb, O, S = split(im)
    sh = np.clip(gaussian_filter(S, O.shape[1] / 400) * k, 0, .4)
    oa = O + sh * (1 - O)
    orgb = (rgb * O[..., None] + NAVY * (sh * (1 - O))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    return Image.fromarray((np.dstack([orgb, oa]) * 255).clip(0, 255).astype(np.uint8), 'RGBA')
if os.environ.get('SHADOW') == 'real': restyle = restyle_real
# OBJS="cyc_face:face,cyc_crew:crew" 처럼 주면 그 오브젝트만 묶는다(OUTDIR 로 내보낼 곳 — 안면인식 단말기 장은 images/face-attendance/flow)
PAIRS = [tuple(x.split(':')) for x in os.environ['OBJS'].split(',')] if os.environ.get('OBJS') else [('cyc_bars', 'bars'), ('cyc_env', 'env'), ('cyc_doc', 'doc')]
for obj, name in PAIRS:
    fr = sorted(f for f in os.listdir(SRC) if f.startswith(obj + '_') and f.endswith('.png'))
    if len(fr) < 67: print(name, '프레임 부족', len(fr)); continue
    ims = [Image.open(os.path.join(SRC, f)) for f in fr]
    ms = smooth([measure(im) for im in ims])
    st = HI and sorted((f for f in os.listdir(HI) if f.startswith(obj + '_') and f.endswith('.png')), key=lambda f: int(f[len(obj) + 1:-4]))
    if st:                                                                       # 마지막 프레임 정지 그림(_66 · 한 흐름 셋은 _108)
        masked(restyle(Image.open(os.path.join(HI, st[-1])), ms[-1])).save(os.path.join(OUT, name + '.webp'), quality=90, method=6, alpha_quality=95)
    with tempfile.TemporaryDirectory() as td:
        for i, f in enumerate(fr):
            im = masked(restyle(ims[i], ms[i]))
            a = np.asarray(im).astype(np.float32) / 255
            col = a[..., :3] * a[..., 3:4]                              # 알파를 곱한 색
            alp = np.repeat(a[..., 3:4], 3, axis=2)
            Image.fromarray((np.vstack([col, alp]) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGB').save(os.path.join(td, '%03d.png' % i))
        out = os.path.join(OUT, name + '.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(td, '%03d.png'),
                        '-c:v', 'libx264', '-profile:v', 'high', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                        '-tune', 'animation', '-movflags', '+faststart', '-an', out], check=True)
    print(name, len(fr), os.path.getsize(out) // 1024, 'KB')
