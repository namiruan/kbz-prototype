# 한 흐름 ② 관리자는 — 실시간 출퇴근 확인 + 공수 자동 산정. 흰 받침 자리에서 근로자 셋이 차례로 솟고,
#   머리 위 반원 게이지가 왼쪽부터 차오르고 가운데 공수 1.0 이 뜬다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_crew
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_crew.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .62, 0, .5, sss=.12), 'grain')
M['mpale'] = tex(mat('mpale', '#C8DDF6', .62, 0, .5, sss=.06), 'grain')
M['mgroove'] = mat('mgroove', '#C9D8EC', .7, 0, .5)
root = empty('cyc_crew', (0, 0, .4), (0, 0, math.radians(-20)))
TOP = .3
rbox((2.6, 1.25, TOP), (0, 0, TOP / 2), M['mwhite'], .14, parent=root)          # 받침
for i, m in enumerate((M['mpale'], M['sky'], M['shell'])):
    x = (i - 1) * .82
    cyl(.27, .03, (x, 0, TOP - .005), M['mgroove'], rot=(0, 0, 0), bevel=.012, parent=root)
    p = empty('man%d' % i, (x, 0, TOP), (0, 0, 0), root)
    cyl(.26, .6, (0, 0, .3), m, rot=(0, 0, 0), bevel=.13, parent=p)
    sphere(.2, (0, 0, .84), m, parent=p)
# 반원 공수 게이지 — 셋 머리 위. 옅은 칸 길 위로 파란 칸이 왼쪽부터 오른쪽으로 차오르고, 가운데 1.0
g = empty('gauge', (0, -.1, TOP + 1.28), (0, 0, 0), root)
R, N = .82, 11
for k in range(N):
    a = math.pi - (k + .5) * math.pi / N                                         # 9시 → 3시
    loc = (math.cos(a) * R, 0, math.sin(a) * R); rot = (0, -(a - math.pi / 2), 0)
    t = empty('trk%d' % k, loc, rot, g); rbox((.21, .08, .15), (0, 0, 0), M['mpale'], .06, parent=t)
    f = empty('seg%d' % k, (loc[0], -.06, loc[2]), rot, g); rbox((.22, .08, .16), (0, 0, 0), M['shell'], .06, parent=f)
n = empty('num', (0, -.06, .28), (0, 0, 0), g)
text('1.0', .4, (0, 0, 0), M['shell'], font('ExtraBold'), parent=n)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.25))
