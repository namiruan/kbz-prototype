# ① 휴대폰 — 화면 속 안전모 쓴 근로자를 꺾쇠가 잡고, 스캔선이 지나가고, ✓ 배지가 뜬다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/phone.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); f = font('Bold')
root = empty('phone', (0, 0, 1.55), (math.radians(-3), 0, math.radians(-22))); root.scale = (1.25,) * 3

W, H, D = 1.12, 2.24, .16
# 몸체 — 둥근 모서리가 큰 무광 블루 판
body = rbox((W, D, H), (0, 0, 0), M['shell'], .07, parent=root)
# 모서리를 크게 둥글린다 — 앞에서 본 윤곽을 둥근 사각형으로
def rounded_slab(w, h, d, r, y, m, bevel=.03):
    import bmesh
    bm = bmesh.new(); pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(9):
            a = math.radians(a0 + i * 90 / 8); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    vs = [bm.verts.new((x, 0, z)) for x, z in pts]; bm.faces.new(vs)
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); o.location = (0, y, 0)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = d; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 6; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, root)
bpy.data.objects.remove(body)
rounded_slab(W, H, D, .2, .0, M['shell'], .06)                    # 몸체
rounded_slab(W - .12, H - .12, .02, .15, -.085, M['white'], .008) # 화면 — 테두리가 사방 고르게
rbox((.3, .02, .07), (0, -.095, H / 2 - .16), M['deep'], .034, parent=root)   # 카메라 홈(알약)
for z in (.55, .3): rbox((.03, .1, .18), (W / 2 + .005, 0, z), M['lacquer'], .014, parent=root)  # 옆 버튼

# 화면 속 근로자 — 하늘색 원 안에 머리와 어깨, 안전모
cz = .3
cyl(.36, .02, (0, -.1, cz), M['sky'], bevel=.008, parent=root)
sphere(.15, (0, -.125, cz + .03), M['white'], scale=(1, .35, 1.08), parent=root)                  # 얼굴
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.2, location=(0, -.11, cz - .24))
sh = bpy.context.object; sh.scale = (1.15, .3, .5); [setattr(p, 'use_smooth', True) for p in sh.data.polygons]; put(sh, M['chip'], root)  # 어깨
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.17, location=(0, -.135, cz + .12))
hm = bpy.context.object; hm.scale = (1.05, .4, .72); [setattr(p, 'use_smooth', True) for p in hm.data.polygons]; put(hm, M['lacquer'], root)  # 안전모
rbox((.4, .05, .03), (0, -.15, cz + .09), M['lacquer'], .014, parent=root)    # 챙
for ex in (-.045, .045): sphere(.018, (ex, -.18, cz + .0), M['deep'], scale=(1, .5, 1.2), parent=root)  # 눈
# 화면 밖까지 걸린 원판 밑을 잘라 낸 듯 — 어깨는 원 아래에서 끝
# 꺾쇠 넷
s = .44
for sx in (-1, 1):
    for sz in (-1, 1):
        x, z = sx * s, cz + sz * s
        rbox((.15, .025, .035), (x - sx * .058, -.11, z), M['rim'], .017, parent=root)
        rbox((.035, .025, .15), (x, -.11, z - sz * .058), M['rim'], .017, parent=root)
rbox((.84, .01, .016), (0, -.2, cz - .13), M['scan'], .007, parent=root)     # 스캔선
# 아래 — 인증 완료 바와 줄
rbox((.78, .03, .17), (0, -.1, -.45), M['chip'], .084, parent=root)
text('출근 인증 완료', .09, (0, -.1165, -.453), M['ink'], f, parent=root)
rbox((.6, .015, .045), (0, -.095, -.7), M['line'], .022, parent=root)
rbox((.42, .015, .045), (0, -.095, -.8), M['line'], .022, parent=root)
# ✓ 배지 — 오른쪽 위 모서리에 걸침
b = empty('badge', (.5, -.2, .98), (0, 0, 0), root)
cyl(.19, .09, (0, 0, 0), M['lacquer'], bevel=.04, parent=b)
check(.22, (0, -.047, -.005), M['ink'], thick=.004, parent=b)
finish(sc, OUT, SAMPLES, target=(.1, 0, 1.5))
