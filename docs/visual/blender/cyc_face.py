# 한 흐름 ① 현장에서 — 얼굴 인증. 선 판 위에 얼굴 셋이 차례로 나타나고, 그때마다 스캔 모서리가 조여 들고 체크 배지가 붙는다. 모두 무광
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
#   cyc_doc 와 같은 판 · 배지 짜임 — 순환 오브젝트(card-reader-2027)와 한 벌로 보이게
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['mwhite'] = tex(mat('mwhite', '#F7F9FC', .66, 0, .5, sss=.12), 'grain')
root = empty('cyc_face', (0, 0, 1.15), (math.radians(-10), 0, math.radians(-16)))
rbox((1.7, .14, 1.9), (0, 0, 0), M['mwhite'], .16, parent=root)                 # 판 — 둥근 흰 화면
Y = -.07                                                                         # 앞면
# 얼굴 셋 — 같은 자리에 차례로 나타나 인증된다(안전모 · 기본 · 안경). 옅은 하늘 원판 위에 눈 · 입(파랑)
def face_base(name):
    f = empty(name, (0, Y, .02), (0, 0, 0), root)
    cyl(.52, .06, (0, 0, 0), M['mpale'], bevel=.03, parent=f)
    for x in (-.18, .18): sphere(.075, (x, -.04, .1), M['shell'], scale=(1, .5, 1), parent=f)
    curve_tube([(-.17, -.04, -.12), (0, -.04, -.24), (.17, -.04, -.12)], .036, M['shell'], parent=f)
    return f
f0 = face_base('face0')                                                          # 안전모 — 머리 위 반구 + 챙
hat = empty('hat', (0, -.02, .34), (0, 0, 0), f0)
sphere(.4, (0, 0, 0), M['sky'], scale=(1, .45, .62), parent=hat)
rbox((.98, .2, .07), (0, -.02, -.12), M['sky'], .035, parent=hat)
f1 = face_base('face1')                                                          # 기본 — 앞머리
sphere(.36, (0, -.01, .38), M['shell'], scale=(1.12, .35, .42), parent=f1)
f2 = face_base('face2')                                                          # 안경 — 테 둘 + 다리
for x in (-.18, .18): torus(.11, .022, (x, -.07, .1), M['shell'], parent=f2)
rbox((.12, .03, .03), (0, -.07, .12), M['shell'], .014, parent=f2)
# 스캔 모서리 넷 — 각자 한 귀퉁이(ㄱ자 둘). 이름에 차례를 담아 움직임에서 바깥에서 조여 든다
L, T = .36, .095
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .64, Y - .02, sz * .66 + .02), (0, 0, 0), root)
    rbox((L, .05, T), (-sx * (L / 2 - T / 2), 0, 0), M['sky'], .034, parent=e)
    rbox((T, .05, L), (0, 0, -sz * (L / 2 - T / 2)), M['sky'], .034, parent=e)
# 체크 배지 — 판 오른쪽 아래 귀퉁이 앞에 띄운다(스캔 모서리에 닿지 않고, 판에 붙어 파란 빛이 번지지 않게)
b = empty('badge', (1.12, -.62, -.8), (math.radians(8), 0, 0), root)
cyl(.34, .16, (0, 0, 0), M['shell'], bevel=.07, parent=b)
check(.34, (0, -.082, -.01), M['ink'], thick=.006, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.1))
