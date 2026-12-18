# ③ 세 방식 — 안면인식 · 앱 · GPS 를 같은 꼴의 둥근 타일 셋으로. 누운 출퇴근표 위에 나란히 선다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/tokens.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
root = empty('tokens', (0, 0, 0), (0, 0, math.radians(-12)))
# 누운 표 — 흰 판 + 행 셋
rbox((3.9, 2.3, .12), (0, .55, .06), M['white'], .06, parent=root)
for i, y in enumerate((.0, .6, 1.2)):
    rbox((3.5, .34, .02), (0, y, .13), M['sky'] if i == 0 else M['line'], .015, parent=root)
TILE = (1.0, .26, 1.0)
def tile(x, lean, m=None):
    e = empty('t', (x, -.05, .14), (math.radians(-lean), 0, 0), root)
    rbox(TILE, (0, 0, .5), m or M['lacquer'], .24, parent=e)          # 한 덩어리 타일
    return e
W = M['white']; F = -.14   # 앞면 위
# 1 안면인식 — 꺾쇠 넷 + 눈 · 웃는 입
a = tile(-1.25, 8)
c, s, L = .5, .26, .12
for sx in (-1, 1):
    for sz in (-1, 1):
        x0, z0 = sx * s, c + sz * s
        curve_tube([(x0 - sx * L, F, z0), (x0, F, z0), (x0, F, z0 - sz * L)], .026, W, a)
for ex in (-.08, .08): sphere(.032, (ex, F, c + .06), W, (1, .5, 1), a)
curve_tube([(-.1, F, c - .07), (0, F, c - .12), (.1, F, c - .07)], .02, W, a)
# 2 앱 — 흰 휴대폰 + 하늘색 화면 + 파란 원
b = tile(0, 8, M['rim'])
rbox((.34, .05, .58), (0, F, .5), W, .07, parent=b)
rbox((.26, .02, .44), (0, F - .03, .52), M['lacquer'], .04, parent=b)
cyl(.07, .02, (0, F - .045, .56), M['rim'], bevel=.006, parent=b)
rbox((.12, .015, .025), (0, F - .045, .7), W, .01, parent=b)
# 3 GPS — 흰 핀(둥근 머리 + 뾰족한 아래), 가운데 파란 점
g = tile(1.25, 8, M['white'])
import bmesh
bm = bmesh.new()
for yy in (-.035, .035):
    for i in range(96):
        t = 2 * math.pi * i / 96
        bm.verts.new((.2 * math.cos(t), yy, .62 + .2 * math.sin(t)))
    bm.verts.new((0, yy, .3))
bmesh.ops.convex_hull(bm, input=bm.verts)
me = bpy.data.meshes.new('pin'); bm.to_mesh(me); bm.free()
po = bpy.data.objects.new('pin', me); sc.collection.objects.link(po)
po.location = (0, F + .0, 0)
smooth(po, .03, 6); put(po, M['lacquer'], g)
cyl(.07, .02, (0, F - .04, .62), W, bevel=.008, parent=g)
finish(sc, OUT, SAMPLES, target=(0, .2, .55))
