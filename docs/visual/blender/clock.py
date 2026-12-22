# 김반장 3D 파일럿 — 둥근 시계 (Blender Cycles)
import bpy, math, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/clock.png'
SAMPLES = int(sys.argv[sys.argv.index('--') + 2]) if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 2 else 96
FONT = '/tmp/claude-0/s/526467462049/scratchpad/font/package/dist/public/static/Pretendard-ExtraBold.otf'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hexc(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [a]

def mat(name, col, rough=.32, coat=1., coat_r=.06, metal=0., sss=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = coat_r
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (.4, .6, 1.0)
    b.inputs['Subsurface Scale'].default_value = .05
    return m

def tex(m, kind):
    """표면 결 — grain: 고운 무광 플라스틱 입자 / brush: 한 방향 헤어라인(알루미늄)"""
    nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bump = nt.nodes.new('ShaderNodeBump'); co = nt.nodes.new('ShaderNodeTexCoord')
    if kind == 'grain':
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 900; n.inputs['Detail'].default_value = 2
        nt.links.new(co.outputs['Object'], n.inputs['Vector']); bump.inputs['Strength'].default_value = .14
    else:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 600)
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 8
        nt.links.new(co.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        bump.inputs['Strength'].default_value = .12
        bs.inputs['Anisotropic'].default_value = .75
    nt.links.new(n.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m

def glass(name, col, rough):
    m = mat(name, col, rough, 0, .1); bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Transmission Weight'].default_value = 1; bs.inputs['IOR'].default_value = 1.45
    return m

# 부품마다 재질을 나눈다 — 광택(래커) · 반광(세라믹) · 무광(소프트터치) · 헤어라인 금속 · 유리
M = {
    'shell': tex(mat('shell', '#1E5BD6', .62, 0, .5, sss=.06), 'grain'),        # 몸통 — 무광 소프트터치
    'lacquer': mat('lacquer', '#1A55D2', .16, 1, .03),                          # 종 — 광택 래커
    'rim': mat('rim', '#8DBDF0', .22, 1, .05),                                  # 테 — 광택
    'face': mat('face', '#F8F8F8', .34, .35, .2, sss=.2),                       # 문자판 — 반광 세라믹
    'deep': mat('deep', '#0D42B4', .2, 1, .04),                                 # 바늘 — 광택
    'tick': tex(mat('tick', '#1E5BD6', .58, 0, .5), 'grain'),                   # 눈금 — 무광
    'dot': mat('dot', '#8DBDF0', .5, 0, .5),
    'alu': tex(mat('alu', '#C9D3E1', .28, 0, .5, metal=1.), 'brush'),           # 손잡이 · 꼭지 — 헤어라인 알루미늄
    'rubber': tex(mat('rubber', '#0D3A9E', .85, 0, .5), 'grain'),               # 다리 — 고무
    'chip': tex(mat('chip', '#1E5BD6', .6, 0, .5), 'grain'),                    # 칩 — 무광
    'ink': mat('ink', '#FFFFFF', .7, 0, .3),                                    # 칩 글자 — 평면 무광(입체·광택 없음)
    'glass': glass('glass', '#FFFFFF', .06),                                    # 문자판 덮개 — 맑은 유리
}

def smooth(o, bevel=.06, seg=6, sub=0):
    bpy.context.view_layer.objects.active = o
    if bevel:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = False
    if sub:
        s = o.modifiers.new('sd', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    for p in o.data.polygons: p.use_smooth = True
    return o

def put(o, m, parent=None):
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def cyl(r, d, loc, m, rot=(math.pi / 2, 0, 0), bevel=.06, verts=96, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; smooth(o, bevel, 8); return put(o, m, parent)

def rbox(size, loc, m, bevel=.04, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    smooth(o, bevel, 8); return put(o, m, parent)

def cone(r1, r2, d, loc, m, rot=(0, 0, 0), bevel=.02, parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; smooth(o, bevel, 6); return put(o, m, parent)
def sphere(r, loc, m, scale=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    return put(o, m, parent)

root = bpy.data.objects.new('clock', None); sc.collection.objects.link(root)
root.location = (0, 0, 1.075); root.rotation_euler = (0, 0, math.radians(-16))

# 몸통 — 파란 테 + 흰 판(살짝 오목하게 안으로)
cyl(1.0, .52, (0, .06, 0), M['shell'], bevel=.2, parent=root)
cyl(.84, .12, (0, -.2, 0), M['face'], bevel=.05, parent=root)
# 유리 덮개 — 납작한 돔
gl = sphere(.86, (0, -.25, 0), M['glass'], scale=(1, .2, 1), parent=root)
sd = gl.modifiers.new('sd', 'SOLIDIFY'); sd.thickness = .015; sd.offset = -1   # 속이 빈 얇은 유리
bpy.context.view_layer.objects.active = gl
gl.visible_shadow = False   # 유리가 문자판에 그림자를 드리워 회색이 되지 않게
bpy.ops.mesh.primitive_torus_add(major_radius=.9, minor_radius=.075, location=(0, -.24, 0), rotation=(math.pi / 2, 0, 0), major_segments=128, minor_segments=24)
t = bpy.context.object; [setattr(p, 'use_smooth', True) for p in t.data.polygons]; put(t, M['rim'], root)

# 시간표 고리 — 문자판 안쪽에 한 시간씩 칸이 둘러 있다. 07~17시 열 칸이 차례로 차오른다(anim_obj 가 seg 를 키운다)
import bmesh
def arcseg(h, r0, r1, y, m, name, gap=2.2, th=.035):
    a0 = math.radians(h * 30 + gap / 2); a1 = math.radians((h + 1) * 30 - gap / 2); n = 16
    bm = bmesh.new(); vs = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; vs.append(bm.verts.new((math.sin(a) * r1, y, math.cos(a) * r1)))
    for i in range(n, -1, -1):
        a = a0 + (a1 - a0) * i / n; vs.append(bm.verts.new((math.sin(a) * r0, y, math.cos(a) * r0)))
    bm.faces.new(vs); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = th; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .012; bv.segments = 4; bv.limit_method = 'ANGLE'
    for pg in me.polygons: pg.use_smooth = True
    return put(o, m, root)
M['slot'] = mat('slot', '#DCE7F5', .55, 0, .5)                        # 빈 칸 — 옅은 회청 무광
M['fill'] = mat('fill', '#2F6BE0', .25, .8, .06)                      # 찬 칸 — 광택 블루
for h in range(7, 17):
    o = arcseg(h % 12, .5, .7, -.285, M['fill'], 'seg%02d' % h, gap=3.5)

# 바늘 — 중심을 축으로 도는 빈 객체에 붙인다. 07:00
def hand(L, w, m, ang, y):
    piv = bpy.data.objects.new('piv', None); sc.collection.objects.link(piv); piv.parent = root; piv.location = (0, y, 0)
    rbox((w, .05, L), (0, 0, L / 2 - .08), m, w * .45, parent=piv)
    piv.rotation_euler = (0, ang, 0)
    return piv
hand(.46, .1, M['deep'], math.radians(210), -.31)      # 시침 7시
hand(.66, .075, M['deep'], 0, -.36)                    # 분침 12
cyl(.085, .1, (0, -.4, 0), M['alu'], bevel=.03, parent=root)

# 종 둘 + 손잡이
for s in (-1, 1):
    b = sphere(.3, (.62 * s, .1, .9), M['lacquer'], scale=(1, 1, .72), parent=root); b.rotation_euler = (0, math.radians(32 * s), 0)
    sphere(.07, (.82 * s, .1, 1.08), M['alu'], parent=root)
    # 다리는 두지 않는다 — 몸통만으로 선다
bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.05, location=(0, .1, 1.08), rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=16)
h = bpy.context.object; [setattr(p, 'use_smooth', True) for p in h.data.polygons]; put(h, M['alu'], root)

import os, sys as _s; _s.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig
rig.setup(sc, OUT, SAMPLES, target=(.1, 0, 1.05))
bpy.ops.render.render(write_still=True)
