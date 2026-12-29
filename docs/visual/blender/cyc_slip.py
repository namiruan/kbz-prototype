# 한 흐름 ③ 김반장 3.0에서 — 급여 정산 · 명세서. 명세서 판에 줄이 써지고, 옆에 동전이 떨어져 쌓이고, 보내기 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_slip
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_slip.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
root = empty('cyc_slip', (-.25, 0, 1.1), (math.radians(-10), 0, math.radians(-16)))
rbox((1.3, .1, 1.7), (0, 0, 0), M['mwhite'], .05, parent=root)                 # 명세서
Y = -.05
def pill(name, w, x0, z, m):
    e = empty(name, (x0, Y, z), (0, 0, 0), root)
    rbox((w, .05, .11), (w / 2, 0, 0), m, .055, parent=e); return e
pill('row0', .7, -.44, .58, M['shell'])
for i, (z, w) in enumerate(((.3, .86), (.08, .86), (-.14, .86))):
    pill('row%d' % (i + 1), w * (.55 if i else .75), -.44, z, M['sky'])
pill('sum', .86, -.44, -.5, M['mpale'])                                          # 합계 줄 — 옅은 하늘 띠
# 동전 셋 — 명세서 오른쪽 앞에 쌓인다(납작한 원기둥, 위가 하늘 · 몸이 파랑)
for i in range(3):
    c = empty('coin%d' % i, (.82, -.42, -.82 + i * .19), (math.radians(10), 0, 0), root)
    cyl(.36, .16, (0, 0, 0), M['sky'], rot=(0, 0, 0), bevel=.06, parent=c)          # 동전 테 — 하늘
    cyl(.27, .03, (0, 0, .08), M['shell'], rot=(0, 0, 0), bevel=.012, parent=c)     # 윗면 가운데 — 파랑
finish(sc, OUT, SAMPLES, target=(0, 0, 1.0))
