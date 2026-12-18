# 레퍼런스 1118:5222 를 근로자 · 휴대폰 두 층으로 나눈다(근로자 뒤에 가린 휴대폰 테 · 화면은 메운다)
import numpy as np, cv2
from PIL import Image
im = np.array(Image.open('ref-1118-5222.png').convert('RGBA')).astype(np.int32)
H, W = im.shape[:2]; A = im[:, :, 3]; R, G, B = im[:, :, 0], im[:, :, 1], im[:, :, 2]
alpha = A > 8
yy, xx = np.mgrid[0:H, 0:W]
box = (xx >= 395) & (xx <= 478) & (yy >= 436) & (yy <= 612)
phone_only = alpha & ((xx >= 478) | (yy < 375) | ((yy > 612) & (xx >= 432)) | ((yy < 436) & (xx >= 425)))
pts = np.argwhere(phone_only)[:, ::-1].astype(np.int32)
hull = cv2.convexHull(pts)
hm = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(hm, hull, 255); hull_m = hm > 0
# 왼쪽 경계
left = np.full(H, W); 
for y in range(H):
    r = np.where(hull_m[y])[0]
    if len(r): left[y] = r[0]
skin = (R > 185) & (R - B > 35) & (G > 120) & (R >= G)
blue = (B > R + 40) & (B > 110)
outside_blue = np.array([alpha[y, max(left[y] - 3, 0)] and blue[y, max(left[y] - 3, 0)] for y in range(H)])
strip = (xx < left[:, None] + 16) & (yy > 500) & (yy < 612) & outside_blue[:, None]
sleeve = (B - R > 110) & (B > 175)
worker_in = hull_m & box & alpha & (skin | (sleeve & strip))
worker = (alpha & ~hull_m) | worker_in
worker &= ~((yy > 582) & (yy < 640) & (xx >= left[:, None] - 2))
worker = cv2.morphologyEx(worker.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0
# 큰 덩어리만
n, lab, st, _ = cv2.connectedComponentsWithStats(worker.astype(np.uint8))
keep = np.argmax(st[1:, cv2.CC_STAT_AREA]) + 1; worker = lab == keep
print('worker bbox', st[keep, :4], 'hull left at 300/500/700', left[300], left[500], left[700])
# 근로자 레이어 — 원래 알파 유지, 가장자리 1px 부드럽게
wa = np.where(worker, A, 0).astype(np.uint8)
wa = cv2.dilate(wa, np.ones((2, 2), np.uint8)) * (alpha) ; wa = np.minimum(wa, A)
wl = im.copy(); wl[:, :, 3] = np.where(cv2.dilate(worker.astype(np.uint8), np.ones((3,3),np.uint8)) > 0, A, 0)
Image.fromarray(wl.astype(np.uint8)).save('worker.png')
# 휴대폰 레이어 — 볼록 껍질 안, 근로자 자리를 메운다
pl = im.copy(); pl[:, :, 3] = np.where(hull_m, np.maximum(A, 0), 0)
hole = (worker & hull_m).astype(np.uint8)
hole = cv2.dilate(hole, np.ones((5, 5), np.uint8))
rgb = pl[:, :, :3].astype(np.uint8).copy()
# 테 띠: 손 위쪽(행 430) 의 테 단면을 아래로 이어 붙인다
for y in range(436, 615):
    dx = left[y] - left[430]
    for x in range(left[y], left[y] + 18):
        if hole[y, x]: rgb[y, x] = rgb[430, x - dx]; pl[y, x, 3] = pl[430, x - dx, 3]; hole[y, x] = 0
rgb = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
# 메운 곳은 부드럽게
bl = cv2.GaussianBlur(rgb, (0, 0), 6); hm2 = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3)[:, :, None]
rgb = (rgb * (1 - hm2) + bl * hm2).astype(np.uint8)
pl[:, :, :3] = rgb; pl[:, :, 3] = np.where(hole > 0, 255, pl[:, :, 3]) * hull_m
Image.fromarray(pl.astype(np.uint8)).save('phone.png')
bg = Image.new('RGBA', (W * 2, H), (236, 242, 249, 255))
bg.alpha_composite(Image.open('phone.png')); bg.alpha_composite(Image.open('worker.png'), (W, 0))
bg.convert('RGB').resize((W, H // 2)).save('check.png')
