# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 근로자 머리 셋(안전모 · 짧은 머리 · 안경)이 차례로 나타나고,
#   얼굴 둘레 스캔 모서리가 조여 들고 스캔 선이 위에서 아래로 훑은 뒤 체크 배지가 붙는다.
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
# 만드는 법 — 도형을 붙이지 않고 깎는다.
#   머리는 구 하나를 방향마다 반지름을 바꿔 빚는다(두개골 · 턱선 · 코 · 볼 · 귀 · 눈두덩이 모두 같은 면).
#   눈썹 · 입은 그 면에 칠한 값(정점 속성)으로 색을 바꾸고 살짝 돋우거나 판다 — 얹은 조각이 아니다.
#   머리카락 · 안전모는 머리 면을 그대로 띄운 껍질이라 머리에 꼭 맞는다(머리 반지름 + 두께).
import bpy, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()

# ── 재질 — 브로슈어 클레이처럼 매끈한 반광. 블루 모노톤 + 푸른 흰색 ──
def skin_mat(name, col, brow_col, mouth_col='#17377F'):
    """피부 — 눈썹 · 입은 정점 속성(brow · mouth)으로 같은 면 위에 칠한다"""
    m = mat(name, col, .42, .35, .18, sss=.3)
    nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bs.inputs['Subsurface Radius'].default_value = (.5, .7, 1.0); bs.inputs['Subsurface Scale'].default_value = .04
    base = bs.inputs['Base Color'].default_value[:]; out = None; rough = None
    for attr, c, r in (('brow', brow_col, .45), ('mouth', mouth_col, .3)):
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
        mr.inputs['From Min'].default_value = .35; mr.inputs['From Max'].default_value = .65
        nt.links.new(a.outputs['Fac'], mr.inputs['Value'])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        if out: nt.links.new(out, mx.inputs['A'])
        else: mx.inputs['A'].default_value = base
        mx.inputs['B'].default_value = hexc(c); nt.links.new(mr.outputs['Result'], mx.inputs['Factor'])
        out = mx.outputs['Result']
        mr2 = nt.nodes.new('ShaderNodeMix'); mr2.data_type = 'FLOAT'
        if rough: nt.links.new(rough, mr2.inputs['A'])
        else: mr2.inputs['A'].default_value = .42
        mr2.inputs['B'].default_value = r; nt.links.new(mr.outputs['Result'], mr2.inputs['Factor']); rough = mr2.outputs['Result']
    nt.links.new(out, bs.inputs['Base Color']); nt.links.new(rough, bs.inputs['Roughness'])
    return m

M['skin0'] = skin_mat('skin0', '#E9F0FA', '#24489A')
M['skin1'] = skin_mat('skin1', '#E3ECF9', '#1D3F8E')
M['skin2'] = skin_mat('skin2', '#EAF1FB', '#3B6CC9')
M['eye'] = mat('eye', '#0C2560', .12, 1, .04)                                    # 눈 — 짙은 남색 유리알, 반사광 한 점
M['hair1'] = mat('hair1', '#16398C', .4, .5, .18)                                # 짧은 머리 — 진한 코발트
M['hair2'] = mat('hair2', '#4E86E2', .42, .4, .2)                                # 옆가르마 — 밝은 블루
M['hat'] = mat('hat', '#1E5BD6', .16, 1, .04)                                     # 안전모 — 광택 래커(학사모 레퍼런스)
M['frame'] = mat('frame', '#163E99', .2, 1, .05)                                  # 안경테
M['lens'] = glass('lens', '#DCEBFF', .04)
M['br'] = mat('br', '#8DBDF0', .24, 1, .06)                                       # 스캔 모서리 — 하늘색 광택

root = empty('cyc_face', (0, 0, 1.05), (0, 0, math.radians(24)))   # 얼굴이 카메라를 거의 정면으로 보게

