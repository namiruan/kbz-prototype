# 한 흐름 ② 관리자는 — 실시간 출퇴근 확인. 흰 받침의 자리에서 근로자 셋(머리 · 몸)이 차례로 솟고, 파란 체크 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_crew
#   cyc_bars 와 같은 받침 짜임(그 파일은 퇴직공제 장의 것) — 사람 모양으로 '인원'이 읽히게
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
rbox((2.6, 1.25, TOP), (0, 0, TOP / 2), M['mwhite'], .14, parent=root)          # 받침
for i, m in enumerate((M['mpale'], M['sky'], M['shell'])):
    x = (i - 1) * .78
    cyl(.27, .03, (x, 0, TOP - .005), M['mgroove'], rot=(0, 0, 0), bevel=.012, parent=root)   # 자리
    p = empty('man%d' % i, (x, 0, TOP), (0, 0, 0), root)                     # 원점 = 발 — 여기서 솟는다
    cyl(.26, .6, (0, 0, .3), m, rot=(0, 0, 0), bevel=.13, parent=p)          # 몸 — 둥근 기둥
    sphere(.2, (0, 0, .84), m, parent=p)                                     # 머리
b = empty('badge', (1.2, -.72, .62), (math.radians(80), 0, math.radians(14)), root)
cyl(.3, .14, (0, 0, 0), M['shell'], rot=(0, 0, 0), bevel=.06, parent=b)
check(.3, (0, 0, .072), M['ink'], rot=(-math.pi / 2, 0, 0), thick=.006, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, .85))
