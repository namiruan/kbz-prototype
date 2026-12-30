# 순환 ④ 고지서 검증 — 서류 위 줄이 차례로 도드라지고, 파란 체크 배지가 오른쪽 아래에 붙는다. 모두 무광
#   card-reader-2027.html 순환 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_doc
#   줄은 종이에 반쯤 묻힌 알약 — 얹은 막대가 아니라 종이에서 도드라진 결로 보인다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_doc.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
root = empty('cyc_doc', (0, 0, 1.15), (math.radians(-10), 0, math.radians(-16)))
rbox((1.5, .1, 1.9), (.09, .07, -.06), M['mpale'], .05, rot=(0, math.radians(-4), 0), parent=root)   # 뒤 장 — 옅은 하늘
rbox((1.5, .1, 1.9), (0, 0, 0), M['mwhite'], .05, parent=root)                                     # 앞 장
Y = -.05                                                                                          # 앞면
# 줄 — 첫 줄은 제목(파랑, 길게), 나머지는 점 + 줄(하늘). 이름에 순서를 담아 움직임에서 차례로 켠다
def pill(name, w, x0, z, m):
    e = empty(name, (x0, Y, z), (0, 0, 0), root)                                                 # 원점 = 왼쪽 끝(왼쪽에서 써 나간다)
    rbox((w, .05, .11), (w / 2, 0, 0), m, .055, parent=e)
    return e
pill('row0', .9, -.5, .6, M['shell'])
for i, (z, w) in enumerate(((.3, .7), (.06, .58), (-.18, .46))):
    pill('dot%d' % (i + 1), .11, -.5, z, M['sky'])
    pill('row%d' % (i + 1), w, -.3, z, M['sky'])
# 체크 배지 — 오른쪽 아래, 서류 모서리에 걸쳐 앞으로
b = empty('badge', (.58, -.2, -.66), (math.radians(8), 0, 0), root)
cyl(.34, .16, (0, 0, 0), M['shell'], bevel=.07, parent=b)
flat_check(.34, .16, b)                                         # 겹침 없는 한 줄 ✓(겹친 곳이 회색으로 갈라지지 않게)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.1))
