# 김반장 히어로 3D — 모든 오브젝트가 함께 쓰는 조명 · 무대 · 카메라 · 렌더 설정
# 영화 조명의 기본(주광 · 보조광 · 테두리광)을 따른다.
#   주광  왼쪽 앞 위, 조금 따뜻한 흰빛, 중간 크기 — 형태와 또렷한 접지 그림자를 만든다
#   보조광 오른쪽 앞 낮게, 차가운 하늘빛, 주광의 1/4 — 그림자 쪽을 들여다볼 만큼만 연다
#   테두리광 오른쪽 뒤 위, 좁고 밝게 — 윤곽에 빛 테를 둘러 배경과 떼어 낸다
#   배경광 뒤 판에 빛 웅덩이 하나 — 가운데가 밝고 가장자리로 갈수록 어두워진다(자연 비네팅)
#   반사광 반사에만 보이는 길쭉한 판 — 광택 · 유리에 하이라이트 한 줄
# 글자는 따로 요청이 없으면 평면(두께·베벨 없음, 무광)으로 얹는다.
# 주변광(world)은 아주 낮게 — 대비가 살아 있게.
# 색 변환은 Standard + Medium Contrast — AgX 는 채도와 검정을 들어 올려 뿌옇게 보인다.
import bpy, math, bmesh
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
    b.inputs['Base Color'].default_value = hexc('#AFC8E8'); b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .05
    me.materials.append(m)
    return fl

LIGHT = '#EEF4FC'  # 모든 빛이 같은 색온도 — 따뜻함·차가움을 섞지 않는다

def setup(sc, out, samples=64, res=900, target=(0, 0, 1.0), cam_loc=(3.6, -10.5, 4.6), lens=85):
    backdrop(sc)
    _area(sc, 'key', (-4.2, -4.6, 6.2), 2.4, 1150, LIGHT, target=target)                # 주광
    _area(sc, 'fill', (6, -4.5, 1.6), 6, 170, LIGHT, target=target)                  # 보조광 — 약하게
    _area(sc, 'rim', (3.4, 4.2, 4.4), 1.4, 1100, LIGHT, sy=3.5, target=target)        # 테두리광
    _area(sc, 'bgpool', (0, 1.6, 3.0), 3.5, 300, LIGHT, target=(0, 6, 3.5))            # 뒤 판의 빛 웅덩이
    _area(sc, 'spec', (-2.2, -6.5, 3.0), .6, 700, LIGHT, sy=4, target=target, diffuse=False)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = hexc('#BFD3EC'); bg.inputs['Strength'].default_value = .12
    cam = bpy.data.cameras.new('cam'); cam.lens = lens
    cam.dof.use_dof = True; cam.dof.aperture_fstop = 5.6; cam.dof.focus_distance = (Vector(cam_loc) - Vector(target)).length
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = cam_loc; co.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 8
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium Contrast'; sc.view_settings.exposure = -1.2
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = out
