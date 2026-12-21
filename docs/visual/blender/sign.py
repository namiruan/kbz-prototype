# ⑥ 계약서와 펜 — 펜이 서명을 그리고, 끝에 카카오 노랑 점
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/sign.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); f = font('Bold')
root = empty('sign', (0, 0, 1.25), (math.radians(-28), 0, math.radians(-16)))   # 뒤로 살짝 누운 서류
rbox((1.7, .06, 2.2), (0, 0, 0), M['paper'], .03, parent=root)
rbox((1.7, .02, .32), (0, -.04, .94), M['chip'], .01, parent=root)              # 머리 띠
text('근로계약서', .17, (0, -.0505, .935), M['ink'], f, parent=root)
for i in range(5):
    rbox((1.3 - (i % 2) * .4, .01, .055), (-.0 - (i % 2) * .2, -.035, .55 - i * .2), M['line'], .02, parent=root)
rbox((.8, .01, .02), (.2, -.035, -.72), M['line'], .01, parent=root)            # 서명 줄
# 서명 — 파란 곡선
pts = [(-.15, -.05, -.62), (0, -.05, -.45), (.12, -.05, -.66), (.24, -.05, -.5), (.34, -.05, -.64), (.48, -.05, -.55)]
curve_tube(pts, .018, M['deep'], parent=root)
sphere(.06, (.58, -.06, -.58), M['kakao'], scale=(1, .4, 1), parent=root)       # 카카오 서명 점
# 펜 — 알루미늄 몸통 + 광택 캡 + 뾰족한 끝. 서명 끝에 닿아 있다
# 펜 — 끝이 서명 끝에 닿고, 몸통은 오른쪽 위 앞으로 들려 있다(손에 쥔 각도)
from mathutils import Vector
TIP = Vector((.47, -.07, -.56)); AX = Vector((.62, -.42, .66)).normalized()
pen = empty('pen', tuple(TIP + AX * .87), tuple(AX.to_track_quat('Z', 'Y').to_euler()), root)
cyl(.075, 1.3, (0, 0, 0), M['alu'], rot=(0, 0, 0), bevel=.02, parent=pen)
cyl(.082, .5, (0, 0, .5), M['lacquer'], rot=(0, 0, 0), bevel=.03, parent=pen)
cone(.075, .01, .22, (0, 0, -.76), M['deep'], rot=(math.pi, 0, 0), bevel=.005, parent=pen)
rbox((.03, .05, .38), (0, -.09, .5), M['alu'], .014, parent=pen)                 # 클립
finish(sc, OUT, SAMPLES, target=(.1, 0, 1.2))
