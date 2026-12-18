# ③ 세 방식 토큰 — 안전모 얼굴(단말기) · 휴대폰(앱) · GPS 핀이 누운 표 위 한 줄로 모인다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/tokens.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
root = empty('tokens', (0, 0, 0), (0, 0, math.radians(-14)))
# 누운 표 — 흰 판 + 행 줄 셋, 가운데 행이 파랗게 채워짐
rbox((3.4, 2.0, .12), (0, .3, .06), M['white'], .06, parent=root)
for i, y in enumerate((-.35, .3, .95)):
    rbox((3.0, .36, .02), (0, y, .13), M['sky'] if i == 0 else M['line'], .015, parent=root)
# 토큰 받침 — 얕은 원판 셋
xs = (-1.05, 0, 1.05)
for x in xs: cyl(.42, .1, (x, -.35, .19), M['chip'], rot=(0, 0, 0), bevel=.045, parent=root)
# 1 안전모 얼굴
fx = xs[0]
sphere(.25, (fx, -.35, .55), M['white'], scale=(1, 1, 1.05), parent=root)
for ex in (-.09, .09): sphere(.03, (fx + ex, -.58, .55), M['deep'], scale=(1, .5, 1.2), parent=root)
sphere(.3, (fx, -.35, .7), M['lacquer'], scale=(1.02, 1.02, .66), parent=root)
cyl(.38, .04, (fx, -.4, .66), M['lacquer'], rot=(0, 0, 0), bevel=.018, parent=root)
rbox((.07, .5, .08), (fx, -.35, .9), M['deep'], .03, parent=root)
# 2 휴대폰
px = xs[1]
ph = empty('ph', (px, -.35, .68), (math.radians(-10), 0, 0), root)
rbox((.46, .08, .86), (0, 0, 0), M['shell'], .07, parent=ph)
rbox((.38, .02, .74), (0, -.045, 0), M['white'], .05, parent=ph)
cyl(.11, .02, (0, -.055, .1), M['sky'], bevel=.008, parent=ph)
rbox((.26, .02, .07), (0, -.055, -.2), M['chip'], .034, parent=ph)
# 3 GPS 핀 — 광택 물방울 + 흰 구멍
gx = xs[2]
pin = empty('pin', (gx, -.35, .25), (0, 0, 0), root)
sphere(.28, (0, 0, .62), M['lacquer'], parent=pin)
cone(.235, .0, .5, (0, 0, .3), M['lacquer'], rot=(math.pi, 0, 0), bevel=0, parent=pin)
cyl(.11, .1, (0, -.24, .64), M['white'], bevel=.03, parent=pin)
finish(sc, OUT, SAMPLES, target=(0, 0, .5))
