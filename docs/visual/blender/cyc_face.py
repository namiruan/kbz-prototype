# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 둥근 머리 셋이 차례로 나타나고, 그때마다 스캔 모서리가 조여 들고 체크 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
#   셋은 같은 심플한 안전모 머리 — 볼에 점 · 콧수염으로만 다른 사람인 걸 알린다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
root = empty('cyc_face', (0, 0, 1.15), (math.radians(-10), 0, math.radians(14)))   # 얼굴이 카메라를 보게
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
M['mark'] = mat('mark', '#1E3F86', .6, 0, .3)                                      # 점 · 수염 — 눈 · 입과 같은 짙은 파랑
M['hat'] = mat('hat', '#2F6BDD', .24, 1, .05)                                    # 안전모 — 매끈한 래커 광택
def hat(f):
    """안전모 — 머리보다 약간 큰 높은 돔 + 앞이 길게 나온 챙 + 앞뒤로 지나는 등줄 + 옆 갈비 둘"""
    h = empty('hat', (0, .02, .02), (math.radians(-12), 0, 0), f)
    cap('dome', HR + .045, .06, M['hat'], h, thick=.06).scale = (1, 1.02, 1.12)
    br = empty('brim', (0, -.08, .1), (0, 0, 0), h)                               # 챙 — 앞으로 길게(타원), 옆 · 뒤는 짧게
    cyl(HR + .1, .035, (0, 0, 0), M['hat'], rot=(0, 0, 0), bevel=.017, parent=br).scale = (1, 1.22, 1)
    def on_dome(x, deg, lift):                                                  # 돔 겉면 위의 점 — 정수리에서 앞(-)/뒤(+)로 deg 도
        R = HR + .045 + .06; rx = math.sqrt(max(R * R - x * x, 1e-4)); t = math.radians(deg)
        return (x, math.sin(t) * (rx + lift) * 1.02, math.cos(t) * (rx + lift) * 1.12)
    curve_tube([on_dome(0, d, .0) for d in (-72, -40, 0, 40, 72)], .032, M['hat'], parent=h)          # 등줄
    for sx in (-1, 1):                                                           # 옆 갈비
        curve_tube([on_dome(sx * .17, d, -.01) for d in (-66, -30, 10, 50)], .018, M['hat'], parent=h)
f0 = head('face0'); hat(f0)                                                      # ① 기본
f1 = head('face1'); hat(f1)                                                      # ② 볼에 점
sphere(.04, (.24, -HR * .87, -.1), M['mark'], scale=(1, .5, 1), parent=f1)
f2 = head('face2'); hat(f2)                                                      # ③ 콧수염 — 입 위 두 갈래
for sg in (-1, 1):
    curve_tube([(sg * .015, -HR * .99, -.08), (sg * .09, -HR * .97, -.075), (sg * .16, -HR * .93, -.1)], .028, M['mark'], parent=f2)
# 스캔 모서리 넷 — 각자 한 귀퉁이(ㄱ자 둘). 이름에 차례를 담아 움직임에서 바깥에서 조여 든다
L = .34
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .62, Y - .3, sz * .62 + .02), (0, 0, 0), root)
    # ㄱ자 한 줄 관 — 두 막대를 겹치지 않아 모서리 색이 갈라지지 않는다
    curve_tube([(-sx * L, 0, 0), (-sx * .06, 0, 0), (0, 0, 0), (0, 0, -sz * .06), (0, 0, -sz * L)], .045, M['sky'], parent=e)
# 체크 배지 — 스캔 틀 오른쪽 바깥에 띄운다(모서리 · 머리에 닿지 않게)
b = empty('badge', (1.02, -.5, -.32), (math.radians(8), 0, 0), root)
cyl(.26, .14, (0, 0, 0), M['shell'], bevel=.06, parent=b)
check(.26, (0, -.072, -.01), M['ink'], thick=.006, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.1))
