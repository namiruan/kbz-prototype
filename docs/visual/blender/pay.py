# ⑦ 급여봉투 — 덮개가 열리고 임금명세서가 올라오고 ₩ 동전이 튄다
import bpy, math, os, sys, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/pay.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); f = font('Bold'); fx = font('ExtraBold')
root = empty('pay', (0, 0, .95), (0, 0, math.radians(-20)))
# 명세서 — 봉투 뒤에서 위로 솟음
sl = empty('slip', (0, .05, .55), (math.radians(-4), 0, 0), root)
rbox((1.5, .04, 1.6), (0, 0, 0), M['paper'], .03, parent=sl)
rbox((1.5, .02, .26), (0, -.03, .67), M['chip'], .01, parent=sl)
text('임금명세서', .15, (0, -.0405, .665), M['ink'], f, parent=sl)
for i in range(3): rbox((1.1 - i * .2, .01, .05), (-.1 * i, -.025, .38 - i * .16), M['line'], .02, parent=sl)
# 봉투 몸통 — 앞판(무광 블루) + 아래로 접힌 V 자 무늬
rbox((1.9, .22, 1.2), (0, -.05, -.1), M['shell'], .1, parent=root)
def tri(p1, p2, p3, m, y):
    bm = bmesh.new(); v = [bm.verts.new((x, y, z)) for x, z in (p1, p2, p3)]; bm.faces.new(v)
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('t', me); sc.collection.objects.link(o)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .05
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .025; bv.segments = 5; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, root)
tri((-.9, -.66), (.9, -.66), (0, .05), M['lacquer'], -.17)                      # 앞 아래 삼각 — 광택
# 열린 덮개 — 뒤로 젖혀 올라간 삼각
fl = tri((-.92, .5), (.92, .5), (0, 1.15), M['sky'], .1)
# ₩ 동전 — 알루미늄, 기울여 튀어 오름
coin = empty('coin', (1.15, -.45, .75), (math.radians(80), math.radians(18), math.radians(-25)), root)
cyl(.34, .09, (0, 0, 0), M['alu'], rot=(0, 0, 0), bevel=.035, parent=coin)
torus(.27, .018, (0, 0, .047), M['alu'], rot=(0, 0, 0), parent=coin)
text('₩', .34, (0, 0, .0455), M['inkb'], fx, rot=(0, 0, 0), parent=coin)
finish(sc, OUT, SAMPLES, target=(.15, 0, 1.0))
