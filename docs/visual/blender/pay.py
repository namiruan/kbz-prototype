# ⑦ 임금명세서 발송 — 명세서를 접은 종이비행기가 날아오르고 ₩ 동전이 튄다
import bpy, math, os, sys, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/pay.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); fx = font('ExtraBold')
root = empty('pay', (0, 0, .95), (0, 0, 0))
# 종이비행기 — 코는 +X. 위 날개 둘(무광 종이) + 아래 용골 둘(하늘색 — 명세서 머리띠가 접혀 들어간 쪽)
plane = empty('plane', (-.1, 0, .3), tuple(math.radians(a) for a in (32, -16, 22)), root); plane.scale = (1.35, 1.35, 1.35)
def facet(pts, m, thick=.085, bev=.034):
    # 다른 오브젝트처럼 두툼한 클레이 판 — 두께를 주고 모서리를 둥글게
    bm = bmesh.new(); v = [bm.verts.new(p) for p in pts]; bm.faces.new(v)
    me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('f', me); sc.collection.objects.link(o)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bev; bv.segments = 8; bv.limit_method = 'NONE'
    for p in me.polygons: p.use_smooth = True
    o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    return put(o, m, plane)
# 뭉툭한 코(짧은 모서리) · 짧고 넓은 몸 · 끝을 자른 날개 — 뾰족한 데가 없다
NL = (.95, .07, .03); NR = (.95, -.07, .03); T = (-.7, 0, 0); K = (-.62, 0, -.3)
LW1 = (-.78, .82, .3); LW2 = (-.62, .9, .32); RW1 = (-.78, -.82, .3); RW2 = (-.62, -.9, .32)
facet([NL, LW2, LW1, T, (.95, 0, 0)], M['paper']); facet([NR, (.95, 0, 0), T, RW1, RW2], M['paper'])
facet([(.95, 0, -.02), (.8, 0, -.1), K, T], M['sky'], .07, .03)
# 왼쪽 날개 끝 블루 띠(명세서 머리띠)
facet([(.6, .2, .1), LW2, LW1, (-.55, .62, .22)], M['chip'], .1, .03)
# ₩ 동전 — 알루미늄, 비행기 아래에서 튀어 오른다
coin = empty('coin', (1.2, -.55, -.12), (math.radians(80), math.radians(18), math.radians(-25)), root)
cyl(.34, .09, (0, 0, 0), M['alu'], rot=(0, 0, 0), bevel=.035, parent=coin)
torus(.27, .018, (0, 0, .047), M['alu'], rot=(0, 0, 0), parent=coin)
text('₩', .34, (0, 0, .0455), M['inkb'], fx, rot=(0, 0, 0), parent=coin)
finish(sc, OUT, SAMPLES, target=(.15, 0, 1.0))
