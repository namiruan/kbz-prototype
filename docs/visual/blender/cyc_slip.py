# 한 흐름 ③ 김반장 3.0에서 — 급여 정산 · 명세서 + 4대보험 신고. 명세서 줄이 써지고 동전이 쌓인 뒤,
#   신고서 한 장이 앞쪽 접수함으로 내려앉고 체크 배지가 붙는다(서류 접수). 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_slip
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_slip.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
root = empty('cyc_slip', (.1, .25, 1.15), (math.radians(-10), 0, math.radians(-16)))
rbox((1.3, .1, 1.7), (0, 0, 0), M['mwhite'], .05, parent=root)                 # 명세서
Y = -.05
def pill(name, w, x0, z, m, par=root, y=Y):
    e = empty(name, (x0, y, z), (0, 0, 0), par)
    rbox((w, .05, .11), (w / 2, 0, 0), m, .055, parent=e); return e
pill('row0', .7, -.44, .58, M['shell'])
for i, (z, w) in enumerate(((.3, .86), (.08, .86), (-.14, .86))):
    pill('row%d' % (i + 1), w * (.55 if i else .75), -.44, z, M['sky'])
pill('sum', .86, -.44, -.5, M['mpale'])
for i in range(3):                                                               # 동전 셋 — 명세서 오른쪽
    c = empty('coin%d' % i, (.8, -.1, -.82 + i * .19), (math.radians(10), 0, 0), root)
    cyl(.34, .16, (0, 0, 0), M['sky'], rot=(0, 0, 0), bevel=.06, parent=c)
    cyl(.25, .03, (0, 0, .08), M['shell'], rot=(0, 0, 0), bevel=.012, parent=c)
# 접수함 — 왼쪽 앞, 윗면에 투입구가 난 파란 상자. 신고서가 투입구로 반쯤 들어가 선다
tr = empty('tray', (-.62, -.62, -.62), (0, 0, math.radians(10)), root)
rbox((.95, .55, .62), (0, 0, 0), M['shell'], .1, parent=tr)
rbox((.7, .12, .04), (0, 0, .31), M['ink'] if 'ink' in M else M['deep'], .02, parent=tr)    # 투입구(윗면 가운데 홈)
dc = empty('doc', (0, 0, .5), (0, 0, 0), tr)                                     # 신고서 — 세워서 투입구에 꽂힌다
rbox((.6, .03, .5), (0, 0, 0), M['mwhite'], .02, parent=dc)
for k, w in enumerate((.3, .4, .26)):
    rbox((w, .02, .06), (-.2 + w / 2, -.025, .14 - k * .11), M['sky'] if k else M['shell'], .025, parent=dc)
b = empty('badge', (.42, -.3, -.06), (math.radians(84), 0, 0), tr)              # 접수 체크 배지 — 상자 앞면 오른쪽
cyl(.22, .1, (0, 0, 0), M['white'], rot=(0, 0, 0), bevel=.045, parent=b)
check(.22, (0, 0, .052), M['inkb'], rot=(-math.pi / 2, 0, 0), thick=.005, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.0))
