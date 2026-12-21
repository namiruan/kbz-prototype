# ⑤ 네 조각 방패 — 4대보험. 네 조각이 맞물리고 가운데 ✓
import bpy, math, os, sys, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/shield.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
root = empty('shield', (0, 0, 1.35), (0, 0, math.radians(-18)))

def shield_outline(n=40):
    # 오른쪽 절반: 위 가운데 → 둥근 위 모서리 → 옆선 → 아래 꼭짓점. 왼쪽은 거울
    from mathutils import Vector
    def bez(p0, p1, p2, p3, t):
        return tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))
    right = [bez((0, 1.05), (.45, 1.05), (.75, .98), (.98, .82), i / n) for i in range(n)]
    right += [bez((.98, .82), (1.02, .1), (.8, -.75), (0, -1.3), i / n) for i in range(n + 1)]
    left = [(-x, z) for x, z in reversed(right[1:-1])]
    return right + left

def piece(q, m, gap=.03):
    # q: 0 오른쪽 위, 1 오른쪽 아래, 2 왼쪽 아래, 3 왼쪽 위 — 가로 경계는 z=.05
    bm = bmesh.new()
    vs = [bm.verts.new((x, 0, z)) for x, z in shield_outline()]
    bm.faces.new(vs)
    sx = 1 if q in (0, 1) else -1; sz = 1 if q in (0, 3) else -1
    # 반대편을 잘라 낸다(가운데 틈 만큼 더)
    g = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=g, plane_co=(sx * gap, 0, 0), plane_no=(sx, 0, 0), clear_inner=True)
    g = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=g, plane_co=(0, 0, .05 + sz * gap), plane_no=(0, 0, sz), clear_inner=True)
    bmesh.ops.contextual_create(bm, geom=bm.edges[:]) if not bm.faces else None
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .32; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .09; bv.segments = 8; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, root)

# 네 조각은 명도를 달리한다 — 왼쪽 위가 가장 밝고 시계 방향으로 짙어진다. 광택 · 무광도 섞는다
M['pale'] = mat('pale', '#C6DDF7', .3, .6, .08)
for q, m in enumerate((M['sky'], M['shell'], M['deep'], M['pale'])):   # 오른쪽 위 · 오른쪽 아래 · 왼쪽 아래 · 왼쪽 위
    piece(q, m)
# 가운데 흰 원판 + 파란 ✓
cyl(.4, .12, (0, -.19, .05), M['white'], bevel=.05, parent=root)
check(.48, (0, -.272, .05), M['inkb'], thick=.004, parent=root)   # 원판이 1.14배로 튈 때 앞면(-.258)에 묻히지 않게 앞으로
finish(sc, OUT, SAMPLES, target=(0, 0, 1.25))
