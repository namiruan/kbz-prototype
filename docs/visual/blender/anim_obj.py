# 승인된 오브젝트(시계 · 세 방식 · 블록 · 방패 · 계약서 · 급여봉투 · 순환 섹션 cyc_*)를 그 모델 · 재질 · 공용 조명(rig.py airy) 그대로 움직여 렌더한다.
# 쓰는 법: OBJ=clock python anim_obj.py -- 출력폴더/ 샘플수   (STILL=프레임 이면 한 장만)
import bpy, math, os, sys, types
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit, rig
OBJ = os.environ['OBJ']; OUT, SAMPLES = kit.args('/tmp/anim/')
FPS = 30; DUR = float(os.environ.get('DUR', '3.6' if OBJ in ('cyc_face', 'cyc_crew', 'cyc_slip') else '2.2')); N = round(DUR * FPS)
# 한 흐름 세 오브젝트(cyc_face · cyc_crew · cyc_slip)는 길이를 3.6초로 맞춘다. crew · slip 은 2.2초 기준으로 짠 시간을 늘이고(TS), face 는 3.6초 기준으로 짰다
TS = DUR / 2.2 if OBJ in ('cyc_crew', 'cyc_slip') else 1.0
TARGET = {'clock': (.1, 0, 1.05), 'tokens': (0, .2, .55), 'blocks': (0, 0, 1.15), 'shield': (0, 0, 1.25),
          'sign': (.1, 0, 1.2), 'pay': (.15, 0, 1.0),
          'cyc_bars': (0, 0, 1.05), 'cyc_env': (0, 0, .85), 'cyc_doc': (0, 0, .95), 'cyc_face': (.34, .08, .95), 'cyc_crew': (0, 0, 1.25), 'cyc_slip': (0, 0, 1.15)}[OBJ]
def s(t): return round(t * FPS * TS)
def key(o, f, **kw):
    for k, v in kw.items(): setattr(o, k, v); o.keyframe_insert(k, frame=f)
def ease_all(o, kind='EASE_IN_OUT'):
    ad = o.animation_data
    if not ad or not ad.action: return
    for l in ad.action.layers:
        for st in l.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'; kp.easing = kind
def pop(o, t, dur=.32, base=None):
    b = tuple(base or o.scale)
    key(o, max(0, s(t) - 1), scale=(0, 0, 0)); key(o, s(t + dur * .6), scale=tuple(v * 1.14 for v in b)); key(o, s(t + dur), scale=b)
def drop(o, t, h=3., dur=.32):
    x, y, z = o.location; sc0 = tuple(o.scale)
    key(o, max(0, s(t) - 1), location=(x, y, z + h)); key(o, s(t + dur), location=(x, y, z))
    key(o, s(t + dur) + 2, location=(x, y, z - .03)); key(o, s(t + dur) + 6, location=(x, y, z))
    o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=max(0, s(t) - 2)); o.scale = sc0; o.keyframe_insert('scale', frame=s(t))

# 스크립트를 그대로 실행하되 마지막 렌더만 빼고 장면을 남긴다
code = open(os.path.join(HERE, OBJ + '.py'), encoding='utf-8').read()
code = code.replace('bpy.ops.render.render(write_still=True)', '')
STAGE = []
def _fin(sc, out, samples, target=(.1, 0, 1.05)):
    before = set(bpy.data.objects); rig.setup(sc, out, samples, target=target)
    STAGE.extend(o for o in bpy.data.objects if o not in before and o.type == 'MESH')
kit.finish = _fin
_setup0 = rig.setup
def _setup(sc, out, samples, target=(.1, 0, 1.05), **kw):
    before = set(bpy.data.objects); _setup0(sc, out, samples, target=target, **kw)
    STAGE.extend(o for o in bpy.data.objects if o not in before and o.type == 'MESH')