# ── 머리 형태 — 방향 d(단위 벡터, -y 가 얼굴 앞)마다 반지름 ──
def G(u, v, cu, cv, su, sv):
    return np.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2))
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def head_r(d, P, ears=True, face=True):
    x, y, z = d[..., 0], d[..., 1], d[..., 2]
    jaw = 1 - P['jaw'] * sstep(.05, -.85, z) ** 1.2                              # 아래로 갈수록 턱이 좁아진다
    a = P['w'] * jaw
    b = np.where(y < 0, P['df'] * (1 - .12 * sstep(0, -.9, z)), P['db'])          # 앞은 납작 · 뒤통수는 둥글게
    c = np.where(z > 0, P['h'], P['hl'])
    r = 1 / np.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2)
    if face:
        fr = sstep(-.25, -.6, y)                                                  # 얼굴 앞쪽만
        ex, ez = P['eye_x'], P['eye_z']
        r = r + fr * (P['nose'] * G(x, z, 0, -.2, .1, .12)                        # 코끝
                      + .012 * G(x, z, 0, -.06, .07, .2)                          # 콧대
                      + .028 * (G(x, z, .42, -.34, .2, .15) + G(x, z, -.42, -.34, .2, .15))   # 볼
                      + .01 * (G(x, z, ex, .2, .2, .07) + G(x, z, -ex, .2, .2, .07))           # 눈두덩이
                      - .016 * (G(x, z, ex, ez, .13, .13) + G(x, z, -ex, ez, .13, .13))        # 눈자리
                      + .012 * G(x, z, 0, -.82, .25, .12))                        # 턱끝
        r = r + fr * P['brow_up'] * brow_mask(x, z, P)                            # 눈썹 — 살짝 돋운다
        r = r - fr * .012 * mouth_mask(x, z, P)                                   # 입 — 살짝 판다
    if ears:
        side = sstep(.7, .95, np.abs(x))
        r = r + side * (.085 * G(y, z, .05, -.02, .14, .2) - .03 * G(y, z, .05, -.02, .055, .1))   # 귀 — 가운데 오목
    return r

def brow_mask(x, z, P):
    m = 0
    for s in (-1, 1):
        u = (x - s * P['eye_x']) * s                                              # 바깥쪽이 +
        zc = P['eye_z'] + .2 + P['brow_tilt'] * u - 1.2 * u * u
        m = m + np.exp(-((z - zc) / P['brow_th']) ** 2) * sstep(.14, .1, np.abs(u))
    return np.clip(m, 0, 1)

def mouth_mask(x, z, P):
    # 웃는 입 — 위는 거의 곧은 선, 아래는 둥근 반달
    W = P['mouth_w']; zt = P['mouth_z'] + 1.1 * x * x
    zb = zt - P['mouth_h'] * np.sqrt(np.clip(1 - (x / W) ** 2, 0, 1))
    k = .02
    inside = sstep(-k, k, zt - z) * sstep(-k, k, z - zb) * sstep(W + .01, W - .03, np.abs(x))
    return inside

def grid_mesh(name, P3, close_top=False, close_bot=False, attrs=None, wrap=True):
    """P3 (행, 열, 3) 격자 → 메시. 열은 둘레로 이어진다. 첫 · 끝 행을 한 점으로 닫을 수 있다"""
    R, C, _ = P3.shape; verts = P3.reshape(-1, 3).tolist(); faces = []
    cn = C if wrap else C - 1
    for i in range(R - 1):
        for j in range(cn):
            a = i * C + j; b = i * C + (j + 1) % C
            faces.append((a, b, b + C, a + C))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    me.validate(); me.update()
    if attrs:
        for k, v in attrs.items():
            at = me.attributes.new(k, 'FLOAT', 'POINT'); at.data.foreach_set('value', v.reshape(-1).astype(np.float32))
    if close_top or close_bot:
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    return o

NA, NE = 384, 224
az = np.linspace(-math.pi, math.pi, NA, endpoint=False)                         # 0 = 앞(-y)
el = np.linspace(math.pi / 2, -math.pi / 2, NE)
AZ, EL = np.meshgrid(az, el)
D = np.stack([np.sin(AZ) * np.cos(EL), -np.cos(AZ) * np.cos(EL), np.sin(EL)], -1)

