# 투명 렌더 → 히어로 배경색(#EFF5FC) 위에 합성. 그림자 받이 가장자리의 아주 옅은 값은 지운다
import sys, glob, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
BG = np.array([239, 245, 252], np.float32)
for f in sorted(glob.glob(os.path.join(src, '*_[0-9][0-9][0-9][0-9].png'))):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3:] / 255
    dark = rgb.sum(-1, keepdims=True) < 40                       # 그림자 받이 픽셀(검정 + 알파)
    al = np.where(dark, np.clip((al - .06) / .94, 0, 1) * .85, al)
    out = rgb * al + BG * (1 - al)                               # 렌더는 프리멀티 아님(PNG straight)
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(dst, os.path.basename(f)))
