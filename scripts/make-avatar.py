"""The avatar (0127): cuts Shailja's illustrated avatar out of its yellow background.
decisions/image copy.png (the owner's picture) -> public/assets/avatar/shailja.webp (RGBA).
  - the background is found by colour (bright, saturated yellow), which also catches the gap between
    her raised arm and her head;
  - only the figure is kept (the sparkles and the little lines beside her are dropped);
  - edges are un-mixed from the local background colour, so no yellow fringe remains on the hair.
Needs Pillow and numpy only. Run: python3 scripts/make-avatar.py"""
import numpy as np
from collections import deque
from PIL import Image

SRC = 'decisions/image copy.png'
OUT = 'public/assets/avatar/shailja.webp'

im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32) / 255
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
mx, mn = im.max(-1), im.min(-1); d = mx - mn + 1e-6
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
sat = d / (mx + 1e-6)
L = np.clip(1 - (np.abs(hue - 49) - 7) / 6, 0, 1) * np.clip((sat - .10) / .12, 0, 1) * np.clip((mx - .80) / .08, 0, 1)

# keep only the figure: the largest connected region of not-background
fg = L < .5
lab = np.zeros((H, W), np.int32); sizes = [0]; n = 0
for y0 in range(H):
    row = fg[y0]
    for x0 in np.nonzero(row & (lab[y0] == 0))[0]:
        if lab[y0, x0]: continue
        n += 1; lab[y0, x0] = n; q = deque([(y0, x0)]); c = 0
        while q:
            y, x = q.popleft(); c += 1
            for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                if 0 <= yy < H and 0 <= xx < W and fg[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
        sizes.append(c)
keep = lab == int(np.argmax(sizes))
# grow the kept region by a few pixels so its soft edge survives, then take alpha from the key there
grow = keep.copy()
for _ in range(4):
    grow[1:] |= grow[:-1]; grow[:-1] |= grow[1:]; grow[:, 1:] |= grow[:, :-1]; grow[:, :-1] |= grow[:, 1:]
a = np.where(grow, 1 - L, 0).astype(np.float32)

# the local background colour (a wide average of sure background), to un-mix the edges
def box(x, k):
    c = np.cumsum(np.cumsum(np.pad(x, ((k + 1, k), (k + 1, k)), mode='edge'), 0), 1)
    return c[2*k+1:, 2*k+1:] - c[:-2*k-1, 2*k+1:] - c[2*k+1:, :-2*k-1] + c[:-2*k-1, :-2*k-1]
sure = (L > .95).astype(np.float32)
den = box(sure, 30) + 1e-3
bg = np.stack([box(im[..., i] * sure, 30) / den for i in range(3)], -1)
bg = np.where(den[..., None] > 1, bg, np.array([253, 210, 34]) / 255)
A = a[..., None]
col = np.where(A > .04, np.clip((im - (1 - A) * bg) / np.maximum(A, .04), 0, 1), 0)
out = np.dstack([col, a])
img = Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA').resize((1024, 1024), Image.LANCZOS)
img.save(OUT, quality=92, method=6)
print('saved', OUT, img.size)
