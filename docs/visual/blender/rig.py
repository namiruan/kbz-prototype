# 김반장 히어로 3D — 모든 오브젝트가 함께 쓰는 조명 · 무대 · 카메라 · 렌더 설정
# 영화 조명의 기본(주광 · 보조광 · 테두리광)을 따른다.
#   주광  왼쪽 앞 위, 조금 따뜻한 흰빛, 중간 크기 — 형태와 또렷한 접지 그림자를 만든다
#   보조광 오른쪽 앞 낮게, 차가운 하늘빛, 주광의 1/4 — 그림자 쪽을 들여다볼 만큼만 연다
#   테두리광 오른쪽 뒤 위, 좁고 밝게 — 윤곽에 빛 테를 둘러 배경과 떼어 낸다
#   배경광 뒤 판에 빛 웅덩이 하나 — 가운데가 밝고 가장자리로 갈수록 어두워진다(자연 비네팅)
#   반사광 반사에만 보이는 길쭉한 판 — 광택 · 유리에 하이라이트 한 줄
# 글자는 따로 요청이 없으면 평면(두께·베벨 없음, 무광)으로 얹는다.
# 기본은 airy(밝은 스튜디오) — 레퍼런스 images/ref/style/diorama-site.jpg 처럼 밝고 맑게, 그림자는 짧고 옅게.
# 빛은 순백(#FFFFFF) — 흰 재질이 흰색으로 보이게. 블루 기운은 배경 위쪽 그라데이션에만.
# 배경은 흰빛에 가까운 옅은 블루 — 블루는 오브젝트가 맡고, 배경·주변광은 회색·검정으로도 짙은 블루로도 가지 않게.
# 색 변환은 Khronos PBR Neutral — 밝은 곳에서 채널이 따로 잘려 색조가 하늘색·보라로 갈라지는 것(화이트 밸런스 어긋남)을 막는다.
#   Standard 는 밝은 곳이 청록으로 틀어지고, AgX 는 뿌옇게 보여 쓰지 않는다.
# 다른 조명은 KBZ_LIGHT 로 고른다: three(3점) · side(측광) · top(무대 스포트) · window(블라인드 창문빛)
import bpy, math, bmesh, os
from mathutils import Vector

def hexc(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [a]

def _area(sc, name, loc, size, w, col, sy=None, target=(0, 0, 1), diffuse=True):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = w; l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy or size; l.color = hexc(col)[:3]
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if not diffuse: o.visible_diffuse = False; o.visible_volume_scatter = False
    return o

def backdrop(sc):
    bpy.ops.mesh.primitive_plane_add(size=1); fl = bpy.context.object; me = fl.data
    bm = bmesh.new(); N = 40; rows = [[bm.verts.new((x, -14, 0)) for x in (-20, 20)]]
    for i in range(1, N + 1):
        a = i / N * math.pi / 2; rows.append([bm.verts.new((x, 3 + math.sin(a) * 4, (1 - math.cos(a)) * 4)) for x in (-20, 20)])
    for i in range(N): bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
    top = [bm.verts.new((x, 7, 20)) for x in (-20, 20)]; bm.faces.new((rows[N][0], rows[N][1], top[1], top[0]))
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    m = bpy.data.materials.new('backdrop'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc('#A9C9F4'); b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .05
    me.materials.append(m)
    return fl

LIGHT = '#FFFFFF'  # 모든 빛이 같은 색온도 — 따뜻함·차가움을 섞지 않는다

def _spot(sc, name, loc, w, angle, blend, col, target, radius=.3):
    l = bpy.data.lights.new(name, 'SPOT'); l.energy = w; l.spot_size = math.radians(angle); l.spot_blend = blend; l.shadow_soft_size = radius; l.color = hexc(col)[:3]
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def _gobo(sc, loc, target, size=5, slats=7, fill=.45):
    # 블라인드 — 빛 앞에 가로 살을 세워 그림자 줄무늬를 만든다. 카메라 · 반사에는 보이지 않는다
    from mathutils import Matrix
    d = (Vector(target) - Vector(loc)).normalized()
    r = d.cross(Vector((0, 0, 1))).normalized(); u = r.cross(d).normalized()
    rot = Matrix((r, d, u)).transposed().to_4x4()   # 살의 x=가로(r), y=빛 방향(d), z=세로(u)
    for i in range(slats):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object
        o.matrix_world = Matrix.Translation(Vector(loc) + u * ((i - (slats - 1) / 2) * size / slats)) @ rot
        o.scale = (size * 1.6, .02, size / slats * fill)
        o.visible_camera = False; o.visible_glossy = False; o.visible_transmission = False

def p_three(sc, t):      # 3점 조명 — 주광·보조광·테두리광
    _area(sc, 'key', (-4.2, -4.6, 6.2), 2.4, 1150, LIGHT, target=t)
    _area(sc, 'fill', (6, -4.5, 1.6), 6, 320, LIGHT, target=t)
    _area(sc, 'rim', (3.4, 4.2, 4.4), 1.4, 1100, LIGHT, sy=3.5, target=t)
    _area(sc, 'bgpool', (0, 1.6, 3.0), 3.5, 300, LIGHT, target=(0, 6, 3.5))
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 700, LIGHT, sy=4, target=t, diffuse=False)
    return -1.30

def p_side(sc, t):       # 측광 — 옆에서 낮게 들어오는 빛 하나, 바닥에 긴 그림자. 보조광 없음
    _area(sc, 'key', (-7.5, -1.5, 2.6), 1.6, 1900, LIGHT, target=t)
    _area(sc, 'rim', (4.0, 4.5, 3.6), 1.2, 1300, LIGHT, sy=3, target=t)
    _area(sc, 'bounce', (3, -6, .4), 5, 260, LIGHT, target=t)
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 600, LIGHT, sy=4, target=t, diffuse=False)
    return -1.10

