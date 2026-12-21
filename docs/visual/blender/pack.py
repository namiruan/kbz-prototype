# 오브젝트 프레임(400×320 RGBA) 67장을 10×7칸 판 한 장으로 — 칸은 320×256 으로 줄인다
import sys, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for o in sys.argv[1:]:
    fr = sorted(f for f in os.listdir(H + '/hs2') if f.startswith(o + '_') and f.endswith('.png'))
    W, Hh = 320, 256; sh = Image.new('RGBA', (W * 10, Hh * 7), (0, 0, 0, 0))
    for i, f in enumerate(fr[:67]):
        im = Image.open(H + '/hs2/' + f).convert('RGBA').resize((W, Hh), Image.LANCZOS)
        sh.paste(im, ((i % 10) * W, (i // 10) * Hh))
    out = '/home/user/kbz-prototype/images/face-attendance/hero/job-%s.webp' % o
    sh.save(out, quality=82, method=6, alpha_quality=90)
    print(o, len(fr), os.path.getsize(out) // 1024, 'KB')