def head(name, P, parent):
    r = head_r(D, P)
    x, z = D[..., 0], D[..., 2]; fr = sstep(-.25, -.6, D[..., 1])
    o = grid_mesh(name, D * r[..., None], True, True,
                  {'brow': brow_mask(x, z, P) * fr, 'mouth': mouth_mask(x, z, P) * fr})
    put(o, P['skin'], parent)
    for s in (-1, 1):                                                            # 눈 — 눈자리에 반쯤 묻힌 유리알
        dd = np.array([s * P['eye_x'], 0, P['eye_z']]); dd[1] = -math.sqrt(1 - dd[0] ** 2 - dd[2] ** 2)
        rr = float(head_r(dd[None], P)[0])
        e = empty('eye', tuple(dd * (rr - .012)), (0, 0, -math.atan2(dd[0], -dd[1])), parent)
        er = P['eye_r']
        sphere(er, (0, 0, 0), M['eye'], scale=(.74, .42, 1.0), parent=e)
        sphere(er * .19, (er * .16, -er * .44, er * .3), M['ink'], scale=(1, .45, 1), parent=e)   # 눈 반짝 — 한 점
    return r

def hair(name, P, H, m, parent):
    """머리 면 위로 두께만큼 띄운 껍질 — 머리선 안쪽만 두께가 있고 바깥은 머리 속으로 숨는다"""
    x, y, z = D[..., 0], D[..., 1], D[..., 2]
    a = np.degrees(np.abs(AZ))
    hz = np.interp(a, H['az'], H['hz'])                                          # 방향마다 머리선 높이
    if 'part' in H: hz = hz + H['part'](x, y, z)
    if 'lock' in H: hz = hz - H['lock'](AZ) * sstep(70, 40, a)                       # 앞머리 끝이 몇 가닥으로 내려온다
    s = sstep(-.015, .025, z - hz)
    T = (H['T'](x, y, z) + .015 * sstep(-.2, -.6, y)) * s - .02 * (1 - s)         # 앞머리 끝은 조금 두툼하게
    if 'groove' in H: T = T - H['groove'](x, y, z) * s
    r = head_r(D, P, ears=False, face=False) + T
    keep = s > .001
    o = grid_mesh(name, D * r[..., None], True, True)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    kv = keep.reshape(-1)
    dead = [f for f in bm.faces if not any(kv[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    return put(o, m, parent)

# ── 사람 셋 ──
BASE = dict(w=.42, df=.4, db=.43, h=.47, hl=.45, jaw=.06, brow_up=.007, brow_tilt=.05, brow_th=.032,
            eye_x=.33, eye_z=-.04, eye_r=.06, nose=.035, mouth_z=-.37, mouth_w=.26, mouth_h=.16)

# ① 안전모 — 둥근 얼굴, 활짝 웃음
P0 = dict(BASE, skin=M['skin0'], jaw=.04, mouth_w=.3, mouth_h=.22, brow_tilt=-.1, eye_z=-.08)
f0 = empty('face0', (0, 0, 0), (0, 0, 0), root)
head('head0', P0, f0)

def hard_hat(name, P, parent, tilt=-13, off=.05):
    """안전모 — 머리 윗면을 띄운 둥근 갓 + 가운데 등줄 + 앞이 긴 챙. 둘레마다 단면을 이어 만든다"""
    tr = math.radians(tilt); ct, st = math.cos(tr), math.sin(tr)
    def toh(v):  # 기운 틀 → 머리 틀 (x 축 회전)
        return np.stack([v[..., 0], v[..., 1] * ct - v[..., 2] * st, v[..., 1] * st + v[..., 2] * ct], -1)
    NA2 = 192; azs = np.linspace(-math.pi, math.pi, NA2, endpoint=False)
    els = np.radians(np.linspace(90, 12, 46))
    A, E = np.meshgrid(azs, els)
    d = toh(np.stack([np.sin(A) * np.cos(E), -np.cos(A) * np.cos(E), np.sin(E)], -1))
    lx = np.sin(A) * np.cos(E)                                                    # 기운 틀에서 옆 방향
    ridge = .028 * np.exp(-(lx / .075) ** 2) * sstep(.25, .6, np.sin(E))          # 가운데 등줄
    side = .012 * (np.exp(-((np.abs(lx) - .3) / .05) ** 2)) * sstep(.4, .75, np.sin(E))   # 등줄 옆 작은 골
    dome = d * (head_r(d, P, ears=False, face=False) + off + ridge + side)[..., None]
    # 챙 — 테두리에서 바깥으로. 앞(az≈0)이 길고 옆 · 뒤는 짧다
    rim = dome[-1]; fwd = np.maximum(np.cos(azs), 0) ** 1.6
    w = .045 + .12 * fwd; th = .028
    out = toh(np.stack([np.sin(azs), -np.cos(azs), np.zeros_like(azs)], -1))
    up = toh(np.array([0., 0., 1.]))[None]
    rows = [dome[i] for i in range(len(els))]
    for t in np.linspace(.15, 1, 8):
        rows.append(rim + out * (w * t)[:, None] - up * (.035 * fwd * t * t + .012 * t)[:, None])
    tip = rows[-1]
    for k in np.linspace(.25, .75, 3):                                            # 챙 끝을 둥글게
        a_ = math.pi * k
        rows.append(tip + out * (th * .5 * math.sin(a_)) - up * (th * .5 * (1 - math.cos(a_))))
    for t in np.linspace(1, 0, 8):
        rows.append(rim + out * (w * t)[:, None] - up * (.035 * fwd * t * t + .012 * t + th)[:, None])
    rows.append(rim - out * .06 - up * th)                                        # 안쪽으로 접어 머리 속에 숨긴다
    G3 = np.stack(rows, 0)
    for _ in range(2):                                                            # 모서리를 둥글게 — 단면을 한 번 더 고르게
        G3[1:-1] = .25 * G3[:-2] + .5 * G3[1:-1] + .25 * G3[2:]
    o = grid_mesh(name, G3, True, False)
    return put(o, M['hat'], parent)
hard_hat('hat0', P0, f0)

# ② 짧은 머리 — 갸름한 턱, 짙은 짧은 머리
P1 = dict(BASE, skin=M['skin1'], w=.4, jaw=.17, h=.48, brow_th=.04, brow_tilt=.2, mouth_w=.22, mouth_h=.12, eye_r=.058)
f1 = empty('face1', (0, 0, 0), (0, 0, 0), root)
head('head1', P1, f1)
H1 = dict(lock=lambda A: .045 * (.5 + .5 * np.cos(A * 7 + .3)) ** 2, az=[0, 12, 30, 50, 66, 76, 84, 100, 125, 180], hz=[.5, .53, .5, .42, .3, .02, .28, .3, -.05, -.42],
          T=lambda x, y, z: .012 + .07 * sstep(.15, .95, z) + .085 * G(x, z, .12, .66, .42, .26) * sstep(.3, -.3, y)   # 앞쪽 위로 솟은 앞머리
                            + .022 * (G(x, y, -.25, -.35, .16, .2) + G(x, y, .12, -.45, .16, .18) + G(x, y, .38, -.2, .15, .2)) * sstep(.5, .85, z),   # 정수리 쪽 머리 뭉치
          groove=lambda x, y, z: .01 * (.5 + .5 * np.sin(np.arctan2(x, z) * 11 + 2 * np.sin(y * 3))) ** 2 * sstep(.3, .8, z))
hair('hair1', P1, H1, M['hair1'], f1)

# ③ 안경 · 옆가르마 — 넓은 얼굴, 밝은 머리, 둥근 사각 안경
P2 = dict(BASE, skin=M['skin2'], w=.43, jaw=.05, hl=.44, brow_tilt=0, mouth_w=.25, mouth_h=.16, eye_r=.055)
f2 = empty('face2', (0, 0, 0), (0, 0, 0), root)
head('head2', P2, f2)
def part2(x, y, z):   # 앞머리가 이마를 비스듬히 덮는다 — 오른쪽(x+)은 낮게, 가르마 쪽(x-)은 높게
    return np.where(y < 0, (-.3 * x + .08 * x * x - .02) * sstep(-.2, -.6, y), 0)
H2 = dict(az=[0, 30, 50, 66, 76, 84, 100, 125, 180], hz=[.5, .48, .42, .3, .02, .28, .28, -.08, -.45], part=part2, lock=lambda A: .04 * (.5 + .5 * np.cos(A * 5 - .8)) ** 2,
          T=lambda x, y, z: .012 + .07 * sstep(.1, .9, z) + .09 * G(x, z, .22, .56, .4, .25) * sstep(.3, -.3, y)   # 가르마 반대쪽으로 넘긴 볼륨
                            - .04 * np.exp(-((x + .28) / .05) ** 2) * sstep(.4, .7, z) * (y < .3),   # 가르마 골
          groove=lambda x, y, z: .011 * (.5 + .5 * np.sin((x - .3 * y) * 16 + 1.5 * np.sin(z * 4))) ** 2 * sstep(.2, .7, z))
hair('hair2', P2, H2, M['hair2'], f2)

def onface(P, x, z, lift):
    d = np.array([x, 0., z]); d[1] = -math.sqrt(max(1e-6, 1 - x * x - z * z))
    return tuple(d * (float(head_r(d[None], P)[0]) + lift))
def glasses(P, parent):
    for s in (-1, 1):
        cx, cz, hw, hh, cr = s * P['eye_x'], P['eye_z'] + .01, .19, .15, .12
        pts = []
        for k in range(48):                                                       # 둥근 사각 테
            t = k / 48 * 2 * math.pi; c, sn = math.cos(t), math.sin(t)
            px = min(abs(c) * 9, 1) * (hw - cr) * np.sign(c) + cr * c
            pz = min(abs(sn) * 9, 1) * (hh - cr) * np.sign(sn) + cr * sn
            pts.append(onface(P, cx + px, cz + pz, .05))
        cu = bpy.data.curves.new('rimc', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .011; cu.bevel_resolution = 6
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for p, co in zip(sp.points, pts): p.co = (*co, 1)
        sp.use_cyclic_u = True
        o = bpy.data.objects.new('rim', cu); sc.collection.objects.link(o); put(o, M['frame'], parent)
        # 렌즈 — 테 안쪽 얇은 유리
        import bmesh
        bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]; bm.faces.new(vs)
        me = bpy.data.meshes.new('lens'); bm.to_mesh(me); bm.free()
        lo = bpy.data.objects.new('lens', me); sc.collection.objects.link(lo); put(lo, M['lens'], parent)
        sol = lo.modifiers.new('so', 'SOLIDIFY'); sol.thickness = .006
        # 다리 — 테 바깥에서 귀까지
        ex = s * (P['eye_x'] + .19)
        p0 = onface(P, ex, P['eye_z'] + .05, .05)
        legs = [p0]
        for a_ in (55, 68, 80, 90):
            dd = np.array([s * math.sin(math.radians(a_)) * math.cos(.08), -math.cos(math.radians(a_)) * math.cos(.08), math.sin(.08)])
            legs.append(tuple(dd * (float(head_r(dd[None], P, ears=False)[0]) + .045 - (a_ - 55) / 35 * .03)))
        curve_tube(legs, .009, M['frame'], parent=parent)
    curve_tube([onface(P, -.14, .04, .05), onface(P, 0, .07, .055), onface(P, .14, .04, .05)], .009, M['frame'], parent=parent)   # 다리 사이
glasses(P2, f2)

# ── 스캔 모서리 넷 — 얼굴 앞 공중, 둥근 ㄱ자 막대 ──
Y = -.28                                                                        # 머리 한가운데 가까이 — 카메라가 돌아도 모서리가 머리와 어긋나지 않게
BX, BZ, L, R0 = .58, .6, .22, .07
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * BX - .03, Y, sz * BZ + (.13 if sz > 0 else .04)), (0, 0, 0), root)   # 위에서 내려다보므로 위 모서리를 조금 더 올린다
    # 가로 끝(-sx L,0) → 둥근 모서리(중심 (-sx R0, -sz R0)) → 세로 끝(0,-sz L)
    pts = [(-sx * L, 0, 0)] + [(-sx * R0 + sx * R0 * math.sin(k / 8 * math.pi / 2), 0, -sz * R0 + sz * R0 * math.cos(k / 8 * math.pi / 2)) for k in range(9)] + [(0, 0, -sz * L)]
    cu = bpy.data.curves.new('brc', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .028; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts): p.co = (*co, 1)
    o = bpy.data.objects.new('br', cu); sc.collection.objects.link(o); put(o, M['br'], e)
    for end in (pts[0], pts[-1]): sphere(.028, end, M['br'], parent=e)            # 끝을 둥글게
# 스캔 선 — 얼굴 앞을 위에서 아래로 훑는 빛 막대
sl = empty('scan', (0, -.56, .5), (0, 0, 0), root)
rbox((1.06, .022, .022), (0, 0, 0), glow('scanglow', '#8FC0FF', 4.), .0109, parent=sl)
# 체크 배지 — 오른쪽 아래
b = empty('badge', (.6, -.78, -.46), (math.radians(8), 0, 0), root)
cyl(.24, .12, (0, 0, 0), M['hat'], bevel=.05, parent=b)
check(.24, (0, -.062, -.01), M['ink'], thick=.005, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, .95))
