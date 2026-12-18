# 김반장 3D 파일럿 — 둥근 시계 (Blender Cycles)
import bpy, math, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/clock.png'
SAMPLES = int(sys.argv[sys.argv.index('--') + 2]) if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 2 else 96
FONT = __import__('os').environ.get('KBZ_FONT', 'Pretendard-ExtraBold.otf')   # npm 패키지 pretendard 의 dist/public/static 에 있다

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
    'face': mat('face', '#F6F9FD', .34, .35, .2, sss=.2),                       # 문자판 — 반광 세라믹
    'deep': mat('deep', '#0D42B4', .2, 1, .04),                                 # 바늘 — 광택
    'tick': tex(mat('tick', '#1E5BD6', .58, 0, .5), 'grain'),                   # 눈금 — 무광
    'dot': mat('dot', '#8DBDF0', .5, 0, .5),
    'alu': tex(mat('alu', '#C9D3E1', .28, 0, .5, metal=1.), 'brush'),           # 손잡이 · 꼭지 — 헤어라인 알루미늄
    'rubber': tex(mat('rubber', '#0D3A9E', .85, 0, .5), 'grain'),               # 다리 — 고무
    'chip': tex(mat('chip', '#1E5BD6', .6, 0, .5), 'grain'),                    # 칩 — 무광
    'ink': mat('ink', '#FFFFFF', .25, .8, .05),                                 # 칩 글자 — 광택
    'glass': glass('glass', '#F2F8FF', .06),                                    # 문자판 덮개 — 맑은 유리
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

# 눈금 — 12 · 3 · 6 · 9 는 파랑 굵게, 나머지는 하늘색 점
for i in range(12):
    a = i / 12 * math.tau; big = i % 3 == 0; r = .66
    x, z = math.sin(a) * r, math.cos(a) * r
    if big: rbox((.075, .05, .2), (x, -.28, z), M['tick'], .03, rot=(0, -a, 0), parent=root)
    else: sphere(.035, (x, -.27, z), M['dot'], parent=root)

# 바늘 — 중심을 축으로 도는 빈 객체에 붙인다. 07:00
def hand(L, w, m, ang, y):
    piv = bpy.data.objects.new('piv', None); sc.collection.objects.link(piv); piv.parent = root; piv.location = (0, y, 0)
    rbox((w, .05, L), (0, 0, L / 2 - .08), m, w * .45, parent=piv)
    piv.rotation_euler = (0, ang, 0)
    return piv
hand(.46, .1, M['deep'], math.radians(210), -.31)      # 시침 7시
hand(.66, .075, M['deep'], 0, -.36)                    # 분침 12
cyl(.085, .1, (0, -.4, 0), M['alu'], bevel=.03, parent=root)

# 종 둘 + 손잡이 + 다리
for s in (-1, 1):
    b = sphere(.3, (.62 * s, .1, .9), M['lacquer'], scale=(1, 1, .72), parent=root); b.rotation_euler = (0, math.radians(32 * s), 0)
    sphere(.07, (.82 * s, .1, 1.08), M['alu'], parent=root)
    f = cyl(.11, .14, (.55 * s, .06, -.98), M['rubber'], rot=(0, 0, 0), bevel=.05, parent=root); f.rotation_euler = (0, math.radians(-25 * s), 0)
bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.05, location=(0, .1, 1.08), rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=16)
h = bpy.context.object; [setattr(p, 'use_smooth', True) for p in h.data.polygons]; put(h, M['alu'], root)

# 출근 칩 — 파란 알약 + 흰 글자(입체)
chip = bpy.data.objects.new('chip', None); sc.collection.objects.link(chip); chip.parent = root
chip.location = (.78, -.55, -.78); chip.rotation_euler = (0, 0, math.radians(8))
bpy.ops.mesh.primitive_cube_add(size=1); c = bpy.context.object; c.scale = (1.15, .22, .36); bpy.ops.object.transform_apply(scale=True)
smooth(c, .17, 10); put(c, M['chip'], chip)
font = bpy.data.fonts.load(FONT)
bpy.ops.object.text_add(location=(0, -.115, -.005), rotation=(math.pi / 2, 0, 0))
tx = bpy.context.object; tx.data.body = '07:00 출근'; tx.data.font = font; tx.data.size = .23
tx.data.align_x = 'CENTER'; tx.data.align_y = 'CENTER'; tx.data.extrude = .015; tx.data.bevel_depth = .004
tx.data.materials.append(M['ink']); tx.parent = chip

# 바닥 — 그림자만 받는다
# 바닥 — 뒤로 휘어 올라가는 하늘빛 배경판(이음매 없는 무한 배경). 그림자가 푸르게 진다
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); fl = bpy.context.object
me = fl.data; import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.clear()
N = 40; rows = []
for i in range(N + 1):
    a = i / N * math.pi / 2; y = 3 + math.sin(a) * 4 if i else -14; z = (1 - math.cos(a)) * 4
    if i == 0: y, z = -14, 0
    rows.append([bm.verts.new((x, y, z)) for x in (-20, 20)])
# 앞쪽 평평한 바닥(-14 → 3) 다음 원호로 위로
rows[0] = [bm.verts.new((x, -14, 0)) for x in (-20, 20)]
for i in range(N):
    bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
top = [bm.verts.new((x, 7, 20)) for x in (-20, 20)]
bm.faces.new((rows[N][0], rows[N][1], top[1], top[0]))
bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
fm = mat('floor', '#EAF5FE', .9, 0, .5); fm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .1
fl.data.materials.append(fm)

# 조명 — 큰 소프트박스(왼쪽 위 주광) · 오른쪽 보조 · 뒤 테두리 · 위 띠
def area(name, loc, size, w, col='#FFFFFF', shape='RECTANGLE', sy=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = w; l.shape = shape; l.size = size; l.size_y = sy or size; l.color = hexc(col)[:3]
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    d = Vector((0, 0, 1)) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return o
area('key', (-4, -5, 9), 12, 1500, '#FFFFFF')
area('fill', (5.5, -3.5, 2.5), 4, 260, '#DDEBFF')
area('rim', (2.5, 5, 4.5), 6, 380, '#E6F1FF')
area('top', (0, -1, 8), 8, 200, '#FFFFFF', sy=4)
st = area('strip', (-2.2, -6.5, 3.0), .6, 900, '#FFFFFF', sy=4)   # 유리 · 래커에 맺히는 길쭉한 하이라이트 — 반사에만 보인다
st.visible_diffuse = False; st.visible_volume_scatter = False

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = hexc('#DCEBFA'); bg.inputs['Strength'].default_value = 1.4

cam = bpy.data.cameras.new('cam'); cam.lens = 85
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (3.6, -10.5, 4.6)
co.rotation_euler = (Vector((.1, 0, 1.05)) - co.location).to_track_quat('-Z', 'Y').to_euler()

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 8
sc.render.film_transparent = False
sc.render.resolution_x = sc.render.resolution_y = 900
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -1.25
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
