# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 근로자 머리 셋(안전모 · 짧은 머리 · 안경)이 차례로 나타나고,
#   얼굴 둘레 스캔 모서리가 조여 들고 스캔 선이 위에서 아래로 훑은 뒤 체크 배지가 붙는다.
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
# 스타일 — 같은 화면 히어로 캐릭터(images/face-attendance/terminal/cam-face.webp)와 같은 영화에서 나온 사람처럼.
#   따뜻한 살구빛 피부(블루 규칙의 유일한 예외) · 작고 까만 세로 타원 눈 + 반짝 한 점 · 굵고 둥근 갈색 눈썹 ·
#   둥근 코 · 가는 선 미소 · 볼 홍조 · 큰 C 자 귀. 옷 · 안전모 · 안경테는 블루 계열.
# 만드는 법 — 도형을 붙이지 않고 깎는다.
#   머리는 구 하나를 방향마다 반지름을 바꿔 빚는다(두개골 · 턱선 · 코 · 볼 · 귀 모두 같은 면).
#   눈썹 · 입 · 홍조는 방향(경도 · 위도) 그대로 그린 고해상도 무늬 그림을 같은 면에 입힌다 — 선이 또렷하다.
#   머리카락 · 안전모는 머리 면을 그대로 띄운 껍질이라 머리에 꼭 맞는다(머리 반지름 + 두께).
import bpy, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()

def G(u, v, cu, cv, su, sv):
    return np.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2))
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ── 머리 형태 — 방향 d(단위 벡터, -y 가 얼굴 앞)마다 반지름 ──
def head_r(d, P, ears=True, face=True):
    x, y, z = d[..., 0], d[..., 1], d[..., 2]
    jaw = 1 - P['jaw'] * sstep(-.25, -1.05, z) ** 1.6                              # 아래로 갈수록 턱이 좁아진다(둥근 U 자)
    a = P['w'] * jaw * (1 + P['cheek'] * G(z, 0, -.45, 0, .3, 1))                 # 아랫볼이 통통하게
    b = np.where(y < 0, P['df'], P['db'])                                        # 앞은 납작 · 뒤통수는 둥글게
    c = np.where(z > 0, P['h'], P['hl'])
    r = 1 / np.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2)
    if face:
        fr = sstep(-.2, -.6, y)                                                   # 얼굴 앞쪽만
        ex, ez, nz = P['eye_x'], P['eye_z'], P['nose_z']
        r = r + fr * (P['nose'] * G(x, z, 0, nz, .12, .1)                        # 둥근 코끝
                      + .3 * P['nose'] * G(x, z, 0, nz + .12, .06, .13)            # 콧대 — 아주 낮게
                      + .2 * P['nose'] * (G(x, z, .1, nz - .03, .06, .06) + G(x, z, -.1, nz - .03, .06, .06))   # 콧방울
                      + .025 * (G(x, z, .42, nz - .14, .2, .18) + G(x, z, -.42, nz - .14, .2, .18))   # 볼
                      + .01 * (G(x, z, ex, P['brow_z'] - .04, .2, .1) + G(x, z, -ex, P['brow_z'] - .04, .2, .1))   # 눈두덩이
                      - .012 * (G(x, z, ex, ez, .11, .14) + G(x, z, -ex, ez, .11, .14))     # 눈자리
                      - .006 * G(x, z, 0, P['mouth_z'] - .1, .16, .05)            # 아랫입술 밑 오목
                      + .01 * G(x, z, 0, P['mouth_z'] - .24, .2, .1))             # 턱끝
        r = r + fr * .005 * brow_mask(x, z, P)                                    # 눈썹 — 살짝 돋운다
        r = r - fr * .004 * mouth_mask(x, z, P)                                   # 입 — 살짝 판다
    if ears:
        side = sstep(.72, .95, np.abs(x)); ez = P['ear_z']
        e1 = ((y - .05) / .115) ** 2 + ((z - ez) / .2) ** 2
        e2 = ((y - .07) / .06) ** 2 + ((z - ez - .01) / .12) ** 2
        r = r + side * P['ear'] * (sstep(1.15, .45, e1) ** .7                     # 귀 — 가장자리가 또렷한 큰 C 자
                                   - .45 * sstep(1.1, .2, e2))                    # 가운데 오목
    return r

