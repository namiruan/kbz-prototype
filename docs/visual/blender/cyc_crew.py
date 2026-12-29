# 한 흐름 ② 관리자는 — 실시간 출퇴근 확인 + 공수 자동 산정. 흰 받침 왼쪽에 근로자 둘이 솟고,
#   오른쪽에 선 공수 원판의 바깥 칸이 시계 방향으로 하나씩 차오른 뒤 가운데 「1.0」이 뜬다. 모두 무광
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
root = empty('cyc_crew', (0, 0, .5), (0, 0, math.radians(-20)))
TOP = .3
rbox((2.9, 1.3, TOP), (0, 0, TOP / 2), M['mwhite'], .14, parent=root)             # 받침
# 근로자 둘 — 왼쪽
for i, (x, m) in enumerate(((-1.05, M['mpale']), (-.42, M['sky']))):
    cyl(.24, .03, (x, .1, TOP - .005), M['mgroove'], rot=(0, 0, 0), bevel=.012, parent=root)
    p = empty('man%d' % i, (x, .1, TOP), (0, 0, 0), root)
    cyl(.24, .56, (0, 0, .28), m, rot=(0, 0, 0), bevel=.12, parent=p)
    sphere(.19, (0, 0, .78), m, parent=p)
# 공수 원판 — 오른쪽에 세운 흰 원판, 바깥에 칸 열둘, 가운데 1.0
d = empty('dial', (.72, -.05, TOP + .72), (0, 0, math.radians(14)), root)
cyl(.7, .16, (0, 0, 0), M['mwhite'], bevel=.07, parent=d)                         # 판(앞이 -y)
rbox((.5, .3, .14), (0, .02, -.68), M['mwhite'], .06, parent=d)                  # 받침 굽
torus(.52, .075, (0, -.06, 0), M['mpale'], parent=d)                              # 칸이 차오를 옅은 길
N = 12
for k in range(N):
    a = math.pi / 2 - (k + .5) * 2 * math.pi / N                                  # 12시부터 시계 방향
    e = empty('seg%d' % k, (math.cos(a) * .52, -.1, math.sin(a) * .52), (0, -(a - math.pi / 2), 0), d)
    rbox((.27, .1, .16), (0, 0, 0), M['shell'], .05, parent=e)
txt = empty('num', (0, -.1, -.01), (0, 0, 0), d)
text('1.0', .52, (0, 0, 0), M['shell'], font('ExtraBold'), parent=txt)
finish(sc, OUT, SAMPLES, target=(0, 0, .95))
