# Makes the home page's project tiles (public/assets/tiles/) from the case-study screens in
# public/assets/pre, util and diabetes; the originals are left as they are.
#  - grid tiles: 800 × 800 squares. Wide desktop screens are cropped to a detail; phone screens
#    sit on a soft tinted card with rounded corners and a shadow.
#  - feature cards: 1000 × 1000, one per project, for the featured-work carousel.
# Screens that list people's names (the Eligible members sheet, the signed-in greeting) are left out.
# Run: python3 scripts/make-tiles.py
from PIL import Image, ImageDraw, ImageFilter
A = 'public/assets/'
OUT = A + 'tiles/'
TONE = {'pre': (226, 233, 222), 'util': (222, 231, 244), 'diabetes': (244, 230, 216)}

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, *im.size), r, fill=255)
    out = im.convert('RGBA'); out.putalpha(m); return out

def drop(canvas, im, xy, r=26, blur=28, alpha=60):
    sh = Image.new('RGBA', (im.width + blur * 4, im.height + blur * 4), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((blur * 2, blur * 2 + 14, blur * 2 + im.width, blur * 2 + im.height + 14), r, fill=(18, 40, 30, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (xy[0] - blur * 2, xy[1] - blur * 2))
    canvas.alpha_composite(rounded(im, r), xy)

def wide(src, name, box=None):
    im = Image.open(A + src).convert('RGB')
    if box: im = im.crop(box)
    w, h = im.size; s = min(w, h)
    x0 = (w - s) // 2 if box is None else 0
    im.crop((x0, 0, x0 + s, s)).resize((800, 800), Image.LANCZOS).save(OUT + name, quality=84)

def phone(src, name, tone, top=0, height_ratio=1.0):
    im = Image.open(A + src).convert('RGB')
    w, h = im.size
    im = im.crop((0, top, w, min(h, top + int(w * 2.05 * height_ratio))))
    target_h = 640; im = im.resize((int(im.width * target_h / im.height), target_h), Image.LANCZOS)
    c = Image.new('RGBA', (800, 800), tone + (255,))
    drop(c, im, ((800 - im.width) // 2, 92))
    c.convert('RGB').save(OUT + name, quality=84)

def screen(src, name, tone):
    # a whole desktop screen, framed on a tinted card (bleeding off the bottom)
    im = Image.open(A + src).convert('RGB'); im = im.resize((660, int(660 * im.height / im.width)), Image.LANCZOS)
    im = im.crop((0, 0, 660, min(im.height, 680)))
    c = Image.new('RGBA', (800, 800), tone + (255,))
    drop(c, im, (70, (800 - im.height) // 2), 18)
    c.convert('RGB').save(OUT + name, quality=84)

# grid tiles
screen('pre/card-sc-96.jpg', 'pre-cover.webp', TONE['pre'])
screen('pre/sc-118.jpg', 'pre-enrol.webp', TONE['pre'])
wide('pre/sc-119.jpg', 'pre-verify.webp', (600, 0, 1200, 600))
screen('pre/sc-127.jpg', 'pre-base.webp', TONE['pre'])
wide('pre/sc-98.jpg', 'pre-optional.webp', (0, 0, 1200, 1200))
wide('pre/sc-99.jpg', 'pre-flex.webp', (0, 0, 1200, 1200))
wide('pre/signin-illus.jpg', 'pre-illus.webp')
phone('util/card-usage-summary.png', 'util-usage.webp', TONE['util'])
phone('util/card-my-plans.jpg', 'util-plans.webp', TONE['util'])
phone('util/new-sheet-copay.png', 'util-copay.webp', TONE['util'])
phone('util/new-sheet-consult.png', 'util-consult.webp', TONE['util'])
phone('util/new-sheet-lab.png', 'util-lab.webp', TONE['util'])
phone('util/new-state-blocked.png', 'util-blocked.webp', TONE['util'], 0, 0.62)
wide('diabetes/ai-tracker.jpg', 'diabetes-tracker.webp')

# feature cards
def card_pre():
    c = Image.new('RGBA', (1000, 1000), TONE['pre'] + (255,))
    im = Image.open(A + 'pre/sc-98.jpg').convert('RGB').crop((0, 0, 1200, 1100)); im = im.resize((760, int(760 * 1100 / 1200)), Image.LANCZOS)
    drop(c, im, (120, 150), 22)
    c.convert('RGB').save(OUT + 'feature-pre.webp', quality=86)
def card_util():
    c = Image.new('RGBA', (1000, 1000), TONE['util'] + (255,))
    a = Image.open(A + 'util/card-my-plans.jpg').convert('RGB'); a = a.resize((330, int(330 * a.height / a.width)), Image.LANCZOS).crop((0, 0, 330, 680))
    b = Image.open(A + 'util/card-usage-summary.png').convert('RGB'); b = b.resize((330, int(330 * b.height / b.width)), Image.LANCZOS).crop((0, 0, 330, 680))
    drop(c, a, (150, 190), 30); drop(c, b, (520, 130), 30)
    c.convert('RGB').save(OUT + 'feature-util.webp', quality=86)
def card_diabetes():
    im = Image.open(A + 'diabetes/ai-tracker.jpg').convert('RGB'); w, h = im.size
    im.crop(((w - h) // 2, 0, (w - h) // 2 + h, h)).resize((1000, 1000), Image.LANCZOS).save(OUT + 'feature-diabetes.webp', quality=86)
card_pre(); card_util(); card_diabetes()
print('done')