def p_top(sc, t):        # 무대 스포트 — 위에서 좁게 떨어지는 빛, 바닥에 빛 웅덩이, 가장자리는 어둡게
    _spot(sc, 'spot', (-.6, -1.2, 9), 9000, 30, .5, LIGHT, (0, 0, 0), radius=.5)
    _area(sc, 'rim', (3.0, 4.5, 3.8), 1.2, 1000, LIGHT, sy=3, target=t)
    _area(sc, 'fill', (0, -8, 2), 6, 160, LIGHT, target=t)
    _area(sc, 'bgpool', (0, 1.6, 3.0), 4, 160, LIGHT, target=(0, 6, 3.5))
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 600, LIGHT, sy=4, target=t, diffuse=False)
    return -1.20

def p_window(sc, t):     # 창문빛 — 블라인드 사이로 들어온 햇빛이 물체와 바닥에 줄무늬를 긋는다
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 9; sun.angle = math.radians(5); sun.color = hexc(LIGHT)[:3]
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    d = Vector((-1, -.55, .9)).normalized()          # 빛이 오는 쪽
    so.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    _gobo(sc, tuple(Vector(t) + d * 4.0), t, size=6, slats=14, fill=.4)
    _area(sc, 'fill', (6, -4.5, 1.6), 6, 380, LIGHT, target=t)
    _area(sc, 'rim', (3.4, 4.2, 4.4), 1.4, 900, LIGHT, sy=3.5, target=t)
    _area(sc, 'bgpool', (0, 1.6, 3.0), 3.5, 200, LIGHT, target=(0, 6, 3.5))
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 600, LIGHT, sy=4, target=t, diffuse=False)
    return -1.40

def _gradient_backdrop(floor='#E2E7EE', top='#86A6CF', z0=.2, z1=5.5, glow=.3):
    # 레퍼런스(diorama-site)처럼 바닥은 거의 흰 하늘빛, 위로 갈수록 블루. 빛을 받아 그림자는 그대로 진다
    m = bpy.data.materials['backdrop']; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mr.inputs['From Min'].default_value = z0; mr.inputs['From Max'].default_value = z1
    ramp.color_ramp.interpolation = 'EASE'
    ramp.color_ramp.elements[0].color = hexc(floor); ramp.color_ramp.elements[1].color = hexc(top)
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    # 배경색이 조명에 따라 회색으로 죽지 않게 — 같은 그라데이션을 약하게 스스로 빛나게 한다(그림자는 그대로 진다)
    nt.links.new(ramp.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow

def p_airy(sc, t):       # 밝은 스튜디오 — 위에서 큰 소프트박스 하나, 앞에서 부드러운 보조. 그림자는 짧고 옅게
    _gradient_backdrop()
    _area(sc, 'top', (-1.5, -2.5, 9), 9, 1400, LIGHT, sy=7, target=t)
    _area(sc, 'front', (1, -10, 3.5), 8, 380, LIGHT, sy=4, target=t)
    _area(sc, 'rim', (3.4, 4.2, 4.4), 2.5, 500, LIGHT, sy=4, target=t)
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 500, LIGHT, sy=4, target=t, diffuse=False)
    return -1.15

PRESETS = {'airy': p_airy, 'three': p_three, 'side': p_side, 'top': p_top, 'window': p_window}

def setup(sc, out, samples=64, res=900, target=(0, 0, 1.0), cam_loc=(3.6, -10.5, 4.6), lens=85):
    backdrop(sc)
    preset = os.environ.get('KBZ_LIGHT', 'airy')
    exp = PRESETS[preset](sc, target)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    if preset == 'airy': bg.inputs['Color'].default_value = hexc('#EEF1F5'); bg.inputs['Strength'].default_value = .8
    else: bg.inputs['Color'].default_value = hexc('#4F8BE8'); bg.inputs['Strength'].default_value = .85  # 그림자를 회색이 아니라 블루로 채운다
    cam = bpy.data.cameras.new('cam'); cam.lens = lens
    cam.dof.use_dof = True; cam.dof.aperture_fstop = 5.6; cam.dof.focus_distance = (Vector(cam_loc) - Vector(target)).length
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = cam_loc; co.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 8
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'; sc.view_settings.exposure = exp
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = out
