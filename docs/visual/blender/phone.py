# ① 휴대폰 — 실제 기기처럼: 내추럴 티타늄 테(얇고 평평한 옆면), 검은 유리 앞판, 실제 앱 화면
# 화면(screen.png)은 face-attendance-worker.html?screen=w-cam-ok(출근 인증 성공)를 375×812 · 3배로 찍어 모서리를 둥글게 깎은 것.
# 카메라 미리보기 사진은 3D 아이콘풍 근로자로 바꿔 찍었다 — Figma「제목 없음」 1118:5222 를 참고해 생성(scratchpad 의 avatar3d.png, 크기 80% · 위치 62%).
# 그 화면은 Figma 「[현장소장] 앱 디자인 리뉴얼 시안」을 따른다.
import bpy, math, os, sys, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/phone.png')
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
root = empty('phone', (0, 0, 1.6), (math.radians(-6), math.radians(4), math.radians(-20))); root.scale = (1.3,) * 3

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

frame = mat('frame', '#D9DCE1', .32, .2, .2, metal=1.)             # 내추럴 티타늄 — 헤어라인 금속, 쨍한 색 없이
tex(frame, 'brush')
black = mat('black', '#070B14', .05, 1, .02)                       # 앞 유리 — 검은 광택
slab(W, H, R, D, 0, frame, .018)                                   # 몸체(테) — 옆면은 평평하게, 모서리만 살짝
slab(W - .016, H - .016, R - .008, .01, -D / 2 - .001, black, .003)  # 앞 유리판

# 화면 — 앱 화면 이미지. 스스로 빛나고 위에 얇은 유리 반사
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -D / 2 - .0072, 0), rotation=(math.pi / 2, 0, 0))
scr = bpy.context.object; scr.scale = (1.0, 2.167, 1); scr.parent = root
sm = bpy.data.materials.new('screen'); sm.use_nodes = True; nt = sm.node_tree; nt.nodes.clear()
img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(os.path.join(HERE, 'screen.png')); img.interpolation = 'Cubic'
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 2.2
gls = nt.nodes.new('ShaderNodeBsdfGlossy'); gls.inputs['Roughness'].default_value = .02; gls.inputs['Color'].default_value = (1, 1, 1, 1)
fr = nt.nodes.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.5
add = nt.nodes.new('ShaderNodeMixShader')
tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(img.outputs['Color'], em.inputs['Color'])
nt.links.new(fr.outputs['Fac'], add.inputs['Fac']); nt.links.new(em.outputs[0], add.inputs[1]); nt.links.new(gls.outputs[0], add.inputs[2])
nt.links.new(img.outputs['Alpha'], mx.inputs['Fac']); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(add.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], out.inputs['Surface'])
scr.data.materials.append(sm)
# 카메라 섬(검은 알약) · 옆 버튼
isl = slab(.22, .066, .032, .004, -D / 2 - .008, black, .0015); isl.location.z = H / 2 - .1
for z, l in ((.62, .2), (.36, .2)): rbox((.016, .04, l), (-W / 2 - .004, 0, z), frame, .008, parent=root)
rbox((.016, .04, .32), (W / 2 + .004, 0, .45), frame, .008, parent=root)
finish(sc, OUT, SAMPLES, target=(.1, 0, 1.6))
