# 김반장 히어로 3D — 오브젝트들이 함께 쓰는 재질 · 도형 도우미
# 재질 규칙: 넓은 면은 무광(소프트터치), 작고 둥근 곳만 광택, 금속은 헤어라인 알루미늄, 흰색은 순백 반광.
# 글자는 따로 요청이 없으면 평면(두께·베벨 없음, 무광).
import bpy, math, os, sys
from mathutils import Vector

def args(default_out):
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    return (a[0] if a else default_out), (int(a[1]) if len(a) > 1 else 64)

FONT_DIR = os.environ.get('KBZ_FONT_DIR', '')
def font(w='ExtraBold'):
    return bpy.data.fonts.load(os.path.join(FONT_DIR, 'Pretendard-%s.otf' % w))

def hexc(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [a]

def mat(name, col, rough=.32, coat=1., coat_r=.06, metal=0., sss=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(col); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = coat_r; b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (.4, .6, 1.0); b.inputs['Subsurface Scale'].default_value = .05
    return m

def tex(m, kind):
    nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bump = nt.nodes.new('ShaderNodeBump'); co = nt.nodes.new('ShaderNodeTexCoord')
    if kind == 'grain':
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 900; n.inputs['Detail'].default_value = 2
        nt.links.new(co.outputs['Object'], n.inputs['Vector']); bump.inputs['Strength'].default_value = .14
    else:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 600)
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 8
        nt.links.new(co.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        bump.inputs['Strength'].default_value = .12; bs.inputs['Anisotropic'].default_value = .75
    nt.links.new(n.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m

def glass(name, col='#FFFFFF', rough=.06):
    m = mat(name, col, rough, 0, .1); bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Transmission Weight'].default_value = 1; bs.inputs['IOR'].default_value = 1.45
    return m

def glow(name, col, strength=2.):
    m = mat(name, col, .5, 0, .5); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = hexc(col); b.inputs['Emission Strength'].default_value = strength
    return m

def materials():
    return {
        'shell': tex(mat('shell', '#1E5BD6', .62, 0, .5, sss=.06), 'grain'),   # 넓은 몸통 — 무광 소프트터치
        'lacquer': mat('lacquer', '#1A55D2', .16, 1, .03),                     # 작고 둥근 포인트 — 광택 래커
        'rim': mat('rim', '#8DBDF0', .22, 1, .05),                             # 하늘색 테 — 광택
        'sky': tex(mat('sky', '#8DBDF0', .55, 0, .5), 'grain'),                # 하늘색 — 무광
        'white': mat('white', '#F8F8F8', .34, .35, .2, sss=.2),                # 흰 판 — 반광 세라믹
        'paper': tex(mat('paper', '#F8F8F8', .7, 0, .5, sss=.1), 'grain'),     # 종이 — 무광
        'deep': mat('deep', '#0D42B4', .2, 1, .04),                            # 짙은 블루 — 광택
        'line': mat('line', '#C9D8EC', .6, 0, .5),                             # 종이 위 회청 줄
        'alu': tex(mat('alu', '#C9D3E1', .28, 0, .5, metal=1.), 'brush'),      # 헤어라인 알루미늄
        'rubber': tex(mat('rubber', '#0D3A9E', .85, 0, .5), 'grain'),
        'chip': tex(mat('chip', '#1E5BD6', .6, 0, .5), 'grain'),
        'ink': mat('ink', '#FFFFFF', .7, 0, .3),                               # 흰 글자 — 평면 무광
        'inkb': mat('inkb', '#1E5BD6', .7, 0, .3),                             # 파란 글자 — 평면 무광
        'glass': glass('glass'),
        'scan': glow('scan', '#8DBDF0', 3.),
        'kakao': mat('kakao', '#FEE500', .45, .5, .1),                         # 카카오 노랑 — 카카오 요소에만
    }

def smooth(o, bevel=.06, seg=6, sub=0):
    bpy.context.view_layer.objects.active = o
    if bevel:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if sub:
        s = o.modifiers.new('sd', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    for p in o.data.polygons: p.use_smooth = True
    return o

def put(o, m, parent=None):
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    e.location = loc; e.rotation_euler = rot
    if parent: e.parent = parent
    return e

def cyl(r, d, loc, m, rot=(math.pi / 2, 0, 0), bevel=.06, verts=96, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; smooth(o, bevel, 8); return put(o, m, parent)

def cone(r1, r2, d, loc, m, rot=(0, 0, 0), bevel=.02, parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; smooth(o, bevel, 6); return put(o, m, parent)

def rbox(size, loc, m, bevel=.04, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    smooth(o, min(bevel, min(size) * .499), 8); return put(o, m, parent)

def sphere(r, loc, m, scale=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    return put(o, m, parent)

def torus(R, r, loc, m, rot=(math.pi / 2, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=20)
    o = bpy.context.object; [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return put(o, m, parent)

def text(body, size, loc, m, f, rot=(math.pi / 2, 0, 0), parent=None, align='CENTER'):
    """평면 글자 — 두께 · 베벨 없음"""
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.object; t.data.body = body; t.data.font = f; t.data.size = size
    t.data.align_x = align; t.data.align_y = 'CENTER'; t.data.extrude = 0; t.data.bevel_depth = 0
    return put(t, m, parent)

def check(size, loc, m, rot=(0, 0, 0), thick=.06, parent=None):
    """✓ — 둥근 막대 둘. 앞(-y)을 본다"""
    e = empty('check', loc, rot, parent)
    w = size * .17
    # 두 막대가 꺾이는 점(바닥 꼭짓점)에서 만나게 — 짧은 쪽은 왼쪽 위로, 긴 쪽은 오른쪽 위로
    vx, vz = -size * .12, -size * .28; La, Lb = size * .42, size * .78
    aa, ab = math.radians(135), math.radians(48)
    rbox((La + w, thick, w), (vx + math.cos(aa) * La / 2, 0, vz + math.sin(aa) * La / 2), m, w * .49, rot=(0, -aa, 0), parent=e)
    rbox((Lb + w, thick, w), (vx + math.cos(ab) * Lb / 2, 0, vz + math.sin(ab) * Lb / 2), m, w * .49, rot=(0, -ab, 0), parent=e)
    return e

def curve_tube(points, r, m, parent=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for p, co in zip(sp.bezier_points, points):
        p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.use_fill_caps = True
    o = bpy.data.objects.new('tube', cu); bpy.context.scene.collection.objects.link(o)
    return put(o, m, parent)

def finish(sc, out, samples, target=(.1, 0, 1.05)):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import rig
    rig.setup(sc, out, samples, target=target)
    bpy.ops.render.render(write_still=True)

def flat_check(r, depth, parent):
    """배지 위 ✓ — 막대 둘을 겹치면 겹친 곳이 회색으로 갈라져서, 꺾인 한 줄 관을 앞뒤로 눌러 납작한 띠로.
    반사 없이 고르게 흰 무광. r = 배지 반지름, depth = 배지 두께"""
    k = r / .26
    cu = bpy.data.curves.new('chk', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .032 * k; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(2)
    for pt, (x, z) in zip(sp.points, ((-.105, .0), (-.03, -.075), (.115, .085))):
        pt.co = (x * k, 0, z * k, 1)
    ck = bpy.data.objects.new('check', cu); bpy.context.scene.collection.objects.link(ck)
    ck.location = (0, -depth / 2 - .005, -.005 * k); ck.scale = (1, .28, 1)
    m = mat('ckw', '#FFFFFF', .95, 0, .5); bk = m.node_tree.nodes['Principled BSDF']
    bk.inputs['Specular IOR Level'].default_value = 0; bk.inputs['Emission Color'].default_value = (1, 1, 1, 1); bk.inputs['Emission Strength'].default_value = .45
    return put(ck, m, parent)