rig.setup = _setup
sys.argv = [sys.argv[0], '--', '/tmp/_x.png', str(SAMPLES)]
g = {'__file__': os.path.join(HERE, OBJ + '.py'), '__name__': '__main__'}
exec(compile(code, OBJ + '.py', 'exec'), g)
sc = bpy.context.scene; objs = bpy.data.objects
# 배경판은 빛 · 반사에는 그대로 쓰고 카메라에는 안 보이게. 바닥 그림자만 그림자 받이로 남기고 배경은 투명
for o in STAGE: o.visible_camera = False; o.visible_shadow = False
if not os.environ.get('NOSHADOW'):
    bpy.ops.mesh.primitive_plane_add(size=float(os.environ.get('CATCH', '6')), location=(0, 0, .002)); sh = bpy.context.object; sh.is_shadow_catcher = True
sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
kids = lambda o: [c for c in objs if c.parent == o]

# ── 오브젝트별 움직임 ──
if OBJ == 'clock':
    root = objs['clock']; pivs = [o for o in objs if o.name.startswith('piv')]
    hour, minute = pivs[0], pivs[1]
    key(hour, 0, rotation_euler=(0, math.radians(210), 0)); key(minute, 0, rotation_euler=(0, 0, 0))
    key(hour, s(.25), rotation_euler=(0, math.radians(210), 0)); key(minute, s(.25), rotation_euler=(0, 0, 0))
    key(hour, s(1.3), rotation_euler=(0, math.radians(510), 0)); key(minute, s(1.3), rotation_euler=(0, math.radians(3600), 0))
    ease_all(hour); ease_all(minute)
    # 17시에 닿으면 알람처럼 몸통이 떨린다
    r0 = root.rotation_euler.copy()
    for i, a in enumerate((0, 4, -4, 3, -3, 1.5, 0)):
        key(root, s(1.3) + i * 2, rotation_euler=(r0.x, math.radians(a), r0.z))
    # 시간표 칸이 시침을 따라 한 칸씩 차오른다(07→17시)
    segs = sorted([o for o in objs if o.name.startswith('seg')], key=lambda o: o.name)
    for i, o in enumerate(segs):
        t0 = .25 + (i + .55) / 10 * 1.05
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=max(0, s(t0) - 1))
        o.scale = (1.08, 1.08, 1.08); o.keyframe_insert('scale', frame=s(t0) + 3)
        o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=s(t0) + 6)
elif OBJ == 'tokens':
    tiles = [o for o in objs if o.name.startswith('t') and o.type == 'EMPTY' and o.name != 'tokens']
    tiles.sort(key=lambda o: o.location.x)
    for i, o in enumerate(tiles): drop(o, .15 + i * .22)
elif OBJ == 'blocks':
    root = objs['blocks']
    cubes = [o for o in kids(root) if o.type == 'MESH' and o.dimensions.x > .7 and o.dimensions.z > .25]
    cubes.sort(key=lambda o: (o.location.z, o.location.x))
    for i, o in enumerate(cubes): drop(o, .1 + i * .09, h=2.5, dur=.26)
    pop(objs['badge'], .1 + len(cubes) * .09 + .25)
elif OBJ == 'shield':
    root = objs['shield']
    ps = [o for o in kids(root) if o.name.startswith('p')]
    for i, o in enumerate(ps):
        l0 = o.location.copy(); bb = sum((Vector(v) for v in o.bound_box), Vector()) / 8
        d = Vector((bb.x, 0, bb.z - .05)).normalized() * 1.8
        key(o, 0, location=l0 + d, rotation_euler=(0, math.radians(40 * (1 if i % 2 else -1)), 0))
        key(o, s(.2 + i * .1), location=l0 + d * .98)
        key(o, s(.62 + i * .1), location=l0 - d * .02, rotation_euler=(0, 0, 0))
        key(o, s(.72 + i * .1), location=l0)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=s(.18 + i * .1)); o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=s(.24 + i * .1))
    rest = [o for o in kids(root) if not o.name.startswith('p')]
    for o in rest: pop(o, 1.15)
    r0 = root.rotation_euler.copy()
    key(root, s(1.05), scale=(1, 1, 1)); key(root, s(1.15), scale=(1.06, 1.06, .95)); key(root, s(1.3), scale=(1, 1, 1))
