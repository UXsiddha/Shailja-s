# Makes the work section's cards (public/assets/work/) from the case-study screens in
# public/assets/pre, util and diabetes; the originals are left as they are. Each card is a screen (or
# two phones) set on a soft tinted ground, bleeding off its bottom edge.
#  - pre: 1600 × 800 (the wide card across the top of the grid)
#  - util, diabetes: 1200 × 900
# Screens that list people's names (the Eligible members sheet, the signed-in greeting) are left out.
# The earlier grid tiles and carousel cards (0122) are in legacy/screens-v0122/.
# Run: python3 scripts/make-tiles.py
import os
from PIL import Image, ImageDraw, ImageFilter
A = 'public/assets/'
OUT = A + 'work/'
os.makedirs(OUT, exist_ok=True)

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width, im.height + r), r, fill=255)
    out = im.convert('RGBA'); out.putalpha(m); return out

def drop(canvas, im, xy, r=22, blur=34, alpha=70):
    sh = Image.new('RGBA', (im.width + blur * 4, im.height + blur * 4), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((blur * 2, blur * 2 + 18, blur * 2 + im.width, blur * 2 + im.height + 18), r, fill=(18, 40, 30, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (xy[0] - blur * 2, xy[1] - blur * 2))
    canvas.alpha_composite(rounded(im, r), xy)

def ground(w, h, top, bottom):
    # a soft vertical wash
    g = Image.new('RGBA', (w, h))
    px = g.load()
    for y in range(h):
        k = y / (h - 1); c = tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3)) + (255,)
        for x in range(w): px[x, y] = c
    return g

def fit_w(src, w):
    im = Image.open(A + src).convert('RGB'); return im.resize((w, int(w * im.height / im.width)), Image.LANCZOS)

# pre: the Optional Policies step, wide
c = ground(1600, 800, (226, 234, 222), (205, 219, 200))
im = fit_w('pre/sc-98.jpg', 1080); drop(c, im.crop((0, 0, 1080, 800 - 110)), (260, 110))
c.convert('RGB').save(OUT + 'pre.webp', quality=86)

# util: My Plans and Usage Summary, two phones
c = ground(1200, 900, (224, 232, 244), (200, 214, 236))
a = fit_w('util/card-my-plans.jpg', 360); a = a.crop((0, 0, 360, min(a.height, 900 - 170)))
b = fit_w('util/card-usage-summary.png', 360); b = b.crop((0, 0, 360, min(b.height, 900 - 110)))
drop(c, a, (205, 900 - a.height), 34); drop(c, b, (635, max(110, 900 - b.height - 0)), 34)
c.convert('RGB').save(OUT + 'util.webp', quality=86)

# diabetes: the tracker photo, cropped to 4:3
im = Image.open(A + 'diabetes/ai-tracker.jpg').convert('RGB'); w, h = im.size
cw = min(w, int(h * 4 / 3)); ch = int(cw * 3 / 4)
im.crop(((w - cw) // 2, 0, (w - cw) // 2 + cw, ch)).resize((1200, 900), Image.LANCZOS).save(OUT + 'diabetes.webp', quality=86)
print('done')