def brow_mask(x, z, P):
    m = 0
    for s in (-1, 1):
        u = (x - s * P['eye_x']) * s                                              # 바깥쪽이 +
        zc = P['brow_z'] + P['brow_tilt'] * u - P['brow_arch'] * u * u
        hw = P['brow_w']; th = P['brow_th'] * (1 - .35 * sstep(-hw, hw, u)) * np.clip(1 - (u / hw) ** 4, 0, 1) ** .5   # 콩 모양 — 안쪽이 굵고 끝은 둥글게
        m = m + sstep(.004, -.004, np.abs(z - zc) - th) * (np.abs(u) < hw)
    return np.clip(m, 0, 1)

def mouth_mask(x, z, P):
    # 가는 선 미소 — 양 끝이 살짝 올라간 곡선. 가운데가 굵고 끝으로 가늘어진다
    W = P['mouth_w']; u = np.clip(np.abs(x) / W, 0, 1.2)
    zc = P['mouth_z'] + P['smile'] * u * u
    th = P['mouth_th'] * np.sqrt(np.clip(1 - u ** 2, 0, 1)) ** .6
    return sstep(.003, -.003, np.abs(z - zc) - th) * (np.abs(x) < W)

def blush_mask(x, z, P):
    return P['blush'] * (G(x, z, .44, P['nose_z'] - .12, .15, .11) + G(x, z, -.44, P['nose_z'] - .12, .15, .11))

# 방향 격자 — 메시와 무늬 그림이 같은 (경도, 위도)를 쓴다
NA, NE = 384, 224
az = np.linspace(-math.pi, math.pi, NA, endpoint=False)                         # 0 = 앞(-y)
el = np.linspace(math.pi / 2, -math.pi / 2, NE)
def dirs(A, E):
    return np.stack([np.sin(A) * np.cos(E), -np.cos(A) * np.cos(E), np.sin(E)], -1)
AZ, EL = np.meshgrid(az, el); D = dirs(AZ, EL)