elif OBJ == 'sign':
    root = objs['sign']; pen = objs['pen']
    sig = [o for o in objs if o.type == 'CURVE'][0]
    sig.data.bevel_factor_mapping_end = 'SPLINE'
    sig.data.bevel_factor_end = 0; sig.data.keyframe_insert('bevel_factor_end', frame=s(.35))
    sig.data.bevel_factor_end = 1; sig.data.keyframe_insert('bevel_factor_end', frame=s(1.2))
    p1 = Vector(pen.location)
    pts = [(-.15, -.62), (0, -.45), (.12, -.66), (.24, -.5), (.34, -.64), (.48, -.55)]
    off = Vector((p1.x - .48, 0, p1.z + .55))
    key(pen, 0, location=(p1.x + .6, p1.y - .6, p1.z + .8))
    for i, (x, z) in enumerate(pts):
        key(pen, s(.35 + i * .17), location=(x + off.x, p1.y, z + off.z))
    key(pen, s(1.55), location=(p1.x + .1, p1.y - .15, p1.z + .12))
    dot = [o for o in kids(root) if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('kakao')][0]
    pop(dot, 1.25, base=tuple(dot.scale))
    key(root, 0, location=(0, 0, .2)); key(root, s(.3), location=(0, 0, 1.25))
elif OBJ == 'pay':
    from mathutils import Matrix, Quaternion
    pl = objs['plane']; coin = objs['coin']; con = pl.constraints[0]; td = bpy.data.curves['trail']
    T1 = s(1.3)                                   # 고리를 도는 시간 — 너무 짧으면 프레임마다 많이 돌아 끊겨 보인다
    es = [1 - (1 - i / T1) ** 2.6 for i in range(T1 + 1)]
    # 길 위 자리만 제약으로 받고, 방향은 직접 계산한다 — Follow Path 의 위(Z) 기준은 고리 꼭대기에서 뒤집혀 툭 돈다
    con.use_curve_follow = False
    def P(e):
        con.offset_factor = min(1, max(0, e)); bpy.context.view_layer.update(); return pl.matrix_world.translation.copy()
    def Tan(e):
        a, b = max(0, e - .004), min(1, e + .004); return (P(b) - P(a)).normalized()
    R_local = pl.rotation_euler.to_matrix()
    Ts = [Tan(e) for e in es]
    # 끝 자세: 진행 방향 X, 위는 월드 Z 를 진행 방향에 수직으로 — 지금까지의 마지막 자세와 같다
    Z = Vector((0, 0, 1)); T = Ts[-1]; U = (Z - T * Z.dot(T)).normalized(); Y = U.cross(T)
    frames = [None] * (T1 + 1); frames[-1] = Matrix((T, Y, U)).transposed()
    # 끝에서 거꾸로 '돌림 최소' 틀을 옮긴다(평행 이동) — 뒤집힘 없이 이어진다
    for i in range(T1 - 1, -1, -1):
        q = Ts[i + 1].rotation_difference(Ts[i]); frames[i] = q.to_matrix() @ frames[i + 1]
    pl.rotation_mode = 'QUATERNION'; prev = None
    for i in range(T1 + 1):
        q = (frames[i] @ R_local).to_quaternion()
        if prev is not None and prev.dot(q) < 0: q.negate()
        prev = q; pl.rotation_quaternion = q; pl.keyframe_insert('rotation_quaternion', frame=i)
    for i, e in enumerate(es):
        con.offset_factor = e; con.keyframe_insert('offset_factor', frame=i)
        k = i / T1
        td.bevel_factor_end = e; td.keyframe_insert('bevel_factor_end', frame=i)
        td.bevel_factor_start = max(0, e - .32 - .2 * k); td.keyframe_insert('bevel_factor_start', frame=i)
    for i in range(T1 + 1, min(N, T1 + s(.35)) + 1):
        k = (i - T1) / s(.35)
        td.bevel_factor_start = min(1, (1 - .52) + .52 * (1 - (1 - k) ** 2)); td.keyframe_insert('bevel_factor_start', frame=i)
    pl.delta_location = (0, 0, 0); pl.keyframe_insert('delta_location', frame=T1)
    pl.delta_location = (0, 0, .05); pl.keyframe_insert('delta_location', frame=min(N - 4, s(1.8)))
    pl.delta_location = (0, 0, 0); pl.keyframe_insert('delta_location', frame=N)
    c0 = Vector(coin.location); r0 = coin.rotation_euler.copy()
    key(coin, s(1.0), location=(c0.x - .25, c0.y, c0.z - .6), rotation_euler=(r0.x, r0.y, r0.z - math.radians(360)))
    key(coin, s(1.4), location=c0 + Vector((0, 0, .22)), rotation_euler=r0)
    key(coin, s(1.6), location=c0)
    pop(coin, 1.0, base=tuple(coin.scale))

