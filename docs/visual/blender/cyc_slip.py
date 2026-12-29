# 한 흐름 ③ 김반장 3.0에서 — 급여 정산 · 명세서 + 4대보험 신고. 명세서 줄이 써지고 동전이 쌓인 뒤,
#   정산이 끝난 명세서에서 종이비행기가 접혀 나와 점선을 남기며 오른쪽 위로 날아간다(4대보험 신고 전송). 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_slip
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_slip.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
root = empty('cyc_slip', (-.2, 0, 1.1), (math.radians(-10), 0, math.radians(-16)))
sl = empty('slip', (0, 0, 0), (0, 0, 0), root)
rbox((1.3, .1, 1.7), (0, 0, 0), M['mwhite'], .05, parent=sl)                   # 명세서
Y = -.05
def pill(name, w, x0, z, m):
    e = empty(name, (x0, Y, z), (0, 0, 0), sl)
    rbox((w, .05, .11), (w / 2, 0, 0), m, .055, parent=e); return e
pill('row0', .7, -.44, .58, M['shell'])
for i, (z, w) in enumerate(((.3, .86), (.08, .86), (-.14, .86))):
    pill('row%d' % (i + 1), w * (.55 if i else .75), -.44, z, M['sky'])
pill('sum', .86, -.44, -.5, M['mpale'])
# 동전 셋 — 명세서 오른쪽 아래. 얇은 원판에 도드라진 테두리 · 가운데 ₩, 조금씩 어긋나게 쌓인다
# 아래 둘은 눕혀 쌓고, 맨 위 하나는 그 위에 비스듬히 얹어 ₩ 이 보이게 — 한눈에 동전으로 읽히게
#   명세서(오른쪽 끝 x=.65) 앞 · 오른쪽으로 비켜 놓아 떨어질 때 명세서와 겹치지 않게
COINS = (((1.12, -.34, -.86), (math.radians(12), 0, 0)), ((1.16, -.36, -.74), (math.radians(12), 0, math.radians(25))),
         ((1.1, -.44, -.55), (math.radians(38), math.radians(-6), math.radians(-6))))   # 맨 위 하나는 쌓인 동전 위에 비스듬히 기대 ₩ 이 보이게
for i, (loc, rot) in enumerate(COINS):
    c = empty('coin%d' % i, loc, rot, root)
    cyl(.36, .11, (0, 0, 0), M['sky'], rot=(0, 0, 0), bevel=.035, parent=c)                  # 몸
    torus(.3, .03, (0, 0, .056), M['shell'], rot=(0, 0, 0), parent=c)                     # 윗면 테두리
    text('₩', .36, (0, 0, .058), M['shell'], font('ExtraBold'), rot=(0, 0, 0), parent=c)     # 가운데 ₩
# 종이비행기 — 명세서 앞에서 접혀 나와 오른쪽 위로 날아간다(신고 전송). 날개 하늘 두 톤 · 접힌 등 파랑
pl = empty('plane', (1.3, -.55, 1.05), (math.radians(-62), math.radians(-22), math.radians(-10)), root)   # 날개가 화면을 보게 x 로 눕힌다
def tri_mesh(name, verts, faces, m, thick=.025):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .012; bv.segments = 3
    return put(o, m, pl)
K = .72
nose, tl, tr_, tc, kb = (K, 0, 0), (-K * .7, -K * .62, .06), (-K * .7, K * .62, .06), (-K * .7, 0, 0), (-K * .7, 0, -.2)
tri_mesh('wingL', [nose, tl, tc], [(0, 1, 2)], M['sky'])
tri_mesh('wingR', [nose, tc, tr_], [(0, 1, 2)], M['mpale'])
tri_mesh('keel', [nose, tc, kb], [(0, 1, 2)], M['shell'], .03)
for k, (dx, dz) in enumerate(((-.14, -.42), (-.42, -.78), (-.78, -.92))):        # 날아간 자리 — 휘어 오른 길을 따라 점 셋
    sphere(.05, (1.3 + dx, -.6, 1.05 + dz), M['sky'], parent=root).name = 'dot%d' % k
finish(sc, OUT, SAMPLES, target=(0, 0, 1.05))
