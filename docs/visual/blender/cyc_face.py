# 한 흐름 ① 현장에서 — 얼굴 인증. 판 없이 공중에 뜬 근로자 흉상 셋이 차례로 나타나고,
#   얼굴 둘레 스캔 모서리가 조여 들고 스캔 선이 위에서 아래로 훑은 뒤 체크 배지가 붙는다. 모두 무광(배지만 같은 키트)
#   face-attendance.html 한 흐름 섹션. 움직임은 anim_obj.py 의 OBJ=cyc_face
import bpy, bmesh, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/cyc_face.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials()
M['skin'] = tex(mat('skin', '#DCE8F8', .6, 0, .5, sss=.18), 'grain')            # 얼굴 — 아주 옅은 하늘
M['mpale'] = tex(mat('mpale', '#CFE2F8', .62, 0, .5, sss=.06), 'grain')
M['eye'] = mat('eye', '#1B3F86', .5, 0, .3)
M['hair'] = tex(mat('hair', '#24467F', .72, 0, .5), 'grain')
M['hair2'] = tex(mat('hair2', '#5E8FDA', .72, 0, .5), 'grain')
M['shirt'] = tex(mat('shirt', '#8DB7EE', .66, 0, .5), 'grain')
M['shirt2'] = tex(mat('shirt2', '#3F74D8', .66, 0, .5), 'grain')
root = empty('cyc_face', (0, 0, 1.05), (0, 0, math.radians(24)))   # 얼굴이 카메라를 거의 정면으로 보게
HR = .4

def cap(name, r, cut, m, parent, thick=.04, tilt=0, sx=1, sz=1):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    o.rotation_euler = (math.radians(tilt), 0, 0); o.scale = (sx, 1, sz)
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .012; bv.segments = 3; bv.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return put(o, m, parent)

def blob(name, balls, m, parent, res=.018):
    """메타볼로 한 덩어리 — 공들이 매끈하게 녹아 붙은 모양을 메시로 굳힌다. balls: (위치, 반지름, 늘림(sx,sy,sz))"""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = .6
    o = bpy.data.objects.new(name, mb); sc.collection.objects.link(o)
    for loc, r, st in balls:
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = loc; e.radius = r
        e.size_x, e.size_y, e.size_z = st
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    for p in o.data.polygons: p.use_smooth = True
    return put(o, m, parent)

def bust(name):
    b = empty(name, (0, 0, 0), (0, 0, 0), root)
    h = empty(name + '_h', (0, 0, 0), (0, 0, 0), b)
    # 머리 · 귀 · 코 · 턱이 한 덩어리
    blob(name + '_skin', [((0, 0, 0), .58, (1., .95, 1.1)),
                          ((0, -.06, -.2), .34, (1., .95, .8)),
                          ((-.4, .03, -.02), .11, (.5, .8, 1.)), ((.4, .03, -.02), .11, (.5, .8, 1.)),
                          ((0, -.4, -.06), .07, (.9, 1., 1.1))], M['skin'], h)
    for x in (-1, 1):
        sphere(.048, (x * .14, -HR * .9, .03), M['eye'], scale=(.85, .35, 1.15), parent=h)        # 눈 — 면에 묻힌 듯 납작하게
        sphere(.014, (x * .14 + .014, -HR * .93, .055), M['white'], parent=h)                     # 눈 반짝
        rbox((.11, .02, .024), (x * .145, -HR * .9, .13), M['eye'], .011, rot=(0, x * math.radians(-8), 0), parent=h)   # 눈썹
    curve_tube([(-.1, -HR * .91, -.16), (0, -HR * .96, -.21), (.1, -HR * .91, -.16)], .018, M['eye'], parent=h)   # 입
    return b, h

b0, h0 = bust('face0')                                                          # 안전모
cap('hat', HR + .01, .04, M['shell'], h0, thick=.05, tilt=-10, sx=.98, sz=1.0)
cyl(HR + .1, .035, (0, -.04, .06), M['shell'], rot=(math.radians(-10), 0, 0), bevel=.017, parent=h0)
rbox((.06, .56, .05), (0, .02, HR + .05), M['sky'], .025, rot=(math.radians(-10), 0, 0), parent=h0)
b1, h1 = bust('face1')                                                          # 짧은 머리 — 머리카락도 한 덩어리로 빚어 머리에 얹는다
blob('hair1', [((0, .05, .18), .6, (1.0, 1., .66)), ((0, -.14, .25), .4, (1.05, .7, .42))], M['hair'], h1)
b2, h2 = bust('face2')                                                          # 안경 · 옆가르마
blob('hair2', [((0, .05, .18), .6, (1.0, 1., .68)), ((-.14, -.16, .25), .36, (1.15, .7, .46)), ((.2, -.12, .28), .24, (1., .7, .4))], M['hair2'], h2)
for x in (-.14, .14): torus(.085, .016, (x, -HR * .95, .03), M['shell'], parent=h2)
rbox((.07, .02, .02), (0, -HR * .98, .05), M['shell'], .009, parent=h2)

# 스캔 모서리 넷 — 얼굴 앞 공중
Y = -.5
L, T = .26, .06
for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
    e = empty('br%d' % i, (sx * .5, Y, sz * .5 + .1), (0, 0, 0), root)
    rbox((L, .04, T), (-sx * (L / 2 - T / 2), 0, 0), M['sky'], .025, parent=e)
    rbox((T, .04, L), (0, 0, -sz * (L / 2 - T / 2)), M['sky'], .025, parent=e)
# 스캔 선 — 얼굴 앞을 위에서 아래로 훑는 빛 막대
sl = empty('scan', (0, Y + .02, .5), (0, 0, 0), root)
rbox((1.0, .02, .03), (0, 0, 0), glow('scanglow', '#7FB4FF', 3.), .015, parent=sl)
# 체크 배지 — 오른쪽 아래, 어깨 앞
b = empty('badge', (.62, -.7, -.42), (math.radians(8), 0, 0), root)
cyl(.26, .13, (0, 0, 0), M['shell'], bevel=.055, parent=b)
check(.26, (0, -.067, -.01), M['ink'], thick=.005, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, .95))