elif OBJ == 'cyc_bars':
    # 막대가 홈에서 차례로 솟는다 — 살짝 넘쳤다가 자리를 잡는다. 높이는 쉐이프 키 low(1 = 바닥, 음수 = 넘침)
    for i in range(3):
        o = objs['bar%d' % i]; kb = o.data.shape_keys.key_blocks['low']; kb.slider_min = -.2; t = .2 + i * .2
        for tt, v in ((0, 1), (t, 1), (t + .42, -.06), (t + .58, .015), (t + .72, 0)):
            kb.value = v; kb.keyframe_insert('value', frame=s(tt))
        ease_all(o.data.shape_keys)
elif OBJ == 'cyc_env':
    # 내역서가 위에서 내려앉고 → 뒷면에서 이어진 뚜껑이 위 가장자리에서 접혀 앞으로 덮이고 → 봉투가 살짝 눌렸다 펴지고 → 보내기 배지
    doc = objs['doc']; sheet = objs['sheet']; root = objs['cyc_env']; fold = sheet.modifiers['fold']
    d0 = doc.location.copy()
    key(doc, 0, location=(d0.x, d0.y, d0.z + 1.7)); key(doc, s(.12), location=(d0.x, d0.y, d0.z + 1.7))
    key(doc, s(.72), location=(d0.x, d0.y, d0.z - .03)); key(doc, s(.84), location=d0)
    ease_all(doc)
    for tt, a in ((0, 0), (.78, 0), (1.24, -math.pi)):
        fold.angle = a; fold.keyframe_insert('angle', frame=s(tt))
    ease_all(sheet)
    sc0 = tuple(root.scale)
    key(root, s(1.2), scale=sc0); key(root, s(1.3), scale=(1.02, 1.02, .97)); key(root, s(1.44), scale=sc0)
    pop(objs['seal'], 1.36, dur=.34)
elif OBJ == 'cyc_doc':
    # 제목 줄부터 왼쪽에서 써 나가듯 늘어나고(점은 톡), 다 쓰면 체크 배지가 돌며 붙는다
    for name, t in (('row0', .15), ('dot1', .42), ('row1', .46), ('dot2', .62), ('row2', .66), ('dot3', .82), ('row3', .86)):
        o = objs[name]
        if name.startswith('dot'): pop(o, t, dur=.22); continue
        for tt, sx, sz in ((0, .001, .5), (t, .001, .5), (t + .34, 1.03, 1), (t + .44, 1, 1)):
            o.scale = (sx, 1, sz); o.keyframe_insert('scale', frame=s(tt))
        ease_all(o)
    b = objs['badge']; r0 = b.rotation_euler.copy()
    pop(b, 1.2, dur=.4)
    key(b, s(1.18), rotation_euler=(r0.x, r0.y, r0.z - math.radians(110))); key(b, s(1.62), rotation_euler=r0)
    ease_all(b, 'EASE_OUT')

