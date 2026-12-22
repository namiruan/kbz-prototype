# 순환 ③ 신고 대행 — 내역서가 봉투에 들어가고, 뚜껑이 위 가장자리에서 접혀 닫히고, 보내기 배지가 붙는다. 모두 무광
#   card-reader-2027.html 순환 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_env
#   뒷면과 뚜껑은 한 장이다(진짜 봉투처럼). 위 가장자리의 띠(길이 L)만 굽힘 변형(SIMPLE_DEFORM BEND)으로 반원까지 말고,
#   그 위 뚜껑은 굽은 끝을 따라 통째로 앞으로 넘어온다 — 따로 붙인 판이 축을 따라 도는 것과 달리 접힌 자리가 이어져 보인다
#   굽힘 각도 'fold' 0 = 뚜껑이 뒷면과 한 평면으로 서 있다(열림), -π = 주머니 앞에 눕는다(닫힘)
import bpy, math, os, sys, bmesh
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_env.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['env'] = tex(mat('env', '#AFD0F4', .62, 0, .5, sss=.06), 'grain')            # 봉투 — 무광 하늘
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')      # 종이 · 비행기 — 무광 흰색
root = empty('cyc_env', (0, 0, 1.0), (math.radians(-4), 0, math.radians(-16)))
W, H, FL = 2.0, 1.36, .92                                                       # 폭 · 높이 · 뚜껑 길이(접히는 띠 너머의 삼각형)
YB, TH = .06, .045                                                              # 뒷면 가운데 · 두께
YP = -.04                                                                       # 주머니 가운데
R = (YB - (YP - TH - .005)) / 2                                                 # 접힌 반원의 반지름 — 닫힌 뚜껑이 주머니 바로 앞에 눕는다
L = math.pi * R                                                                 # 굽는 띠의 길이

def rrpoly(pts, r, n=10):
    out = []; k = len(pts)
    for i in range(k):
        p = Vector(pts[i]); a = Vector(pts[i - 1]); b = Vector(pts[(i + 1) % k])
        rr = min(r, (a - p).length * .45, (b - p).length * .45)
        p1 = p + (a - p).normalized() * rr; p2 = p + (b - p).normalized() * rr
        for j in range(n + 1):
            t = j / n; q = (1 - t) ** 2 * p1 + 2 * (1 - t) * t * p + t * t * p2; out.append((q.x, q.y))
    return out

def plate(poly, th, m, bev, loc=(0, 0, 0), parent=root, name='plate'):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new((x, th / 2, z)) for x, z in poly]
    fc = bm.faces.new(vs); fc.normal_update()
    if fc.normal.y < 0: fc.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[fc])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y -= th
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 8; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(50)
    for p_ in me.polygons: p_.use_smooth = True
    return put(o, m, parent)

# ── 뒷면 + 뚜껑 한 장 — 가로줄을 촘촘히 둔 판(굽는 띠에 마디가 있어야 둥글게 굽는다) ──
def half(z):                                                                    # 높이 z 에서의 반폭 — 접히는 띠까지는 온폭, 그 너머가 삼각형
    if z <= H / 2 + L: return W / 2
    k = (z - H / 2 - L) / FL; return max(.05, W / 2 * (1 - k))
CR = .14                                                                        # 아래 모서리 굴림
zs = [-H / 2 + i * .02 for i in range(int((H + L + FL) / .02) + 1)]
me = bpy.data.meshes.new('sheet'); bm = bmesh.new(); rows = []
for z in zs:
    hw = half(z)
    if z < -H / 2 + CR:                                                         # 아래 두 모서리 — 둥글게
        d = (-H / 2 + CR) - z; hw = W / 2 - CR + math.sqrt(max(0, CR * CR - d * d))
    rows.append([bm.verts.new((-hw + 2 * hw * i / 24, 0, z)) for i in range(25)])
for a, b in zip(rows, rows[1:]):
    for i in range(24): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
bm.to_mesh(me); bm.free()
sheet = bpy.data.objects.new('sheet', me); bpy.context.collection.objects.link(sheet)
sheet.parent = root; sheet.location = (0, YB, 0)
for p_ in me.polygons: p_.use_smooth = True
so = sheet.modifiers.new('so', 'SOLIDIFY'); so.thickness = TH; so.offset = 0
bv = sheet.modifiers.new('bv', 'BEVEL'); bv.width = .018; bv.segments = 5; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(50)
hinge = empty('hinge', (0, YB, H / 2), (0, 0, 0), root)
fold = sheet.modifiers.new('fold', 'SIMPLE_DEFORM'); fold.deform_method = 'BEND'; fold.deform_axis = 'X'; fold.origin = hinge
z0, z1 = zs[0], zs[-1]
fold.limits = ((H / 2 - z0) / (z1 - z0), (H / 2 + L - z0) / (z1 - z0))
fold.angle = -math.pi * float(os.environ.get('FOLD', '1'))
put(sheet, M['env'])
# 내역서 — 흰 종이 위 줄(첫 줄 파랑, 나머지 하늘)
doc = empty('doc', (0, (YB + YP) / 2, -.04), (0, 0, 0), root)
rbox((1.62, .02, 1.16), (0, 0, 0), M['mwhite'], .01, parent=doc)
for i, (z, w) in enumerate([(.36, .6), (.18, 1.16), (0, 1.16), (-.18, .84)]):
    rbox((w, .02, .085), (-.6 + w / 2, -.009, z), M['shell'] if i == 0 else M['sky'], .04, parent=doc)
# 앞 주머니 — 위가 V 로 파인 한 장
P = [(-W / 2, -H / 2), (W / 2, -H / 2), (W / 2, H / 2 - .05), (0, -.08), (-W / 2, H / 2 - .05)]
plate(rrpoly(P, .14), TH, M['env'], .018, loc=(0, YP, 0), name='pocket')
# 보내기 배지 — 파란 원판 위 흰 종이비행기. 닫힌 뚜껑 끝에 얹힌다
tipz = H / 2 - FL + .14                                                         # 닫힌 뚜껑 끝 조금 위
seal = empty('seal', (0, YB - 2 * R - TH / 2 - .065, tipz + .02), (0, 0, 0), root)
cyl(.3, .11, (0, 0, 0), M['shell'], bevel=.045, parent=seal)
pl = empty('plane', (-.01, -.06, -.005), (0, 0, 0), seal)
NO, TL, MD, BT = (.17, .15), (-.18, .01), (-.02, -.05), (.04, -.19)
plate(rrpoly([TL, NO, MD], .018), .025, M['mwhite'], .008, parent=pl, name='w1')
plate(rrpoly([MD, NO, BT], .018), .025, M['mpale'] if 'mpale' in M else M['sky'], .008, loc=(0, .004, 0), parent=pl, name='w2')
plate(rrpoly([MD, BT, (-.07, -.12)], .014), .02, M['sky'], .006, loc=(0, .01, 0), parent=pl, name='w3')
finish(sc, OUT, SAMPLES, target=(0, 0, 1.0))
