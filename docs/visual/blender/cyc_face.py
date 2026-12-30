# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 근로자 흉상 셋이 차례로 나타나고,
#   얼굴 둘레 스캔 모서리가 조여 들고 스캔 선이 위에서 아래로 훑은 뒤 체크 배지가 붙는다. 모두 무광(배지만 같은 키트)
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
import bpy, bmesh, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['skin'] = tex(mat('skin', '#DCE8F8', .6, 0, .5, sss=.18), 'grain')            # 얼굴 — 아주 옅은 하늘
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['eye'] = mat('eye', '#1B3F86', .5, 0, .3)
M['hair'] = tex(mat('hair', '#24467F', .72, 0, .5), 'grain')
M['hair2'] = tex(mat('hair2', '#5E8FDA', .72, 0, .5), 'grain')
M['shirt'] = tex(mat('shirt', '#8DB7EE', .66, 0, .5), 'grain')
M['shirt2'] = tex(mat('shirt2', '#3F74D8', .66, 0, .5), 'grain')
root = empty('cyc_face', (0, 0, 1.05), (0, 0, math.radians(24)))   # 얼굴이 카메라를 거의 정면으로 보게
HR = .4

def cap(name, r, cut, m, parent, thick=.04, tilt=0, sx=1, sz=1):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    o.rotation_euler = (math.radians(tilt), 0, 0); o.scale = (sx, 1, sz)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .012; bv.segments = 3; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, parent)

def bust(name, shirt):
    b = empty(name, (0, 0, 0), (0, 0, 0), root)
    # 어깨 · 목
    sphere(.56, (0, .04, -.76), shirt, scale=(1, .6, .46), parent=b)
    cyl(.15, .22, (0, .02, -.42), M['skin'], rot=(0, 0, 0), bevel=.05, parent=b)
    h = empty(name + '_h', (0, 0, 0), (0, 0, 0), b)
    sphere(HR, (0, 0, 0), M['skin'], scale=(.94, .92, 1.06), parent=h)          # 머리 — 살짝 갸름
    for x in (-1, 1):
        sphere(.085, (x * HR * .93, .02, -.02), M['skin'], scale=(.45, .7, 1), parent=h)   # 귀
        sphere(.05, (x * .14, -HR * .86, .03), M['eye'], scale=(.9, .45, 1.2), parent=h)  # 눈
        sphere(.016, (x * .14 + .015, -HR * .9, .055), M['white'], parent=h)              # 눈 반짝
        rbox((.12, .03, .028), (x * .145, -HR * .86, .13), M['eye'], .013, rot=(0, x * math.radians(-8), 0), parent=h)   # 눈썹
        sphere(.06, (x * .23, -HR * .78, -.1), M['mpale'], scale=(1, .4, .6), parent=h)   # 볼
    sphere(.045, (0, -HR * .94, -.05), M['skin'], scale=(1, .9, 1.1), parent=h)        # 코
    curve_tube([(-.1, -HR * .87, -.15), (0, -HR * .93, -.2), (.1, -HR * .87, -.15)], .02, M['eye'], parent=h)   # 입
    return b, h

b0, h0 = bust('face0', M['shirt'])                                              # 안전모
cap('hat', HR + .035, .02, M['shell'], h0, thick=.05, tilt=-10, sx=.96, sz=1.04)
cyl(HR + .13, .035, (0, -.04, .06), M['shell'], rot=(math.radians(-10), 0, 0), bevel=.017, parent=h0)
rbox((.07, .6, .05), (0, .02, HR + .07), M['sky'], .025, rot=(math.radians(-10), 0, 0), parent=h0)
b1, h1 = bust('face1', M['shirt2'])                                             # 짧은 머리
cap('hair', HR + .02, .02, M['hair'], h1, thick=.05, tilt=-28, sx=.97, sz=1.06)
for x in (-1, 1): sphere(.08, (x * HR * .88, -.08, .03), M['hair'], scale=(.45, .9, 1.25), parent=h1)
b2, h2 = bust('face2', M['shirt'])                                              # 안경 · 옆가르마
cap('hair2', HR + .02, .06, M['hair2'], h2, thick=.05, tilt=-20, sx=.97, sz=1.06)
sphere(.19, (-.13, -.28, .3), M['hair2'], scale=(1.2, .5, .45), parent=h2)
for x in (-.14, .14): torus(.085, .016, (x, -HR * .92, .03), M['shell'], parent=h2)
rbox((.07, .02, .02), (0, -HR * .95, .05), M['shell'], .009, parent=h2)

# 스캔 모서리 넷 — 얼굴 앞 공중
Y = -.5
L, T = .26, .06
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .52, Y, sz * .55 + .02), (0, 0, 0), root)
    rbox((L, .04, T), (-sx * (L / 2 - T / 2), 0, 0), M['sky'], .025, parent=e)
    rbox((T, .04, L), (0, 0, -sz * (L / 2 - T / 2)), M['sky'], .025, parent=e)
# 스캔 선 — 얼굴 앞을 위에서 아래로 훑는 빛 막대
sl = empty('scan', (0, Y + .02, .5), (0, 0, 0), root)
rbox((1.0, .02, .03), (0, 0, 0), glow('scanglow', '#7FB4FF', 3.), .015, parent=sl)
# 체크 배지 — 오른쪽 아래, 어깨 앞
b = empty('badge', (.62, -.7, -.42), (math.radians(8), 0, 0), root)
cyl(.26, .13, (0, 0, 0), M['shell'], bevel=.055, parent=b)
check(.26, (0, -.067, -.01), M['ink'], thick=.005, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, .95))