elif OBJ == 'cyc_face':
    # 얼굴 셋이 차례로 바뀌며 인증된다 — 얼굴이 뜨면 스캔 모서리가 조여 들고 체크 배지가 붙었다가, 다음 얼굴로 바뀔 때 빠진다
    SLOTS = ((.06, 1.2), (1.2, 2.34), (2.34, None))                              # (나타남, 사라짐) — 얼굴마다 1.1초, 체크가 반초 넘게 머문다
    for i, (t0, t1) in enumerate(SLOTS):
        o = objs['face%d' % i]; b0 = tuple(o.scale)
        key(o, 0, scale=(0, 0, 0)); key(o, s(t0), scale=(0, 0, 0)); key(o, s(t0 + .16), scale=tuple(v * 1.08 for v in b0)); key(o, s(t0 + .24), scale=b0)
        if t1: key(o, s(t1 - .08), scale=b0); key(o, s(t1), scale=(0, 0, 0))
        ease_all(o)
    for i in range(4):                                                           # 스캔 모서리 — 얼굴마다 바깥에서 조여 든다
        o = objs['br%d' % i]; L0 = o.location.copy(); b0 = tuple(o.scale)
        key(o, 0, scale=(0, 0, 0)); key(o, s(.14), scale=(0, 0, 0)); key(o, s(.3), scale=b0)
        for t0, _ in SLOTS:
            key(o, s(t0 + .1), location=L0 * 1.32); key(o, s(t0 + .34), location=L0 * .97); key(o, s(t0 + .42), location=L0)
        ease_all(o, 'EASE_OUT')
    b = objs['badge']; b0 = tuple(b.scale); r0 = b.rotation_euler.copy()
    key(b, 0, scale=(0, 0, 0))
    for t0, t1 in SLOTS:
        tb = t0 + .4
        key(b, s(tb) - 1, scale=(0, 0, 0)); key(b, s(tb + .14), scale=tuple(v * 1.14 for v in b0)); key(b, s(tb + .22), scale=b0)
        if t1: key(b, s(t1 - .06), scale=b0); key(b, s(t1), scale=(0, 0, 0))
    ease_all(b, 'EASE_OUT')
elif OBJ == 'cyc_crew':
    # 근로자 셋이 차례로 솟고 → 반원 게이지 길이 뜨고 → 파란 칸이 왼쪽부터 차오르고 → 가운데 1.0
    for i in range(3):
        o = objs['man%d' % i]; t = .1 + i * .14
        for tt, z in ((0, 0), (t, 0), (t + .32, 1.08), (t + .46, .97), (t + .58, 1)):
            o.scale = (1 if z else .001, 1 if z else .001, max(z, .001)); o.keyframe_insert('scale', frame=s(tt))
        ease_all(o)
    for k in range(11):
        pop(objs['trk%d' % k], .5 + k * .02, dur=.22)
        pop(objs['seg%d' % k], .82 + k * .055, dur=.2)
