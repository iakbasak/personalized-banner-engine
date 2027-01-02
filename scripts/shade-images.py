"""Draws the pictures the shade picker needs. Run it again only after src/data/shades.json or a packshot changes:

    pip install pillow numpy && python3 scripts/shade-images.py [packshots | textures]

1. public/products/<product>--<shade>.webp: the packshot in every other shade. Only the make-up changes colour; its
   light and its shine stay, because each pixel is split into colour times light, plus shine.
2. src/assets/textures/<name>.webp: how the make-up looks spread out, as light and shadow over a flat shade.
   <name>-shape.webp says where there is any, so the page can put any shade behind it;
   <name>-close.webp fills the whole picture.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = ROOT / 'public/products'
TEXTURES = ROOT / 'src/assets/textures'
SHADES = json.loads((ROOT / 'src/data/shades.json').read_text())
# Product: its shades, its own shade, and the part of the packshot (top, bottom) that holds colour
PACKS = {
    'lip-velvet-007': ('velvet', '007', (0, .29)), 'lip-velvet-012': ('velvet', '012', (0, .275)), 'lip-velvet-021': ('velvet', '021', (0, .285)),
    'lip-liner-07': ('liner', '07', (0, 1)), 'lip-gloss-03': ('gloss', '03', (.4, 1)),
    'face-found-n120': ('skin', 'n120', (.34, 1)), 'face-found-w230': ('skin', 'w230', (.36, 1)), 'face-concealer-n120': ('skin', 'n120', (0, 1)),
    'face-blush-petal': ('cheek', 'petal', (0, 1)), 'face-blush-baked': ('cheek', 'rose-glow', (0, 1)), 'face-blush-dewy': ('cheek', 'pink-dew', (.3, 1)),
}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def recolour():
    for pid, (family, own, (top, bottom)) in PACKS.items():
        im = np.asarray(Image.open(PRODUCTS / f'{pid}.png').convert('RGBA')) / 255
        px, alpha = im[..., :3], im[..., 3:]
        h = px.shape[0]
        y = np.arange(h)[:, None] / h
        area = step(top - .001, top, y) * (1 - step(bottom, bottom + .012, y)) * np.ones(px.shape[:2])
        me = next(s for s in SHADES[family] if s['id'] == own)
        hue = rgb(me['hex'])
        chroma, sat = px.max(-1) - px.min(-1), (px.max(-1) - px.min(-1)) / np.maximum(px.max(-1), .02)
        # The colour direction of the make-up: how close each pixel's tint is to it
        d = px - px.mean(-1, keepdims=True)
        t = hue - hue.mean()
        near = (d @ t) / np.maximum(np.linalg.norm(d, axis=-1) * np.linalg.norm(t), 1e-4)
        want = (hue.max() - hue.min()) / hue.max()
        w = area * step(.8 if pid != 'lip-liner-07' else .93, .97, near) * step(.15, .5, sat / want)
        base = np.median(px[(w > .9) & (alpha[..., 0] > .9) & (chroma > .15)], axis=0)
        light = (px / base).min(-1, keepdims=True)
        shine = px - light * base
        for s in SHADES[family]:
            if s['id'] == own:
                continue
            aim = np.clip(rgb(s['hex']) * np.clip(base.mean() / hue.mean(), .8, 1.25), 0, 1)
            new = px * (1 - w[..., None]) + (light * aim + shine) * w[..., None]
            out = np.concatenate([np.clip(new, 0, 1), alpha], -1)
            Image.fromarray((out * 255).round().astype('uint8')).save(PRODUCTS / f'{pid}--{s["id"]}.webp', quality=86, method=4)


rng = np.random.default_rng(7)


def noise(shape, scale, seed=None):
    """Smooth noise from -1 to 1; scale is the size of its bumps in pixels, (down, across)."""
    r = np.random.default_rng(seed) if seed is not None else rng
    small = r.normal(size=(max(2, int(shape[0] / scale[0]) + 3), max(2, int(shape[1] / scale[1]) + 3)))
    big = Image.fromarray(small.astype('float32')).resize((int(small.shape[1] * scale[1]), int(small.shape[0] * scale[0])), Image.BICUBIC)
    a = np.asarray(big)[:shape[0], :shape[1]]
    return a / max(1e-6, np.abs(a).max())




def blur(a, r):
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fy ** 2 + fx ** 2)), a.shape)


W, H = 1200, 1200


def stroke(cx, cy, length, width, angle, rough, seed):
    """One pull of a spatula. Returns its height, 0 outside."""
    yy, xx = np.mgrid[0:H, 0:W].astype('float32')
    a = np.radians(angle)
    u = ((xx - cx) * np.cos(a) + (yy - cy) * np.sin(a)) / length + .5
    v = (-(xx - cx) * np.sin(a) + (yy - cy) * np.cos(a))
    v = v + 26 * np.sin(u * 3.1 + seed) + 10 * noise((H, W), (260, 260), seed)
    v = v / width + .5
    r = np.random.default_rng(seed)
    n = 900
    line = lambda k, s: np.interp(np.linspace(0, 1, n), np.linspace(0, 1, k), r.normal(size=k)) * s
    at = lambda f: np.interp(np.clip(v, 0, 1), np.linspace(0, 1, n), f)
    # Streaks along the pull, coarse and fine
    streak = at(line(9, .5) + line(26, .34) + line(90, .2 * rough) + line(300, .1 * rough))
    start, end = at(line(5, .018) + line(14, .005)), at(line(8, .05) + line(50, .03 * rough) + line(200, .014 * rough))
    edge = 1 + .035 * noise((H, W), (70, 70), seed + 1)
    inside = np.minimum.reduce([u - .03 - start, (.97 + end - u) * 1.0, v * width / length * edge, (1 - v) * width / length * edge]) * length
    body = step(0, 20, inside)
    lip = np.exp(-((inside - 18) / 12) ** 2) * .55 + np.exp(-((u - .1) / .05) ** 2) * .5
    wave = .3 * noise((H, W), (150, 110), seed + 2)
    thin = 1 - .45 * step(.55, 1, u)
    return body * (1.1 * thin + .34 * streak * (.5 + u) + lip * thin + wave), step(-1.2, 1.2, inside)


def light_up(height, shape, name, relief, shine, grain=0.):
    gy, gx = np.gradient(blur(height, 1.6) * relief + blur(height, 7) * relief * 1.6)
    nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
    l = np.array([-.5, -.62, .6]); l = l / np.linalg.norm(l)
    lit = (-gx * l[0] - gy * l[1] + l[2]) * nz
    half = l + np.array([0, 0, 1]); half = half / np.linalg.norm(half)
    spec = np.clip((-gx * half[0] - gy * half[1] + half[2]) * nz, 0, 1)
    if grain:
        lit = lit + grain * rng.normal(size=lit.shape)
    rel = lit - l[2]
    dark = np.clip(-rel, 0, 1) * .8
    lights = np.clip(rel, 0, 1) * .55 + shine * spec ** 60 * .55 + shine * np.clip(rel - .12, 0, 1)
    a = np.clip(np.where(lights > dark, lights - dark * .5, dark - lights * .5), 0, .82)
    white = (lights > dark)
    rgba = np.zeros((H, W, 4), 'uint8')
    rgba[..., :3] = white[..., None] * 255
    rgba[..., 3] = (a * shape * 255).astype('uint8')
    TEXTURES.mkdir(exist_ok=True)
    whole = shape.min() == 1
    # A blur wraps round at the edges; where the make-up reaches them, cut that off
    Image.fromarray(rgba[40:-40, 40:-40] if whole else rgba).resize((800, 800), Image.LANCZOS).save(TEXTURES / f'{name}.webp', quality=76, method=4)
    if whole:
        return
    m = np.zeros((H, W, 4), 'uint8'); m[..., 3] = (shape * 255).astype('uint8')
    Image.fromarray(m).resize((800, 800), Image.LANCZOS).save(TEXTURES / f'{name}-shape.webp', quality=70, method=4)


def over(under, top):
    (a, sa), (b, sb) = under, top
    return np.where(sb > .5, b + a * .35 * sb, a), np.maximum(sa, sb)


def textures():
    cream = over(stroke(640, 760, 980, 330, 24, 1, 3), stroke(590, 480, 1000, 320, 47, 1, 11))
    light_up(*cream, 'cream', 34, .55)
    # Liquid: the same pulls, thinner and wetter: soft streaks, round ends, more shine
    liquid = over(stroke(650, 770, 900, 330, 20, .5, 52), stroke(600, 480, 940, 370, 38, .5, 57))
    shape = step(.43, .57, blur(liquid[1], 14))
    light_up(blur(liquid[0], 3.2) * shape, shape, 'liquid', 30, .95)
    # Powder: a brushed heap with crumbs around it
    yy, xx = np.mgrid[0:H, 0:W].astype('float32')
    d = np.hypot((xx - 600) / 1.18, yy - 610) + 90 * noise((H, W), (190, 190), 5) + 42 * noise((H, W), (60, 60), 6) + 16 * noise((H, W), (16, 16), 7)
    heap = 1 - step(300, 318, d)
    crumbs = (noise((H, W), (20, 20), 8) > .5 + .55 * step(330, 560, d)) * (d > 300) * (d < 540)
    shape = np.clip(blur(np.maximum(heap, crumbs), 1), 0, 1)
    height = shape * (1.2 + .8 * noise((H, W), (120, 120), 9) + .5 * noise((H, W), (34, 34), 10) + .42 * noise((H, W), (11, 11), 12) + .12 * noise((H, W), (4, 4), 13)) * step(600, 120, d)
    light_up(height, shape, 'powder', 11, 0, .05)



def close_ups():
    """The same make-up so near that it fills the picture."""
    yy, xx = np.mgrid[0:H, 0:W].astype('float32')
    ones = np.ones((H, W))

    def pulls(angle, bend, seed, fine):
        a = np.radians(angle)
        u, v = xx * np.cos(a) + yy * np.sin(a), -xx * np.sin(a) + yy * np.cos(a)
        v = v + bend * np.sin(u / 420 + seed) + 24 * noise((H, W), (420, 420), seed)
        r = np.random.default_rng(seed)
        line = lambda gap, s: np.interp(v, np.arange(-1800, 1800, gap), r.normal(size=len(np.arange(-1800, 1800, gap)))) * s
        return line(210, 1.) + line(74, .55) + line(24, .22 * fine) + line(8, .09 * fine) + .5 * noise((H, W), (330, 240), seed + 1), v

    one, v1 = pulls(32, 70, 61, 1)
    two, _ = pulls(58, 50, 65, 1)
    # A second pull laid over the first, with a soft ridge where it ends
    edge = v1 - 130 + 40 * noise((H, W), (300, 300), 66)
    top = step(-6, 10, edge)
    light_up(one * (1 - top) + (two + 1.4) * top + 1.1 * np.exp(-((edge - 22) / 20) ** 2), ones, 'cream-close', 34, .5)
    wet, v2 = pulls(28, 120, 71, .12)
    light_up(blur(wet, 7) * 1.5 + 1.2 * np.exp(-((v2 - 120) / 60) ** 2), ones, 'liquid-close', 58, 1.)
    crumbs = .9 * noise((H, W), (230, 230), 81) + .55 * noise((H, W), (70, 70), 82) + .42 * noise((H, W), (26, 26), 83) + .3 * noise((H, W), (10, 10), 84) + .1 * noise((H, W), (4, 4), 85)
    light_up(crumbs, ones, 'powder-close', 8, 0, .03)


if 'textures' not in sys.argv:
    recolour()
if 'packshots' not in sys.argv:
    textures()
    close_ups()
