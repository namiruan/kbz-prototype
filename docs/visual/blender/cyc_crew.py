# 한 흐름 ② 관리자는 — 실시간 출퇴근 확인 + 공수 자동 산정. 흰 받침 자리에서 근로자 셋이 차례로 솟고,
#   머리 위 게이지(근로자별 공수)가 왼쪽부터 차오른다. 모두 무광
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
GW = .56                                                                         # 게이지 길이
for i, m in enumerate((M['mpale'], M['sky'], M['shell'])):
    x = (i - 1) * .82
    cyl(.27, .03, (x, 0, TOP - .005), M['mgroove'], rot=(0, 0, 0), bevel=.012, parent=root)
    p = empty('man%d' % i, (x, 0, TOP), (0, 0, 0), root)
    cyl(.26, .6, (0, 0, .3), m, rot=(0, 0, 0), bevel=.13, parent=p)
    sphere(.2, (0, 0, .84), m, parent=p)
    # 머리 위 게이지 — 흰 판 안 옅은 길, 그 안을 파란 막대가 왼쪽부터 채운다
    g = empty('gauge%d' % i, (x, -.05, TOP + 1.3), (0, 0, 0), root)
    rbox((GW + .16, .1, .24), (0, 0, 0), M['mwhite'], .1, parent=g)
    rbox((GW, .04, .1), (0, -.05, 0), M['mpale'], .05, parent=g)
    f = empty('fill%d' % i, (-GW / 2, -.075, 0), (0, 0, 0), g)                   # 원점 = 왼쪽 끝 — x 로 늘린다
    rbox((GW, .04, .1), (GW / 2, 0, 0), M['shell'], .05, parent=f)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.05))
