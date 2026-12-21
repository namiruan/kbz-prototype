# ⑦ 임금명세서 발송 — 종이비행기가 곡선 길을 따라 한 바퀴 돌아 날아오고(꼬리 궤적), 자리 잡으면 ₩ 동전이 튄다
import bpy, math, os, sys, bmesh
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/pay.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); fx = font('ExtraBold')
root = empty('pay', (0, 0, .95), (0, 0, 0))

# ── 비행 길(정면 XZ 평면, 카메라는 -Y 에서 본다) — 왼쪽 아래에서 들어와 한 바퀴 돌고 오른쪽 위로 ──
P = [(x, y, z + .95) for x, y, z in [(-2.3, .2, -1.1), (-1.2, .1, -.55), (-.15, 0, .05), (.35, -.1, .75), (-.1, -.15, 1.2),
     (-.65, -.1, .8), (-.35, 0, .2), (.35, .05, .1), (.95, .05, .5)]]
cd = bpy.data.curves.new('path', 'CURVE'); cd.dimensions = '3D'; cd.resolution_u = 24
sp = cd.splines.new('BEZIER'); sp.bezier_points.add(len(P) - 1)
for bp, p in zip(sp.bezier_points, P):
    bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
path = bpy.data.objects.new('path', cd); sc.collection.objects.link(path)
cd.use_path = True; cd.path_duration = 100
# 꼬리 궤적 — 같은 길을 굵기만 주어 그리고, 앞끝 · 뒤끝을 애니메이션으로 움직인다
td = cd.copy(); td.name = 'trail'; td.bevel_depth = .028; td.bevel_resolution = 6; td.use_fill_caps = True
td.bevel_factor_mapping_start = td.bevel_factor_mapping_end = 'SPLINE'
trail = bpy.data.objects.new('trail', td); sc.collection.objects.link(trail)
td.materials.append(M['rim'])

# ── 종이비행기 — 아이콘처럼 또렷한 접힌 면: 두 날개(흰 종이) + 아래로 접힌 몸통(블루). 코 +X, 위 Z ──
plane = empty('plane', (0, 0, 0), (0, 0, 0))
def panel(pts, m, thick=.04, bev=.016):
    bm = bmesh.new(); v = [bm.verts.new(p) for p in pts]; bm.faces.new(v)
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bev; bv.segments = 5; bv.limit_method = 'NONE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, plane)
NO = (1.1, 0, .06); TC = (-.72, 0, .1); WL = (-.85, .72, .5); WR = (-.85, -.72, .5); KB = (-.62, 0, -.42)
# 흰 종이는 밝은 바탕에 묻힌다 — 방패처럼 블루 명도를 면마다 달리해 접힌 면이 또렷하게
M['pale'] = mat('pale', '#D6E6FA', .3, .6, .08)
panel([NO, TC, WL], M['pale'], .07, .028); panel([NO, WR, TC], M['sky'], .07, .028)
panel([(NO[0] - .04, .02, NO[2] - .03), (KB[0], .03, KB[2]), (TC[0], .03, TC[2] - .03)], M['lacquer'], .06)
panel([(NO[0] - .04, -.02, NO[2] - .03), (TC[0], -.03, TC[2] - .03), (KB[0], -.03, KB[2])], M['deep'], .06)
plane.rotation_euler = tuple(math.radians(a) for a in (float(os.environ.get('RX', '-45')), float(os.environ.get('RY', '-10')), float(os.environ.get('RZ', '-35'))))
plane.scale = (1.25, 1.25, 1.25)
con = plane.constraints.new('FOLLOW_PATH'); con.target = path; con.use_curve_follow = True
con.use_fixed_location = True; con.forward_axis = 'FORWARD_X'; con.up_axis = 'UP_Z'; con.offset_factor = 1.0
td.bevel_factor_start = 1; td.bevel_factor_end = 1

# ₩ 동전 — 진짜 동전처럼: 금속 몸통, 도드라진 테, 톱니 옆면, 돋을새김 ₩(요청에 따라 이 글자만 입체)
CM = os.environ.get('COIN', 'silver')
base = {'gold': '#E9B949', 'silver': '#98A5B7'}[CM]
field = mat('cfield', base, .42, 0, .5, metal=1.)                  # 바탕 — 은은한 새틴
relief = mat('crelief', '#E4E9F0' if CM == 'silver' else base, .12, 0, .5, metal=1.)                # 테 · 글자 — 반짝
coin = empty('coin', (1.8, -.5, -.3), (math.radians(78), 0, math.radians(-16)), root)
coin.scale = (1.25, 1.25, 1.25)
cyl(.32, .1, (0, 0, 0), field, rot=(0, 0, 0), bevel=.012, parent=coin)
for zz in (.05, -.05):
    torus(.296, .022, (0, 0, zz), relief, rot=(0, 0, 0), parent=coin)
for i in range(72):                                                   # 톱니 옆면
    a_ = i / 72 * math.tau
    rbox((.014, .02, .082), (math.cos(a_) * .322, math.sin(a_) * .322, 0), relief, .005, rot=(0, 0, a_), parent=coin)
bpy.ops.object.text_add(location=(0, -.004, .05), rotation=(0, 0, 0))
t = bpy.context.object; t.data.body = '₩'; t.data.font = fx; t.data.size = .46
t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.extrude = .009; t.data.bevel_depth = .005; t.data.bevel_resolution = 3
t.location.z = .05 + .008
put(t, relief, coin)
if os.environ.get('SHOWPATH'):
    td.bevel_factor_start = 0
finish(sc, OUT, SAMPLES, target=(.15, 0, 1.0))