elif OBJ == 'cyc_slip':
    # 명세서 줄이 써지고 → 동전이 쌓이고(정산) → 종이비행기가 명세서 앞에서 튀어나와 곡선을 그리며 오른쪽 위로 날아간다
    for name, t in (('row0', .08), ('row1', .22), ('row2', .32), ('row3', .42), ('sum', .54)):
        o = objs[name]
        for tt, sx, sz in ((0, .001, .5), (t, .001, .5), (t + .24, 1.03, 1), (t + .34, 1, 1)):
            o.scale = (sx, 1, sz); o.keyframe_insert('scale', frame=s(tt))
        ease_all(o)
    # 동전 — 떨어져 바닥에 닿으면 통 튀어 오르고, 한 번 더 작게 튀고, 기우뚱 흔들리다 선다
    def coin_drop(o, t, h=1.5):
        x, y, z = o.location; r = o.rotation_euler.copy(); sc0 = tuple(o.scale)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=max(0, s(t) - 1)); o.scale = sc0; o.keyframe_insert('scale', frame=s(t))
        for dt, dz in ((0, h), (.2, 0), (.29, h * .16), (.38, 0), (.43, h * .045), (.48, 0)):
            key(o, s(t) + round(dt * FPS), location=(x, y, z + dz))          # 튕김은 실제 속도 그대로(늘이지 않는다)
        for dt, rx, ry in ((0, 0, 0), (.2, 0, 0), (.25, 9, -6), (.33, -6, 4), (.4, 4, -2), (.46, -2, 1), (.54, 0, 0)):
            key(o, s(t) + round(dt * FPS), rotation_euler=(r.x + math.radians(rx), r.y + math.radians(ry), r.z))
        fcs = [c for l in o.animation_data.action.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves]
        for fc in fcs:
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'; kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
        for fc in fcs:                                   # 떨어지는 구간은 점점 빨라지게(중력), 튀어 오르는 구간은 점점 느려지게
            if fc.data_path == 'location' and fc.array_index == 2:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'QUAD'; kp.easing = 'EASE_IN' if kp.co[1] > z + 1e-4 else 'EASE_OUT'
    for i in range(3):
        coin_drop(objs['coin%d' % i], .52 + i * .16)
    p = objs['plane']; x, y, z = p.location; r0 = p.rotation_euler.copy(); sc0 = tuple(p.scale)
    p.scale = (0, 0, 0); p.keyframe_insert('scale', frame=s(1.02)); p.scale = sc0; p.keyframe_insert('scale', frame=s(1.16))
    # 곡선 비행 — 명세서 앞에서 아래로 살짝 미끄러졌다가 크게 휘어 오르며 몸을 기울였다 편다
    path = ((1.02, (-1.05, .05, -.75), (0, 30, 0)), (1.2, (-.62, -.05, -.98), (-25, 10, -10)),
            (1.38, (-.18, -.12, -.6), (-10, -18, 8)), (1.54, (.08, -.06, -.12), (12, -8, 4)), (1.72, (0, 0, 0), (0, 0, 0)))
    for t, (dx, dy, dz), (rx, ry, rz) in path:
        key(p, s(t), location=(x + dx, y + dy, z + dz),
            rotation_euler=(r0.x + math.radians(rx), r0.y + math.radians(ry), r0.z + math.radians(rz)))
    for fc in [c for l in p.animation_data.action.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves]:
        for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'; kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'

# ── 카메라 — 처음엔 빠르게 밀고 들어오며 돌고(ease-out), 끝으로 갈수록 천천히 ──
cam = sc.camera; t = Vector(TARGET)
if not os.environ.get('CAMFIX'):
    tg = bpy.data.objects.new('tg', None); sc.collection.objects.link(tg); tg.location = t
    for c in list(cam.constraints): cam.constraints.remove(c)
    con = cam.constraints.new('TRACK_TO'); con.target = tg; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    v = Vector(cam.location) - t; R = v.length; az0 = math.atan2(v.y, v.x); el = math.asin(v.z / R)
    SW = float(os.environ.get('SW', '44'))
    # TAIL: 다가가기(거리)만 끝에서 이만큼의 속도를 남긴다(0 이면 멈춘다). 웹이 그 속도를 이어받아 계속 천천히 다가간다
    #   (card-reader-symbol.js 의 DRIFT — 끝 속도 = .38 × TAIL / DUR, 배율/초). 돌기 · 높이는 그대로 멈춘다
    TAIL = float(os.environ.get('TAIL', '0'))
    def campos(k, kd):    # k 돌기 · 높이, kd 거리 — 둘 다 0→1
        az = az0 + math.radians(SW) * (k - .5) * (1 if OBJ in ('clock', 'pay') else -1)
        rr = R * (1.38 - .38 * kd) * float(os.environ.get('ZOOM', '1')); e = el + math.radians(9) * (1 - k)
        return t + Vector((math.cos(az) * math.cos(e), math.sin(az) * math.cos(e), math.sin(e))) * rr
    step = 1 if TAIL else 3
    for i in range(0, N + 1, step):
        x = i / N; k = 1 - (1 - x) ** 2.2
        cam.location = campos(k, TAIL * x + (1 - TAIL) * k); cam.keyframe_insert('location', frame=i)
    if TAIL:   # 매 프레임 키를 곧은 선으로 잇는다 — 베지어면 마지막 키에서 속도가 0 이 된다
        for l in cam.animation_data.action.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    cam.data.dof.focus_object = tg
