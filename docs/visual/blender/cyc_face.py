# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 얼굴형이 다른 머리 셋(동그라미 · 네모 · 달걀형)이 차례로 나타나고, 그때마다 스캔 모서리가 조여 들고 체크 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
#   셋 모두 심플한 안전모 머리 — 얼굴형 · 입 모양과 평평한 점 · 콧수염으로 다른 사람인 걸 알린다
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
FY = -.36                                                                        # 네모 · 오각형 머리의 앞면(평평)
def prism(name, outline, depth, m, parent, bevel=.17):
    """앞에서 본 윤곽(x, z)을 앞뒤로 민 둥근 기둥 — 네모 · 오각형 얼굴"""
    bm = bmesh.new(); vs = [bm.verts.new((x, -depth / 2, z)) for x, z in outline]; f = bm.faces.new(vs)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 10; bv.limit_method = 'ANGLE'
    o.modifiers.new('ss', 'SUBSURF').levels = 2
    for p in me.polygons: p.use_smooth = True
    return put(o, m, parent)
def head(name, kind):
    """kind: round 동그라미 · square 네모 · penta 둥근 오각형. 눈 · 입 · 표시가 붙을 앞면 깊이를 돌려준다"""
    f = empty(name, (0, Y - .3, -.02), (0, 0, 0), root)
    if kind == 'round':
        sphere(HR, (0, 0, 0), M['mpale'], parent=f); fy = lambda x, z: -math.sqrt(max(HR * HR - x * x - z * z, 1e-4))
    elif kind == 'square':
        prism(name + '_s', [(-.4, .42), (.4, .42), (.4, -.4), (-.4, -.4)], .72, M['mpale'], f, bevel=.2); fy = lambda x, z: FY
    elif kind == 'oval':                                                         # 세로로 긴 달걀형 — 폭은 좁게
        A, B, C = .33, .36, .45
        sphere(1, (0, 0, -.03), M['mpale'], scale=(A, B, C), parent=f)
        fy = lambda x, z: -B * math.sqrt(max(1 - (x / A) ** 2 - ((z + .03) / C) ** 2, 1e-4))
    else:
        prism(name + '_s', [(-.42, .42), (.42, .42), (.45, -.06), (0, -.5), (-.45, -.06)], .72, M['mpale'], f, bevel=.16); fy = lambda x, z: FY
    ex = .12 if kind == 'oval' else .15
    for x in (-ex, ex): sphere(.05 if kind == 'oval' else .055, (x, fy(x, .02) + .01, .02), M['shell'], scale=(1, .5, 1.15), parent=f)
    return f, fy
def flat(pts, w, fy, f, m):
    """평평한 줄(입 · 수염) — 얼굴 면 바로 앞에서 앞뒤로 납작하게 누른 띠"""
    yc = min(fy(x, z) for x, z in pts) - .006
    e = empty('flat', (0, yc, 0), (0, 0, 0), f)
    curve_tube([(x, (fy(x, z) - .006 - yc), z) for x, z in pts], w, m, parent=e)
    e.scale = (1, .15, 1)
def dot(x, z, r, fy, f, m):
    cyl(r, .008, (x, fy(x, z) - .002, z), m, bevel=.003, parent=f)                # 납작한 점(앞을 보는 얇은 원판)
M['mark'] = mat('mark', '#1E3F86', .6, 0, .3)                                      # 점 · 수염 — 눈 · 입과 같은 짙은 파랑
M['hat'] = mat('hat', '#2F6BDD', .24, 1, .05)                                    # 안전모 — 매끈한 래커 광택
def hat(f, w=2 * HR):
    """안전모 — 머리보다 약간 큰 높은 돔 + 앞이 길게 나온 챙 + 앞뒤로 지나는 등줄 + 옆 갈비 둘"""
    h = empty('hat', (0, .02, .02), (math.radians(-12), 0, 0), f)
    k = w / (2 * HR); h.scale = (k, k, .5 + .5 * k)                               # 얼굴 폭에 맞춘다
    cap('dome', HR + .045, .06, M['hat'], h, thick=.06).scale = (1, 1.02, 1.12)
    br = empty('brim', (0, -.08, .1), (0, 0, 0), h)                               # 챙 — 앞으로 길게(타원), 옆 · 뒤는 짧게
    cyl(HR + .1, .035, (0, 0, 0), M['hat'], rot=(0, 0, 0), bevel=.017, parent=br).scale = (1, 1.22, 1)
    def on_dome(x, deg, lift):                                                  # 돔 겉면 위의 점 — 정수리에서 앞(-)/뒤(+)로 deg 도
        R = HR + .045 + .06; rx = math.sqrt(max(R * R - x * x, 1e-4)); t = math.radians(deg)
        return (x, math.sin(t) * (rx + lift) * 1.02, math.cos(t) * (rx + lift) * 1.12)
    curve_tube([on_dome(0, d, .0) for d in (-72, -40, 0, 40, 72)], .032, M['hat'], parent=h)          # 등줄
    for sx in (-1, 1):                                                           # 옆 갈비
        curve_tube([on_dome(sx * .17, d, -.01) for d in (-66, -30, 10, 50)], .018, M['hat'], parent=h)
