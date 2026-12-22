# ⑥ 근로계약서와 펜 — A4 서류 묶음(집게) · 제목 · 항목 표 · 조항 · 서명란. 펜이 서명을 그리고, 끝에 카카오 노랑 점
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/sign.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); f = font('Bold')
M['inkd'] = mat('inkd', '#1B2B4B', .7, 0, .3)                                  # 짙은 남색 글자 — 평면 무광
M['inkg'] = mat('inkg', '#7D8DA6', .7, 0, .3)                                  # 회색 글자
M['paper2'] = tex(mat('paper2', '#E8EEF6', .7, 0, .5, sss=.1), 'grain')        # 뒤 장 — 한 톤 낮게
M['cell'] = mat('cell', '#EAF1FB', .7, 0, .5)
M['skel'] = mat('skel', '#A9BAD2', .7, 0, .5)                                # 작은 글자 자리 — 스켈레톤
M['fold'] = tex(mat('fold', '#DCE6F3', .6, 0, .5), 'grain')                 # 접힌 귀퉁이 뒷면                                  # 항목 칸 바탕
root = empty('sign', (0, 0, 1.25), (math.radians(-28), 0, math.radians(-16)))   # 뒤로 살짝 누운 서류
W, H, C = 1.7, 2.34, .42                                                       # C: 접힌 귀퉁이 크기
import bmesh
def sheet(poly, y0, th, m, bev=.014, loc=(0, 0, 0), rot=(0, 0, 0)):
    """xz 평면 다각형을 y 방향으로 두께 th 만큼 세운 판(앞면 y0 - th/2)"""
    me = bpy.data.meshes.new('sheet'); bm = bmesh.new()
    vs = [bm.verts.new((x, y0 + th / 2, z)) for x, z in poly]
    fc = bm.faces.new(vs); fc.normal_update()
    if fc.normal.y < 0: fc.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[fc])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y -= th
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('sheet', me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 4; md.limit_method = 'ANGLE'
    for p_ in me.polygons: p_.use_smooth = True
    return put(o, m, parent=root)
x0, x1, z0, z1 = -W / 2, W / 2, -H / 2, H / 2
def F(z):
    """종이의 완만한 굴곡 — 가운데가 살짝 앞으로 부풀고 아래쪽이 조금 들린다"""
    t = (z - z0) / H
    return -.055 * math.sin(math.pi * t) - .025 * math.sin(2 * math.pi * t + .6)
def curled_sheet(m_front, m_back, th=.03, L=.5, R=.15, NX=90, NZ=124, curl=True, fz=None, y0=-.015, name='doc'):
    """앞 장 — 촘촘한 판의 오른쪽 위 귀퉁이를 원통에 감듯 앞으로 둥글게 말아 올린다(책장 넘김처럼)"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    n = (1 / math.sqrt(2), 1 / math.sqrt(2)); uc = (x1 + z1) / math.sqrt(2); u0 = uc - L
    grid = []
    for j in range(NZ + 1):
        row = []
        for i in range(NX + 1):
            x = x0 + W * i / NX; z = z0 + H * j / NZ; y = y0 + (fz or F)(z) + .006 * math.sin(math.pi * i / NX)
            u = (x * n[0] + z * n[1]) - u0
            if curl and u > 0:
                t = u / R; nu = u0 + R * math.sin(t); d = R * (1 - math.cos(t))
                x += n[0] * (nu - u0 - u); z += n[1] * (nu - u0 - u); y -= d
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(NZ):
        for i in range(NX):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bm.normal_update(); bm.faces.ensure_lookup_table()
    if bm.faces[0].normal.y > 0:
        for fc in bm.faces: fc.normal_flip()
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for p_ in me.polygons: p_.use_smooth = True
    sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = th; sd.offset = -1; sd.material_offset = 1; sd.material_offset_rim = 0
    o.data.materials.append(m_front); o.data.materials.append(m_back); o.parent = root
    return o
# 뒤 장 하나 — 살짝 비껴 깔림(말린 귀퉁이 아래로 모서리가 보인다)
def F2(z):
    """뒤 장 굴곡 — 앞 장과 결은 같되 조금 덜 휘고 위상이 어긋나 따로 놓인 종이처럼"""
    t = (z - z0) / H
    return -.035 * math.sin(math.pi * t) - .02 * math.sin(2 * math.pi * t + 1.4)
back = curled_sheet(M['paper2'], M['paper2'], th=.022, curl=False, fz=F2, y0=.035, name='back', NX=40, NZ=60)
back.location = (.08, 0, -.09); back.rotation_euler = (0, math.radians(-2.5), 0)
# 앞 장 — 오른쪽 위 귀퉁이가 둥글게 말려 올라간다
curled_sheet(M['paper'], M['fold'])
Y = -.0165                                                                       # 앞면 바로 위
# 제목 + 밑줄
text('근로계약서', .2, (-.12, Y - .001, .8), M['inkd'], f, parent=root)
rbox((1.36, .006, .022), (0, Y, .62), M['chip'], .005, parent=root)
# 항목 표 — 왼쪽 이름 칸 · 오른쪽 값 줄
rows = ['성명', '근무지', '계약기간', '임금']
for i, lab in enumerate(rows):
    z = .46 - i * .19
    rbox((.4, .006, .15), (-.46, Y, z), M['cell'], .02, parent=root)
    rbox(((.2, .14, .26, .12)[i], .006, .034), (-.46, Y - .006, z), M['skel'], .015, parent=root)   # 항목 이름 — 스켈레톤 막대
    rbox((.76 - (i % 2) * .22, .006, .035), (.24 - (i % 2) * .11, Y, z), M['line'], .015, parent=root)
    if i < len(rows) - 1:
        rbox((1.36, .004, .008), (0, Y, z - .095), M['line'], .003, parent=root)
# 조항 — 짧은 문단 두 개
for j, (w, z) in enumerate([(1.36, -.34), (1.36, -.4), (.9, -.46)]):
    rbox((w, .006, .026), (-(1.36 - w) / 2, Y, z), M['line'], .012, parent=root)
# 서명란
rbox((.14, .006, .032), (-.5, Y, -.72), M['skel'], .015, parent=root)            # '서명' — 스켈레톤 막대
rbox((.8, .006, .012), (.2, Y, -.72), M['inkg'], .005, parent=root)
# 서명 — 파란 곡선
pts = [(-.15, -.05, -.62), (0, -.05, -.45), (.12, -.05, -.66), (.24, -.05, -.5), (.34, -.05, -.64), (.48, -.05, -.55)]
curve_tube(pts, .018, M['deep'], parent=root)
sphere(.06, (.58, -.06, -.58), M['kakao'], scale=(1, .4, 1), parent=root)       # 카카오 서명 점
# 종이 위에 얹은 글자 · 칸 · 줄 · 서명을 굴곡 높이로 옮긴다
for o in list(root.children):
    if o is back or o.name.startswith('doc'): continue
    if o.type == 'CURVE':
        for sp in o.data.splines:
            for bp in sp.bezier_points:
                for v in (bp.co, bp.handle_left, bp.handle_right): v.y += F(v.z) - .004
    else:
        cz = o.location.z + (sum(c[2] for c in o.bound_box) / 8 if o.type == 'MESH' else 0)
        o.location.y += F(cz) - .004
# 펜 — 끝이 서명 끝에 닿고, 몸통은 오른쪽 위 앞으로 들려 있다(손에 쥔 각도)
from mathutils import Vector
TIP = Vector((.47, -.07 + F(-.56) - .004, -.56)); AX = Vector((.62, -.42, .66)).normalized()
pen = empty('pen', tuple(TIP + AX * .87), tuple(AX.to_track_quat('Z', 'Y').to_euler()), root)
cyl(.075, 1.3, (0, 0, 0), M['alu'], rot=(0, 0, 0), bevel=.02, parent=pen)
cyl(.082, .5, (0, 0, .5), M['lacquer'], rot=(0, 0, 0), bevel=.03, parent=pen)
cone(.075, .01, .22, (0, 0, -.76), M['deep'], rot=(math.pi, 0, 0), bevel=.005, parent=pen)
rbox((.03, .05, .38), (0, -.09, .5), M['alu'], .014, parent=pen)                 # 클립
finish(sc, OUT, SAMPLES, target=(.1, 0, 1.2))
