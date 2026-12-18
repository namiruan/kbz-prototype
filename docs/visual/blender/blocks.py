# ④ 공수 블록 — 둥근 블록이 다섯 칸(1.0) · 네 칸(0.8)으로 쌓인다
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SAMPLES = args('/tmp/blocks.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
M = materials(); f = font('Bold')
root = empty('blocks', (0, 0, 0), (0, 0, math.radians(-18)))
rbox((2.6, 1.3, .14), (0, 0, .07), M['white'], .07, parent=root)            # 받침
h = .36
for col, (x, n) in enumerate(((-.62, 5), (.62, 4))):
    for i in range(n):
        m = M['lacquer'] if i == n - 1 else M['shell']                        # 맨 위 칸만 광택
        rbox((.82, .82, h - .03), (x, 0, .14 + h / 2 + i * h), m, .12, parent=root)
    # 앞쪽 평면 글자 판
    rbox((.7, .03, .24), (x, -.66, .32), M['chip'], .1, parent=root)
    text('1.0' if n == 5 else '0.8', .17, (x, -.6765, .315), M['ink'], f, parent=root)
# 다 쌓인 쪽에 ✓
b = empty('badge', (-.62, -.1, .14 + 5 * h + .3), (0, 0, 0), root)
cyl(.2, .09, (0, 0, 0), M['rim'], bevel=.04, parent=b)
check(.22, (0, -.047, -.005), M['ink'], thick=.004, parent=b)
finish(sc, OUT, SAMPLES, target=(0, 0, 1.15))
