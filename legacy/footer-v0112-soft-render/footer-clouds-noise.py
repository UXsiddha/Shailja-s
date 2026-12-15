# A soft bank of cloud, painted from noise: rounded white mounds, blue in the hollows between them,
# a lighter haze towards the bottom; a few layers, the far ones higher, bluer and dimmer. RGBA out.
import numpy as np, sys
from PIL import Image, ImageFilter
W, H = 2560, 1100
rng = np.random.default_rng(7)
def vnoise(shape, cells, seed):
    r = np.random.default_rng(seed); g = r.random((cells[0] + 2, cells[1] + 2))
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((shape[1], shape[0]), Image.BICUBIC)
    return np.asarray(im, float) / 255
def fbm(shape, base, seed, oct=5):
    v = np.zeros(shape); a = .5; t = 0
    for i in range(oct):
        v += a * vnoise(shape, (max(1, base[0] * 2**i), base[1] * 2**i), seed + i); t += a; a *= .5
    return v / t
def ridge1d(n, cells, seed, oct=4):
    x = np.zeros(n); a = .5; t = 0
    for i in range(oct):
        r = np.random.default_rng(seed + i).random(cells * 2**i + 3)
        xs = np.linspace(0, len(r) - 3, n); i0 = xs.astype(int); f = xs - i0; f = f * f * (3 - 2 * f)
        x += a * (r[i0] * (1 - f) + r[i0 + 1] * f); t += a; a *= .45
    return x / t
y = np.arange(H)[:, None] / H
rgb = np.zeros((H, W, 3)); A = np.zeros((H, W))
WHITE = np.array([1.0, 1.0, 1.0]); BLUE = np.array([0.27, 0.50, 0.88]); DEEP = np.array([0.10, 0.22, 0.58]); HAZE = np.array([0.74, 0.84, 0.97])
layers = [  # top of the mounds (fraction of H), mound size (cells), how blue, opacity
    (0.14, 3, 0.55, 0.70, 11),
    (0.30, 3, 0.25, 0.95, 23),
    (0.50, 4, 0.05, 1.00, 37),
]
for top, cells, blue, op, seed in layers:
    edge = top + (1 - ridge1d(W, cells, seed, oct=2)) * 0.22          # the skyline of the mounds
    soft = fbm((H, W), (2, 5), seed + 100, oct=3)                     # billowing inside
    d = (y - edge[None, :]) / 0.07 + (soft - .5) * 1.1
    a = np.clip(d, 0, 1); a = a * a * (3 - 2 * a)
    a *= np.clip(0.75 + (fbm((H, W), (2, 6), seed + 200) - .5) * 1.2, 0, 1) * op   # thinner patches
    # light: white on the upper faces of the mounds, blue in the folds
    lit = np.clip(1.25 - (d - 1) * 0.16 + (soft - .5) * 1.4, 0, 1) ** .8   # white crowns, blue lower down
    fold = np.clip((fbm((H, W), (2, 6), seed + 300, oct=3) - .45) * 2.6, 0, 1)
    c = WHITE[None, None] * lit[..., None] + BLUE[None, None] * (1 - lit[..., None])
    c = c * (1 - fold[..., None] * .5) + BLUE * fold[..., None] * .5
    c = c * (1 - blue * .55) + BLUE * blue * .55
    hz = np.clip((y - .6) / .4, 0, 1)[..., None] * .55
    c = c * (1 - hz) + HAZE * hz     # lighter, hazier at the bottom
    rgb = rgb * (1 - a[..., None]) + c * a[..., None]; A = A + a * (1 - A)
# a soft grey-blue wisp up and to the left, drifting over the far mounds
wy = np.exp(-((y - .16) / .06) ** 2) * np.exp(-((np.arange(W)[None] / W - .2) / .16) ** 2)
wa = np.clip(wy * (0.5 + fbm((H, W), (3, 12), 999) * .9) * .55, 0, 1)
rgb = rgb * (1 - wa[..., None]) + np.array([0.62, 0.66, 0.78]) * wa[..., None]; A = A + wa * (1 - A)
col = np.divide(rgb, np.maximum(A[..., None], 1e-4)); col = np.clip(col, 0, 1)
img = Image.fromarray(np.dstack([col * 255, A * 255]).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(6))
out = sys.argv[1]
img.save(f'{out}/footer-clouds.webp', quality=82, method=6)
img.resize((1280, H // 2), Image.LANCZOS).save(f'{out}/footer-clouds-sm.webp', quality=80, method=6)
bg = Image.new('RGBA', (W, H)); g = np.linspace(0, 1, H)[:, None]
sky = (np.array([3, 6, 26]) * (1 - g[..., None]) + np.array([10, 40, 140]) * g[..., None]) * np.ones((1, W, 1))
bg = Image.fromarray(np.dstack([sky, np.full((H, W), 255)]).astype(np.uint8), 'RGBA'); bg.alpha_composite(img)
bg.convert('RGB').resize((1280, H // 2)).save(sys.argv[2])