# ① 동그라미 — 웃는 입
f0, fy0 = head('face0', 'round'); hat(f0)
flat([(-.14, -.13), (0, -.2), (.14, -.13)], .03, fy0, f0, M['shell'])
# ② 네모 — 곧은 입 + 볼에 점
f1, fy1 = head('face1', 'square'); hat(f1, .86)
flat([(-.11, -.17), (0, -.18), (.11, -.17)], .025, fy1, f1, M['shell'])
dot(.25, -.08, .035, fy1, f1, M['mark'])
# ③ 달걀형 — 벌린 입(반달) + 콧수염
f2, fy2 = head('face2', 'oval'); hat(f2, .7)
mo = empty('mouth', (0, fy2(0, -.2) - .004, -.2), (math.pi / 2, 0, 0), f2)               # 반달 입 — 평평한 반원판
bm = bmesh.new(); vs = [bm.verts.new((math.cos(t) * .085, -math.sin(t) * .065 - .0, 0)) for t in [i * math.pi / 16 for i in range(17)]]
bm.faces.new(vs); me = bpy.data.meshes.new('mo'); bm.to_mesh(me); bm.free()
mob = bpy.data.objects.new('mo', me); sc.collection.objects.link(mob); mob.modifiers.new('so', 'SOLIDIFY').thickness = .006
put(mob, M['shell'], mo)
ms = empty('mustache', (0, fy2(0, -.11) - .006, -.11), (math.pi / 2, 0, 0), f2)  # 콧수염 — 납작한 초승달 하나(위는 완만, 아래는 살짝 오목)
up = [(math.cos(t) * .15, .035 + math.sin(t) * .03) for t in [math.pi - i * math.pi / 20 for i in range(21)]]
lo = [(x, -.015 + .03 * (x / .15) ** 2) for x, _ in up[::-1]]
bm = bmesh.new(); bm.faces.new([bm.verts.new((x, -z, 0)) for x, z in up + lo[1:-1]])
me = bpy.data.meshes.new('ms'); bm.to_mesh(me); bm.free()
mso = bpy.data.objects.new('ms', me); sc.collection.objects.link(mso); mso.modifiers.new('so', 'SOLIDIFY').thickness = .006
put(mso, M['mark'], ms)
# 스캔 모서리 넷 — 각자 한 귀퉁이(ㄱ자 둘). 이름에 차례를 담아 움직임에서 바깥에서 조여 든다
L = .34
fr = empty('frame', (0, Y - .3, .02), (0, 0, 0), root)   # 스캔 틀 묶음 — 렌더 때 카메라를 정면으로 보게 돌린다(anim_obj), 얼굴 각도를 따라 찌그러지지 않게
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .62, 0, sz * .62), (0, 0, 0), fr)
    # ㄱ자 한 줄 관 — 두 막대를 겹치지 않아 모서리 색이 갈라지지 않는다
    # 모서리는 반지름 .09 의 원호를 촘촘한 점으로 — 베지어 꺾임은 관이 접혀 주름져 보인다
    R = .09; pts = [(-sx * L, 0, 0)]
    for j in range(17):
        t = math.radians(90 * j / 16)
        pts.append((-sx * R + sx * R * math.sin(t), 0, -sz * R + sz * R * math.cos(t)))
    pts.append((0, 0, -sz * L))
    cu = bpy.data.curves.new('br', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .045; cu.bevel_resolution = 8; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for pt, co in zip(sp.points, pts): pt.co = (*co, 1)
    ob = bpy.data.objects.new('brt', cu); bpy.context.scene.collection.objects.link(ob); put(ob, M['sky'], e)
# 체크 배지 — 스캔 틀 오른쪽 바깥에 띄운다(모서리 · 머리에 닿지 않게)
b = empty('badge', (1.14, -.5, -.34), (math.radians(8), 0, 0), root)
cyl(.26, .1, (0, 0, 0), M['shell'], bevel=.035, parent=b)      # 납작한 원판(공처럼 부풀지 않게)
# ✓ — 막대 둘을 겹치면 겹친 곳이 회색으로 갈라져서, 꺾인 한 줄 관으로 그린다(꼭짓점은 각지게)
cu = bpy.data.curves.new('chk', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .032; cu.bevel_resolution = 6; cu.use_fill_caps = True
sp = cu.splines.new('POLY'); sp.points.add(2)
for pt, (x, z) in zip(sp.points, ((-.105, .0), (-.03, -.075), (.115, .085))):
    pt.co = (x, 0, z, 1)
ck = bpy.data.objects.new('check', cu); bpy.context.scene.collection.objects.link(ck)
ck.location = (0, -.055, -.005); ck.scale = (1, .28, 1)          # 앞뒤로 눌러 납작한 띠 — 둥근 관은 윗면만 빛나고 옆이 회색으로 진다
mck = mat('ckw', '#FFFFFF', .95, 0, .5); bk = mck.node_tree.nodes['Principled BSDF']
bk.inputs['Specular IOR Level'].default_value = 0; bk.inputs['Emission Color'].default_value = (1, 1, 1, 1); bk.inputs['Emission Strength'].default_value = .45   # 반사 없이 고르게 흰
put(ck, mck, b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.1))
