# 순환 ② 출역 집계 — 떠 있는 흰 받침의 홈에서 막대 셋이 차례로 솟는다(옅은 하늘 → 하늘 → 파랑). 모두 무광
#   card-reader-2027.html 순환 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_bars
#   막대는 윗면이 평평한 각기둥(모서리만 굴림) — 둥근 머리면 그래프로 읽히지 않는다
#   높이는 쉐이프 키 'low'(윗면이 바닥까지 내려간 모양)로 바꾼다. 굴림(베벨)은 그 뒤에 걸려, 자라는 동안에도 모서리가 찌그러지지 않는다
import bpy, bmesh, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_bars.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .62, 0, .5, sss=.12), 'grain')       # 받침 — 무광 흰색
M['mpale'] = tex(mat('mpale', '#C8DDF6', .62, 0, .5, sss=.06), 'grain')         # 옅은 하늘 — 무광
M['mgroove'] = mat('mgroove', '#C9D8EC', .7, 0, .5)                            # 홈 바닥 — 그늘진 회청
root = empty('cyc_bars', (0, 0, .5), (0, 0, math.radians(-20)))   # 바닥에서 떠 있다 — 그림자만 바닥에 진다
TOP = .3
rbox((2.5, 1.25, TOP), (0, 0, TOP / 2), M['mwhite'], .14, parent=root)         # 받침
S, B = .5, .09                                                                 # 막대 한 변 · 굴림
for i, (h, m) in enumerate(((.62, M['mpale']), (1.0, M['sky']), (1.42, M['shell']))):
    x = (i - 1) * .72
    rbox((S + .08, S + .08, .03), (x, 0, TOP - .005), M['mgroove'], .03, parent=root)   # 홈 — 막대가 나오는 자리
    me = bpy.data.meshes.new('bar%d' % i); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1); [setattr(v.co, 'z', v.co.z + .5) for v in bm.verts]
    for v in bm.verts: v.co.x *= S; v.co.y *= S; v.co.z *= h
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('bar%d' % i, me); bpy.context.collection.objects.link(o)
    o.location = (x, 0, TOP - .02); o.parent = root
    o.shape_key_add(name='basis'); low = o.shape_key_add(name='low'); low.value = 0
    for v in low.data:
        if v.co.z > .01: v.co.z = .02
    smooth(o, B, 8); put(o, m)
finish(sc, OUT, SAMPLES, target=(0, 0, .85))