def grid_mesh(name, P3, close=False, wrap=True, uv=False):
    """P3 (행, 열, 3) 격자 → 메시. 열은 둘레로 이어진다. uv=True 면 (경도, 위도) 그대로 UV"""
    R, C, _ = P3.shape; verts = P3.reshape(-1, 3).tolist(); faces = []; uvs = []
    cn = C if wrap else C - 1
    for i in range(R - 1):
        for j in range(cn):
            a = i * C + j; b = i * C + (j + 1) % C
            faces.append((a, b, b + C, a + C))
            if uv:
                u0, u1 = j / C, (j + 1) / C; v0, v1 = 1 - i / (R - 1), 1 - (i + 1) / (R - 1)
                uvs += [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    if uv:
        ul = me.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv', np.array(uvs, np.float32).reshape(-1))
    me.validate(); me.update()
    if close:
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    return o

def face_map(name, P, res=(2048, 1024)):
    """눈썹(R) · 입(G) · 홍조(B) 무늬 — 앞쪽 반구만 그린다(뒤는 0)"""
    W, H = res
    u = (np.arange(W) + .5) / W; v = (np.arange(H) + .5) / H
    A = u * 2 * math.pi - math.pi; E = v * math.pi - math.pi / 2                  # 그림 0 행 = 아래(v=0)
    AA, EE = np.meshgrid(A, E); d = dirs(AA, EE); x, y, z = d[..., 0], d[..., 1], d[..., 2]
    fr = sstep(-.2, -.6, y)
    img = np.zeros((H, W, 4), np.float32); img[..., 3] = 1
    img[..., 0] = brow_mask(x, z, P) * fr; img[..., 1] = mouth_mask(x, z, P) * fr; img[..., 2] = np.clip(blush_mask(x, z, P), 0, 1) * fr
    im = bpy.data.images.new(name, W, H, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(img.reshape(-1)); im.pack()
    return im

# ── 재질 ──
def skin_mat(name, col, P):
    """피부 — 따뜻한 살구빛, 속빛(서브서피스). 눈썹 · 입 · 홍조는 무늬 그림으로 같은 면에 칠한다"""
    m = mat(name, col, .5, .12, .3, sss=.35)
    nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bs.inputs['Subsurface Radius'].default_value = (1.0, .45, .25); bs.inputs['Subsurface Scale'].default_value = .05
    bs.inputs['Specular IOR Level'].default_value = .4
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = face_map(name + '_map', P); tx.interpolation = 'Cubic'
    sp = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(tx.outputs['Color'], sp.inputs['Color'])
    out = None; rough = None
    for ch, c, r in (('Blue', P['blush_col'], .5), ('Red', P['brow_col'], .7), ('Green', P['mouth_col'], .4)):
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        if out: nt.links.new(out, mx.inputs['A'])
        else: mx.inputs['A'].default_value = hexc(col)
        mx.inputs['B'].default_value = hexc(c); nt.links.new(sp.outputs[ch], mx.inputs['Factor']); out = mx.outputs['Result']
        mr = nt.nodes.new('ShaderNodeMix'); mr.data_type = 'FLOAT'
        if rough: nt.links.new(rough, mr.inputs['A'])
        else: mr.inputs['A'].default_value = .5
        mr.inputs['B'].default_value = r; nt.links.new(sp.outputs[ch], mr.inputs['Factor']); rough = mr.outputs['Result']
    nt.links.new(out, bs.inputs['Base Color']); nt.links.new(rough, bs.inputs['Roughness'])
    return m

M['eye'] = mat('eye', '#2A1913', .18, 1, .03)                                    # 눈 — 짙은 고동 유리알
M['spark'] = glow('spark', '#FFFFFF', 1.2)                                       # 눈 반짝 — 한 점
M['hair'] = mat('hair', '#3B2820', .58, .12, .35, sss=.05)                                   # 짙은 갈색 머리
M['hair2'] = mat('hair2', '#4A3226', .56, .12, .35, sss=.05)
M['hat'] = mat('hat', '#9CC7F1', .36, .35, .22)                                   # 안전모 — 하늘색 새틴(히어로와 같은 색)
M['strap'] = mat('strap', '#363D4C', .55, 0, .5)                                  # 턱끈 — 짙은 회남색
M['polo'] = mat('polo', '#2F5FD3', .62, 0, .5, sss=.05)                           # 카라 — 코발트 블루 면
M['frame'] = mat('frame', '#1F3F8F', .22, 1, .05)                                 # 안경테 — 짙은 블루
M['lens'] = glass('lens', '#EAF3FF', .03)
M['br'] = mat('br', '#8DBDF0', .24, 1, .06)                                       # 스캔 모서리 — 하늘색 광택
M['badge'] = mat('badge', '#1E5BD6', .2, 1, .04)

TILT = math.radians(-16)                                                         # 고개를 살짝 들어 위에서 보는 카메라와 눈을 맞춘다
root = empty('cyc_face', (0, 0, 1.05), (0, 0, math.radians(24)))   # 얼굴이 카메라를 거의 정면으로 보게

def onhead(P, x, z, lift, back=False, ears=False):
    d = np.array([x, 0., z]); d[1] = math.sqrt(max(1e-6, 1 - x * x - z * z)) * (1 if back else -1)
    return tuple(d * (float(head_r(d[None], P, ears=ears)[0]) + lift))

def head(name, P, parent):
    o = grid_mesh(name, D * head_r(D, P)[..., None], True, uv=True)
    put(o, P['skin'], parent)
    for s in (-1, 1):                                                            # 눈 — 눈자리에 반쯤 묻힌 세로 타원 유리알
        dd = np.array([s * P['eye_x'], 0, P['eye_z']]); dd[1] = -math.sqrt(1 - dd[0] ** 2 - dd[2] ** 2)
        rr = float(head_r(dd[None], P)[0])
        e = empty('eye', tuple(dd * (rr - .006)), (-math.asin(dd[2]) * .6, 0, -math.atan2(dd[0], -dd[1]) * .8), parent)
        er = P['eye_r']
        sphere(er, (0, 0, 0), M['eye'], scale=(.68, .4, 1.0), parent=e)
        sphere(er * .16, (er * .2, -er * .38, er * .4), M['spark'], scale=(1, .4, 1), parent=e)
    # 목 — 머리 밑에서 깔끔하게 끝나 카라 속으로 들어간다
    nk = bpy.data.meshes.new('neck'); import bmesh
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=P['neck'] * 1.04, radius2=P['neck'] * .94, depth=.3)
    bm.to_mesh(nk); bm.free(); no = bpy.data.objects.new('neck', nk); sc.collection.objects.link(no)
    no.location = (0, .04, -P['hl'] * .78 - .05); smooth(no, 0); put(no, P['skin'], parent)

def collar(P, parent, z0):
    """폴로 카라 — 목 둘레 띠 + 바깥으로 접힌 깃. 앞 가운데는 V 로 벌어진다. 몸통은 없다"""
    n = P['neck']; NA2 = 120
    A = np.linspace(math.radians(22), math.radians(338), NA2)                   # 앞(0)을 비운다
    prof = [(n + .008, -.05), (n + .012, .015), (n + .026, .04), (n + .05, .03), (n + .075, -.0), (n + .095, -.04)]   # 띠 → 접힌 깃
    rows = []
    for (rr, zz) in prof:
        fr = np.cos(A) ** 2 * (np.cos(A) > 0)                                    # 앞쪽 깃 끝이 더 넓고 뾰족하게
        rx = rr + fr * (rr - n) * .5; zz2 = zz - fr * .035 * (rr > n + .04)
        rows.append(np.stack([np.sin(A) * rx, -np.cos(A) * rx, np.full_like(A, z0) + zz2], -1))
    G3 = np.stack(rows, 0)
    o = grid_mesh('collar', G3, wrap=False); put(o, M['polo'], parent)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .018; so.offset = 0
    sd = o.modifiers.new('sd', 'SUBSURF'); sd.levels = sd.render_levels = 1
    return o

def hair(name, P, H, m, parent):
    """머리 면 위로 두께만큼 띄운 껍질 — 머리선 안쪽만 두께가 있고 바깥은 머리 속으로 숨는다"""
    x, y, z = D[..., 0], D[..., 1], D[..., 2]
    a = np.degrees(np.abs(AZ))
    hz = np.interp(a, H['az'], H['hz'])                                          # 방향마다 머리선 높이
    if 'part' in H: hz = hz + H['part'](x, y, z)
    if 'lock' in H: hz = hz - H['lock'](x, z)
    s = sstep(-.02, .03, z - hz)
    T = (H['T'](x, y, z) + .012 * sstep(-.2, -.6, y)) * s - .02 * (1 - s)
    if 'groove' in H: T = T - H['groove'](x, y, z) * s
    r = head_r(D, P, ears=False, face=False) + T
    keep = s > .001
    o = grid_mesh(name, D * r[..., None], True)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    kv = keep.reshape(-1)
    dead = [f for f in bm.faces if not any(kv[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    return put(o, m, parent)

def hard_hat(name, P, parent, tilt=-15, off=.1, rim_el=12):
    """안전모 — 머리 윗면을 띄운 둥근 갓 + 가운데 등줄 + 앞이 긴 챙. 둘레마다 단면을 이어 만든다"""
    tr = math.radians(tilt); ct, st = math.cos(tr), math.sin(tr)
    def toh(v):
        return np.stack([v[..., 0], v[..., 1] * ct - v[..., 2] * st, v[..., 1] * st + v[..., 2] * ct], -1)
    NA2 = 192; azs = np.linspace(-math.pi, math.pi, NA2, endpoint=False)
    els = np.radians(np.linspace(90, rim_el, 50))
    A, E = np.meshgrid(azs, els)
    d = toh(np.stack([np.sin(A) * np.cos(E), -np.cos(A) * np.cos(E), np.sin(E)], -1))
    lx = np.sin(A) * np.cos(E)
    ridge = .022 * np.exp(-(lx / .09) ** 2) * sstep(.1, .5, np.sin(E)) * (1 - .6 * sstep(.2, .9, np.cos(A)) * sstep(.6, .3, np.sin(E)))   # 가운데 등줄
    side = .014 * np.exp(-((np.abs(lx) - .36) / .06) ** 2) * sstep(.3, .7, np.sin(E))   # 양옆 등줄
    band = .016 * sstep(.2, .02, np.sin(E) - math.sin(math.radians(rim_el)))   # 챙 위 테두리 띠
    dome = d * (head_r(d, P, ears=False, face=False) * np.array(1.06 - .05 * np.sin(E) ** 4) + off + ridge + side + band)[..., None]
    rim = dome[-1]; fwd = np.maximum(np.cos(azs), 0) ** 1.8
    w = .035 + .1 * fwd; th = .036
    out = toh(np.stack([np.sin(azs), -np.cos(azs), np.zeros_like(azs)], -1))
    up = toh(np.array([0., 0., 1.]))[None]
    rows = [dome[i] for i in range(len(els))]
    for t in np.linspace(.15, 1, 8):
        rows.append(rim + out * (w * t)[:, None] - up * (.02 * fwd * t * t + .01 * t)[:, None])
    tip = rows[-1]
    for k in np.linspace(.25, .75, 3):
        a_ = math.pi * k
        rows.append(tip + out * (th * .5 * math.sin(a_)) - up * (th * .5 * (1 - math.cos(a_))))
    for t in np.linspace(1, 0, 8):
        rows.append(rim + out * (w * t)[:, None] - up * (.02 * fwd * t * t + .01 * t + th)[:, None])
    rows.append(rim - out * .07 - up * th)
    G3 = np.stack(rows, 0)
    for _ in range(2):
        G3[1:-1] = .25 * G3[:-2] + .5 * G3[1:-1] + .25 * G3[2:]
    o = grid_mesh(name, G3, True)
    return put(o, M['hat'], parent)

def chin_strap(P, parent):
    """턱끈 — 안전모 안쪽(귀 앞)에서 볼 옆을 타고 턱 밑에서 만난다. 가운데 버클"""
    pts = []
    for zz, xx in ((.2, .88), (0, .88), (-.3, .84), (-.55, .72), (-.75, .52), (-.9, .26), (-.96, 0)):
        pts.append((xx, zz))
    L = [onhead(P, -x, z, .012) for x, z in pts[::-1]] + [onhead(P, x, z, .012) for x, z in pts[1:]]
    curve_tube(L, .011, M['strap'], parent=parent)
    bk = empty('buckle', onhead(P, 0, -.95, .02), (math.radians(-55), 0, 0), parent)
    rbox((.1, .03, .036), (0, 0, 0), M['strap'], .014, parent=bk)

# ── 사람 셋 ──
BASE = dict(w=.43, df=.36, db=.44, h=.56, hl=.47, jaw=.24, cheek=.06,
            eye_x=.38, eye_z=-.04, eye_r=.072, brow_z=.3, brow_w=.16, brow_th=.05, brow_tilt=.0, brow_arch=1.9,
            nose_z=-.36, nose=.075, mouth_z=-.62, mouth_w=.26, mouth_th=.012, smile=.07,
            ear_z=-.15, ear=.1, neck=.19, blush=.4,
            brow_col='#4A2F25', mouth_col='#A8463A', blush_col='#F0A796')

# ① 히어로와 같은 사람 — 하늘색 안전모 · 턱끈 · 구레나룻
P0 = dict(BASE, skin=None)
P0['skin'] = skin_mat('skin0', '#F8D1B4', P0)
f0 = empty('face0', (0, 0, 0), (TILT, 0, 0), root)
head('head0', P0, f0)
H0 = dict(az=[0, 50, 62, 70, 80, 95, 120, 180], hz=[.62, .55, .3, -.02, -.05, .1, -.15, -.35],
          T=lambda x, y, z: .012 + .02 * sstep(-.2, .5, z))
hair('hair0', P0, H0, M['hair'], f0)
hard_hat('hat0', P0, f0)
chin_strap(P0, f0)
collar(P0, f0, -P0['hl'] * .78 - .17)

# ② 짧은 머리 — 조금 나이 든 얼굴, 각진 턱, 굵은 일자 눈썹, 곧은 미소
P1 = dict(BASE, skin=None, w=.42, df=.35, h=.56, jaw=.16, cheek=.02, brow_th=.055, brow_arch=.7, brow_tilt=.03, brow_w=.17,
          eye_r=.058, eye_z=-.05, smile=.025, mouth_w=.22, nose=.08, blush=.15, brow_col='#3A2620', brow_z=.27)
P1['skin'] = skin_mat('skin1', '#EDBF9C', P1)
f1 = empty('face1', (0, 0, 0), (TILT, 0, 0), root)
head('head1', P1, f1)
H1 = dict(az=[0, 20, 40, 55, 68, 78, 88, 110, 140, 180], hz=[.6, .62, .58, .45, .3, .12, .1, .02, -.2, -.38], lock=lambda x, z: .025 * (G(x, 0, -.15, 0, .14, 1) + G(x, 0, .2, 0, .14, 1)),
          T=lambda x, y, z: .014 + .055 * sstep(.0, .8, z) + .06 * G(x, z, .08, .7, .45, .25) * sstep(.3, -.4, y)
                            + .012 * (G(x, z, -.15, .64, .18, .12) + G(x, z, .2, .64, .18, .12)) * sstep(-.2, -.6, y),   # 앞머리 끝 두 뭉치
          groove=lambda x, y, z: .005 * (.5 + .5 * np.sin(np.arctan2(x, -y) * 8 + 3 * z)) ** 3 * sstep(.45, .9, z))
hair('hair1', P1, H1, M['hair'], f1)
collar(P1, f1, -P1['hl'] * .78 - .17)

# ③ 안경 · 옆가르마 — 둥근 얼굴, 볼록한 앞머리
P2 = dict(BASE, skin=None, w=.44, df=.38, jaw=.26, cheek=.08, eye_r=.06, brow_arch=2.4, brow_z=.33, brow_th=.042, smile=.08, mouth_w=.24,
          blush=.5, nose=.065)
P2['skin'] = skin_mat('skin2', '#FAD8BE', P2)
f2 = empty('face2', (0, 0, 0), (TILT, 0, 0), root)
head('head2', P2, f2)
def part2(x, y, z):   # 앞머리가 이마를 비스듬히 덮는다 — 오른쪽(x+)은 낮게, 가르마 쪽(x-)은 높게
    return np.where(y < 0, (-.22 * x + .06) * sstep(-.2, -.6, y), 0)
H2 = dict(az=[0, 30, 50, 66, 78, 88, 110, 140, 180], hz=[.55, .55, .5, .32, .12, .1, .02, -.2, -.38], part=part2,
          T=lambda x, y, z: .014 + .06 * sstep(.0, .8, z) + .075 * G(x, z, .25, .5, .45, .3) * sstep(.3, -.4, y)
                            - .03 * np.exp(-((x + .3) / .05) ** 2) * sstep(.45, .75, z) * (y < .3))
hair('hair2', P2, H2, M['hair2'], f2)
collar(P2, f2, -P2['hl'] * .78 - .17)

def glasses(P, parent):
    for s in (-1, 1):
        cx, cz, hw, hh, cr = s * P['eye_x'], P['eye_z'] + .0, .165, .15, .15
        pts = []
        for k in range(48):                                                       # 둥근 테
            t = k / 48 * 2 * math.pi; c, sn = math.cos(t), math.sin(t)
            px = min(abs(c) * 6, 1) * (hw - cr) * np.sign(c) + cr * c
            pz = min(abs(sn) * 6, 1) * (hh - cr) * np.sign(sn) + cr * sn
            pts.append(onhead(P, cx + px, cz + pz, .045))
        cu = bpy.data.curves.new('rimc', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .013; cu.bevel_resolution = 6
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for p, co in zip(sp.points, pts): p.co = (*co, 1)
        sp.use_cyclic_u = True
        o = bpy.data.objects.new('rim', cu); sc.collection.objects.link(o); put(o, M['frame'], parent)
        import bmesh
        bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]; bm.faces.new(vs)
        me = bpy.data.meshes.new('lens'); bm.to_mesh(me); bm.free()
        lo = bpy.data.objects.new('lens', me); sc.collection.objects.link(lo); put(lo, M['lens'], parent)
        sol = lo.modifiers.new('so', 'SOLIDIFY'); sol.thickness = .004
        ex = s * (P['eye_x'] + hw)
        legs = [onhead(P, ex, cz + .04, .045)]
        for a_ in (60, 70, 80, 88):
            dd = np.array([s * math.sin(math.radians(a_)) * math.cos(-.06), -math.cos(math.radians(a_)) * math.cos(-.06), math.sin(-.06)])
            legs.append(tuple(dd * (float(head_r(dd[None], P, ears=False)[0]) + .035 - (a_ - 60) / 28 * .045)))
        curve_tube(legs, .009, M['frame'], parent=parent)
    curve_tube([onhead(P, -.2, P['eye_z'] + .04, .045), onhead(P, 0, P['eye_z'] + .08, .05), onhead(P, .2, P['eye_z'] + .04, .045)], .009, M['frame'], parent=parent)
glasses(P2, f2)

# ── 스캔 모서리 넷 — 얼굴 앞 공중, 둥근 ㄱ자 막대 ──
Y = -.28
BX, BZ, L, R0 = .6, .62, .22, .07
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * BX - .03, Y, sz * BZ + (.17 if sz > 0 else -.02)), (0, 0, 0), root)
    pts = [(-sx * L, 0, 0)] + [(-sx * R0 + sx * R0 * math.sin(k / 8 * math.pi / 2), 0, -sz * R0 + sz * R0 * math.cos(k / 8 * math.pi / 2)) for k in range(9)] + [(0, 0, -sz * L)]
    cu = bpy.data.curves.new('brc', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .028; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts): p.co = (*co, 1)
    o = bpy.data.objects.new('br', cu); sc.collection.objects.link(o); put(o, M['br'], e)
    for end in (pts[0], pts[-1]): sphere(.028, end, M['br'], parent=e)
# 스캔 선 — 얼굴 앞을 위에서 아래로 훑는 빛 막대
sl = empty('scan', (0, -.56, .5), (0, 0, 0), root)
rbox((1.06, .022, .022), (0, 0, 0), glow('scanglow', '#8FC0FF', 4.), .0109, parent=sl)
# 체크 배지 — 스캔 틀 오른쪽 바깥. 모서리 · 머리와 닿지 않게 사이를 띄운다
b = empty('badge', (.98, -.3, -.36), (math.radians(8), 0, 0), root)
cyl(.17, .09, (0, 0, 0), M['badge'], bevel=.04, parent=b)
# ✓ 를 막대 둘이 아니라 한 줄 관으로 — 겹치는 곳이 없어 색이 갈라지지 않는다
ce = empty('ck', (0, -.05, 0), (0, 0, 0), b); ce.scale = (1, .3, 1)                   # 앞으로 얇게 눌러 평면 글자처럼
ck = [(-.075, 0, .0), (-.022, 0, -.052), (.08, 0, .058)]
cu = bpy.data.curves.new('ck', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .018; cu.bevel_resolution = 4; cu.use_fill_caps = True
sp = cu.splines.new('POLY'); sp.points.add(len(ck) - 1)
for p, co in zip(sp.points, ck): p.co = (*co, 1)
o = bpy.data.objects.new('check', cu); sc.collection.objects.link(o); put(o, M['ink'], ce)
for end in (ck[0], ck[-1]): sphere(.018, end, M['ink'], parent=ce)
finish(sc, OUT, SAMPLES, target=(0, 0, .95))
