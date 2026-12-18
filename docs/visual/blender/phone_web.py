# 웹 히어로용 큰 휴대폰 — 배경 없이(투명) 렌더하고, 화면 네 모서리의 화면 좌표를 JSON 으로 남긴다.
# 화면 내용(앱 화면 · 스캔선 · 체크)은 웹에서 그 네 점에 맞춰 얹는다.
import bpy, math, os, sys, bmesh, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import rig
from kit import args, mat, tex, rbox, hexc, put
OUT, SAMPLES = args('/tmp/phone_web.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
D2R = math.radians
# ── 큰 휴대폰 (phone.py 와 같은 몸체) ──
root = bpy.data.objects.new('phone', None); sc.collection.objects.link(root)
root.location = (0, 0, 1.4); root.rotation_euler = (0, 0, D2R(float(os.environ.get('KBZ_RZ', -14)))); root.scale = (1.25,) * 3
W, H, D, R = 1.08, 2.24, .085, .17
def outline(w, h, r, n=12):
    pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + i * 90 / n); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts
def slab(w, h, r, d, y, m, bevel):
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x, 0, z)) for x, z in outline(w, h, r)])
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); o.location = (0, y, 0)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = d; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 8; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, root)
frame = mat('frame', '#2C57C9', .22, 1, .05, metal=.35)   # 레퍼런스처럼 코발트 블루 광택 테
black = mat('black', '#0C1E52', .05, 1, .02)
slab(W, H, R, D, 0, frame, .018); slab(W - .016, H - .016, R - .008, .01, -D / 2 - .001, black, .003)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -D / 2 - .0072, 0), rotation=(math.pi / 2, 0, 0))
scr = bpy.context.object; scr.scale = (1.0, 2.167, 1); scr.parent = root
scr.data.materials.append(mat('off', '#05070C', .04, 1, .02)); scr.hide_render = True
isl = slab(.22, .066, .032, .004, -D / 2 - .008, black, .0015); isl.location.z = H / 2 - .1
for z, l in ((.62, .2), (.36, .2)): rbox((.016, .04, l), (-W / 2 - .004, 0, z), frame, .008, parent=root)
rbox((.016, .04, .32), (W / 2 + .004, 0, .45), frame, .008, parent=root)

rig.setup(sc, OUT, SAMPLES, res=2400, target=(0, 0, 1.4), cam_loc=(2.6, -10.5, 4.0), lens=60)
sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
for o in sc.objects:
    if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('backdrop'): o.is_shadow_catcher = True
bpy.context.view_layer.update()
cam = sc.camera; R = sc.render.resolution_x
pts = []
for x, y in ((-.5, .5), (.5, .5), (.5, -.5), (-.5, -.5)):   # 왼쪽 위 → 오른쪽 위 → 오른쪽 아래 → 왼쪽 아래
    w = scr.matrix_world @ Vector((x, y, 0)); v = world_to_camera_view(sc, cam, w)
    pts.append([round(v.x * R, 2), round((1 - v.y) * R, 2)])
json.dump({'res': R, 'screen': pts}, open(OUT.replace('.png', '.json'), 'w'))
bpy.ops.render.render(write_still=True)
