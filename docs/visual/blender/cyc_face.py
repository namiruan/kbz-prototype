# 한 흐름 ① 현장에서 — 얼굴 인증. 선 판 위에 얼굴 셋이 차례로 나타나고, 그때마다 스캔 모서리가 조여 들고 체크 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
#   cyc_doc 와 같은 판 · 배지 짜임 — 순환 오브젝트(card-reader-2027)와 한 벌로 보이게
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
root = empty('cyc_face', (0, 0, 1.15), (math.radians(-10), 0, math.radians(-16)))
rbox((1.7, .14, 1.9), (0, 0, 0), M['mwhite'], .16, parent=root)                 # 판 — 둥근 흰 화면
Y = -.07                                                                         # 앞면
# 얼굴 셋 — 같은 자리에 차례로 나타나 인증된다. 판 앞에 둥근 머리(옅은 하늘)를 두고, 머리에 맞춰 감싼 안전모 · 머리카락 · 모자로 구분
import bmesh
def cap(name, r, cut, m, parent, thick=.04, tilt=0):
    """구의 윗부분만(z>cut) — 머리에 씌우는 껍데기"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.rotation_euler = (math.radians(tilt), 0, 0)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .012; bv.segments = 3; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, parent)
HR = .42
def head(name):
    f = empty(name, (0, Y - .3, -.02), (0, 0, 0), root)
    sphere(HR, (0, 0, 0), M['mpale'], parent=f)
    for x in (-.15, .15): sphere(.055, (x, -HR * .93, .02), M['shell'], scale=(1, .5, 1.15), parent=f)
    curve_tube([(-.14, -HR * .9, -.13), (0, -HR * .99, -.2), (.14, -HR * .9, -.13)], .03, M['shell'], parent=f)
    return f
f0 = head('face0')                                                               # 안전모 — 머리를 덮는 반구 + 둘레 챙 + 가운데 등줄
cap('hat', HR + .03, .1, M['shell'], f0, thick=.05, tilt=-12)
cyl(HR + .14, .04, (0, -.03, .15), M['shell'], rot=(math.radians(-12), 0, 0), bevel=.02, parent=f0)
rbox((.08, .55, .06), (0, .04, HR + .06), M['sky'], .03, rot=(math.radians(-12), 0, 0), parent=f0)
f1 = head('face1')                                                               # 짧은 머리 — 앞머리 선이 이마 위로 올라간 머리카락
M['hair'] = tex(mat('hair', '#24467F', .7, 0, .5), 'grain')                         # 머리카락 — 짙은 남색 무광
cap('hair', HR + .025, .06, M['hair'], f1, thick=.05, tilt=-30)
for x in (-1, 1): sphere(.09, (x * HR * .9, -.06, .02), M['hair'], scale=(.5, .9, 1.2), parent=f1)   # 옆머리
f2 = head('face2')                                                               # 안경 — 옆가르마 머리 + 둥근 테 안경
M['hair2'] = tex(mat('hair2', '#5E8FDA', .7, 0, .5), 'grain')
cap('hair2', HR + .025, .1, M['hair2'], f2, thick=.05, tilt=-22)
sphere(.2, (-.14, -.3, .3), M['hair2'], scale=(1.2, .5, .5), parent=f2)           # 옆으로 넘긴 앞머리
for x in (-.15, .15): torus(.1, .02, (x, -HR * .95, .03), M['shell'], parent=f2)
rbox((.1, .03, .028), (0, -HR * .99, .05), M['shell'], .013, parent=f2)
# 스캔 모서리 넷 — 각자 한 귀퉁이(ㄱ자 둘). 이름에 차례를 담아 움직임에서 바깥에서 조여 든다
L, T = .36, .095
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .64, Y - .02, sz * .66 + .02), (0, 0, 0), root)
    rbox((L, .05, T), (-sx * (L / 2 - T / 2), 0, 0), M['sky'], .034, parent=e)
    rbox((T, .05, L), (0, 0, -sz * (L / 2 - T / 2)), M['sky'], .034, parent=e)
# 체크 배지 — 판 오른쪽 아래 귀퉁이 앞에 띄운다(스캔 모서리에 닿지 않고, 판에 붙어 파란 빛이 번지지 않게)
b = empty('badge', (1.12, -.62, -.8), (math.radians(8), 0, 0), root)
cyl(.34, .16, (0, 0, 0), M['shell'], bevel=.07, parent=b)
check(.34, (0, -.082, -.01), M['ink'], thick=.006, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.1))
