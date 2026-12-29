# 한 흐름 ③ 김반장 3.0에서 — 급여 정산 · 명세서 + 4대보험 신고. 명세서 줄이 써지고 동전이 떨어져 쌓인 뒤,
#   앞쪽에 4대보험 방패(네 조각 · 가운데 ✓)가 튀어나온다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_slip. 방패 모양은 히어로 방패(shield.py)와 같은 윤곽
import bpy, math, os, sys, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_slip.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
root = empty('cyc_slip', (-.15, 0, 1.1), (math.radians(-10), 0, math.radians(-16)))
rbox((1.3, .1, 1.7), (0, 0, 0), M['mwhite'], .05, parent=root)                 # 명세서
Y = -.05
def pill(name, w, x0, z, m):
    e = empty(name, (x0, Y, z), (0, 0, 0), root)
    rbox((w, .05, .11), (w / 2, 0, 0), m, .055, parent=e); return e
pill('row0', .7, -.44, .58, M['shell'])
for i, (z, w) in enumerate(((.3, .86), (.08, .86), (-.14, .86))):
    pill('row%d' % (i + 1), w * (.55 if i else .75), -.44, z, M['sky'])
pill('sum', .86, -.44, -.5, M['mpale'])
# 동전 셋 — 명세서 오른쪽 뒤편
for i in range(3):
    c = empty('coin%d' % i, (.82, -.1, -.82 + i * .19), (math.radians(10), 0, 0), root)
    cyl(.36, .16, (0, 0, 0), M['sky'], rot=(0, 0, 0), bevel=.06, parent=c)
    cyl(.27, .03, (0, 0, .08), M['shell'], rot=(0, 0, 0), bevel=.012, parent=c)
# 4대보험 방패 — 명세서 왼쪽 아래 앞
sh = empty('shield', (-.62, -.42, -.62), (0, 0, math.radians(10)), root)
def outline(n=28):
    def bez(p0, p1, p2, p3, t):
        return tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))
    r = [bez((0, 1.05), (.45, 1.05), (.75, .98), (.98, .82), i / n) for i in range(n)]
    r += [bez((.98, .82), (1.02, .1), (.8, -.75), (0, -1.3), i / n) for i in range(n + 1)]
    return r + [(-x, z) for x, z in reversed(r[1:-1])]
bm = bmesh.new(); vs = [bm.verts.new((x * .38, 0, z * .38)) for x, z in outline()]; bm.faces.new(vs)
me = bpy.data.meshes.new('sh'); bm.to_mesh(me); bm.free()
o = bpy.data.objects.new('sh', me); sc.collection.objects.link(o)
so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .16; so.offset = 0
bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .05; bv.segments = 6; bv.limit_method = 'ANGLE'
for p in me.polygons: p.use_smooth = True
put(o, M['shell'], sh)
cyl(.17, .06, (0, -.1, .02), M['white'], bevel=.025, parent=sh)
check(.2, (0, -.135, .02), M['inkb'], thick=.004, parent=sh)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.0))