if OBJ == 'cyc_face':   # 스캔 틀 · 체크 배지는 늘 카메라 정면 — 얼굴처럼 비스듬히 돌면 네모가 찌그러져 보인다
    for nm in ('frame', 'badge'):
        o = bpy.data.objects.get(nm)
        if o:
            c = o.constraints.new('TRACK_TO'); c.target = cam; c.track_axis = 'TRACK_NEGATIVE_Y'; c.up_axis = 'UP_Z'

sc.frame_start = 0; sc.frame_end = N; sc.render.fps = FPS
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = float(os.environ.get('MBLUR', '.5'))
sc.render.resolution_x, sc.render.resolution_y = [int(v) for v in os.environ.get('RES', '800x640').split('x')]
sc.render.use_persistent_data = OBJ != 'clock';   # 시계: 흔들림이 끝난 다음 프레임에서 유리가 묵은 움직임 정보를 물고 한 장 어둡게 나온다(51→52) — 끈다
sc.cycles.max_bounces = 4; sc.cycles.adaptive_threshold = .03
sc.cycles.samples = SAMPLES
os.makedirs(OUT, exist_ok=True)
# CATCHZ=auto — 그림자 받이를 이 장면에서 가장 낮은 물체 바로 아래로 올린다(전 구간에서 잰 최저점).
#   받이가 바닥(0)에 있으면 높이 뜬 물체일수록 그림자가 퍼지고 밀려, 장면마다 그림자 거리 · 진하기가 달라 보였다
if os.environ.get('CATCHZ') == 'auto' and not os.environ.get('NOSHADOW'):
    from mathutils import Vector as _V
    skip = set(STAGE) | {sh}
    lo = 1e9; low = ''
    for f in range(sc.frame_start, sc.frame_end + 1, 3):
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        for o in objs:
            if o.type not in ('MESH', 'CURVE', 'FONT') or o in skip or not o.visible_get(): continue
            oe = o.evaluated_get(dg)
            if o.type == 'MESH': zs = [(oe.matrix_world @ _V(c)).z for c in oe.bound_box]
            else:                                                       # 커브 · 글자는 bound_box 가 엉뚱해서 실제 면으로 잰다
                me = oe.to_mesh(); zs = [(oe.matrix_world @ v.co).z for v in me.vertices] or [0, 0]; oe.to_mesh_clear()
            if max(zs) - min(zs) < 1e-4: continue                       # 크기 0 으로 숨긴 물체(톡 튀어나오기 전)는 뺀다
            if min(zs) < lo: lo, low = min(zs), o.name
    if lo < 1e8: sh.location.z = lo - .02
    print('catcher z', sh.location.z, low)
STILL = os.environ.get('STILL')
if STILL:
    for f in STILL.split(','):
        sc.frame_set(int(f)); sc.render.filepath = os.path.join(OUT, '%s_%s.png' % (OBJ, f)); bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(OUT, OBJ + '_'); bpy.ops.render.render(animation=True)
