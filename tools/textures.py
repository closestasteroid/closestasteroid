"""Generates realistic textures (colour + normal map, and a height map for irregular shapes)
for the bodies Solar System Scope does not cover. Each recipe follows what spacecraft imaged."""
import numpy as np, json, os, sys
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(OUT, exist_ok=True)
F = np.float32

# ---------- grid
def grid(w, h):
    lon = (np.arange(w, dtype=F) + 0.5) / w * 2 * np.pi - np.pi
    lat = np.pi / 2 - (np.arange(h, dtype=F) + 0.5) / h * np.pi
    LON, LAT = np.meshgrid(lon, lat)
    cl = np.cos(LAT)
    return LON, LAT, np.stack([cl * np.cos(LON), cl * np.sin(LON), np.sin(LAT)], -1).astype(F)

def unit(lat, lon):
    lat, lon = np.radians(lat), np.radians(lon)
    return np.array([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], F)

# ---------- Perlin noise (3D, vectorised, seamless on the sphere)
class Noise:
    def __init__(self, seed):
        r = np.random.RandomState(seed)
        p = r.permutation(256); self.p = np.concatenate([p, p]).astype(np.int32)
        g = r.normal(size=(256, 3)); self.g = (g / np.linalg.norm(g, axis=1, keepdims=True)).astype(F)
    def __call__(self, P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        xi, yi, zi = np.floor(x).astype(np.int32), np.floor(y).astype(np.int32), np.floor(z).astype(np.int32)
        xf, yf, zf = x - xi, y - yi, z - zi
        xi &= 255; yi &= 255; zi &= 255
        fade = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
        u, v, w = fade(xf), fade(yf), fade(zf)
        p, g = self.p, self.g
        def grad(ix, iy, iz, dx, dy, dz):
            h = p[p[p[ix] + iy] + iz] & 255
            G = g[h]
            return G[..., 0] * dx + G[..., 1] * dy + G[..., 2] * dz
        n000 = grad(xi, yi, zi, xf, yf, zf); n100 = grad(xi + 1, yi, zi, xf - 1, yf, zf)
        n010 = grad(xi, yi + 1, zi, xf, yf - 1, zf); n110 = grad(xi + 1, yi + 1, zi, xf - 1, yf - 1, zf)
        n001 = grad(xi, yi, zi + 1, xf, yf, zf - 1); n101 = grad(xi + 1, yi, zi + 1, xf - 1, yf, zf - 1)
        n011 = grad(xi, yi + 1, zi + 1, xf, yf - 1, zf - 1); n111 = grad(xi + 1, yi + 1, zi + 1, xf - 1, yf - 1, zf - 1)
        l = lambda a, b, t: a + (b - a) * t
        return l(l(l(n000, n100, u), l(n010, n110, u), v), l(l(n001, n101, u), l(n011, n111, u), v), w)

def fbm(n, P, freq, oct=6, gain=0.5, off=0.0):
    s = np.zeros(P.shape[:-1], F); a = 1.0; f = freq; tot = 0
    for i in range(oct):
        s += a * n(P * f + off + i * 17.3); tot += a; a *= gain; f *= 2.03
    return s / tot  # roughly -0.6..0.6

def ridged(n, P, freq, oct=6):
    s = np.zeros(P.shape[:-1], F); a = 1.0; f = freq; tot = 0
    for i in range(oct):
        s += a * (1 - np.abs(n(P * f + i * 9.1))); tot += a; a *= 0.5; f *= 2.1
    return s / tot

def ss(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# ---------- craters (height + freshness)
def craters(D, LAT, LON, count, rmin, rmax, seed, depth=0.25, alpha=2.2, fresh_frac=0.12, pole=None):
    h, w = LAT.shape
    H = np.zeros((h, w), F); B = np.zeros((h, w), F)
    r_ = np.random.RandomState(seed)
    for k in range(count):
        u = r_.rand()
        rad = (rmin ** (1 - alpha) + u * (rmax ** (1 - alpha) - rmin ** (1 - alpha))) ** (1 / (1 - alpha))
        if pole is None:
            z = r_.uniform(-1, 1); th = r_.uniform(-np.pi, np.pi)
        else:
            z, th = pole
        c = np.array([np.sqrt(1 - z * z) * np.cos(th), np.sqrt(1 - z * z) * np.sin(th), z], F)
        latc = np.arcsin(z); ext = rad * 2.2
        j0 = max(0, int((np.pi / 2 - (latc + ext)) / np.pi * h) - 1); j1 = min(h, int((np.pi / 2 - (latc - ext)) / np.pi * h) + 2)
        cosl = max(np.cos(min(np.pi / 2 - 1e-3, abs(latc) + ext)), 1e-3)
        lext = ext / cosl
        if lext >= np.pi: cols = np.arange(w)
        else:
            i0 = int((th - lext + np.pi) / (2 * np.pi) * w) - 1; i1 = int((th + lext + np.pi) / (2 * np.pi) * w) + 2
            cols = np.arange(i0, i1) % w
        sub = D[j0:j1][:, cols]
        d = np.arccos(np.clip(sub @ c, -1, 1)); x = d / rad
        dep = depth * rad * (0.6 if rad > 0.15 else 1.0)
        prof = np.where(x < 1, dep * (x * x - 1), 0) + dep * 0.45 * np.exp(-((x - 1) / 0.22) ** 2) * (x > 0.6)
        prof += np.where(x > 1, dep * 0.2 * np.exp(-(x - 1) * 3) , 0) * (x < 2.2)
        if rad > 0.08: prof += dep * 0.5 * np.exp(-(x / 0.12) ** 2)  # central peak
        H[j0:j1, cols] += prof.astype(F)
        if r_.rand() < fresh_frac:
            B[j0:j1, cols] += (np.exp(-((x - 1) / 0.35) ** 2) * 0.8 + np.where(x < 3, np.exp(-(x - 1).clip(0) * 1.2) * 0.3, 0)).astype(F)
    return H, np.clip(B, 0, 1.5)

def lines(D, count, width, seed, arc=(0.6, 2.5), wobble=None, n=None):
    """great-circle arcs (cracks, lineae, troughs) -> mask 0..1"""
    r_ = np.random.RandomState(seed); M = np.zeros(D.shape[:-1], F)
    for k in range(count):
        a = r_.normal(size=3); a /= np.linalg.norm(a)
        s = D @ a.astype(F)
        if wobble is not None: s = s + wobble * 0.04
        ref = np.cross(a, [0, 0, 1]); ref = ref / (np.linalg.norm(ref) + 1e-9); ref2 = np.cross(a, ref)
        ang = np.arctan2(D @ ref2.astype(F), D @ ref.astype(F))
        c = r_.uniform(-np.pi, np.pi); L = r_.uniform(*arc) / 2
        dang = np.abs((ang - c + np.pi) % (2 * np.pi) - np.pi)
        wdt = width * r_.uniform(0.6, 1.4)
        M = np.maximum(M, np.exp(-(s / wdt) ** 2) * ss(L, L * 0.7, dang))
    return M

def palette(t, stops):
    t = np.clip(t, 0, 1); xs = np.array([s[0] for s in stops], F); cs = np.array([s[1] for s in stops], F)
    return np.stack([np.interp(t, xs, cs[:, i]) for i in range(3)], -1)

_fine = None
def save(name, color, height, nstrength, LAT, shape_h=None):
    global _fine
    if _fine is None:
        nn = Noise(999); _fine = (fbm(nn, D, 24, 4) * 1.0).astype(F)
    color = color * (1 + _fine[..., None] * 0.18)
    height = height + _fine * 0.002
    color = np.clip(color, 0, 255).astype(np.uint8)
    Image.fromarray(color).save(f'{OUT}/{name}.jpg', quality=86, optimize=True, progressive=True)
    h, w = height.shape
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / (2 * (2 * np.pi / w)) / np.maximum(np.cos(LAT), 0.05)
    dy = np.concatenate([height[1:2] - height[:1], (height[2:] - height[:-2]) / 2, height[-1:] - height[-2:-1]], 0) / (np.pi / h) * -1
    nx, ny = -dx * nstrength, -dy * nstrength
    nz = np.ones_like(nx); l = np.sqrt(nx * nx + ny * ny + nz * nz)
    N = np.stack([nx / l, ny / l, nz / l], -1)
    Image.fromarray(((N * 0.5 + 0.5) * 255).astype(np.uint8)).save(f'{OUT}/{name}_n.jpg', quality=88, optimize=True)
    meta = {}
    if shape_h is not None:
        lo, hi = float(shape_h.min()), float(shape_h.max())
        Image.fromarray(((shape_h - lo) / (hi - lo + 1e-9) * 255).astype(np.uint8)).resize((512, 256), Image.BILINEAR).save(f'{OUT}/{name}_h.png', optimize=True)
        meta = {'hmin': round(lo, 4), 'hmax': round(hi, 4)}
    print(name, 'ok', flush=True)
    return meta

def ellipsoid_r(D, ax, center=(0, 0, 0)):
    """distance from origin to ellipsoid surface along each direction"""
    a = np.array(ax, F); c = np.array(center, F)
    d = D / a; o = -c / a
    A = (d * d).sum(-1); Bq = 2 * (d * o).sum(-1); C = (o * o).sum() - 1
    disc = np.maximum(Bq * Bq - 4 * A * C, 0)
    return (-Bq + np.sqrt(disc)) / (2 * A)

META = {}
W, H_ = 1024, 512
LON, LAT, D = grid(W, H_)

def rocky_body(name, seed, base, var, cr_count=900, cr_max=0.25, cr_depth=0.25, nstr=6.0, fresh=0.1, extra=None, shape=None, shape_noise=0.0):
    n = Noise(seed)
    hgt = fbm(n, D, 2.0, 6) * 0.04
    Hc, Bc = craters(D, LAT, LON, cr_count, 0.008, cr_max, seed + 1, cr_depth, fresh_frac=fresh)
    hgt = hgt + Hc
    col_t = 0.5 + fbm(n, D, 3.0, 5, off=3.3) * 1.2
    col = palette(col_t, var) if isinstance(var, list) else np.full(D.shape, base, F)
    col = col * (0.88 + 0.12 * np.clip(hgt * 8 + 0.5, 0, 1))[..., None]
    col = col + Bc[..., None] * 40
    if extra: col, hgt = extra(n, col, hgt)
    sh = None
    if shape is not None:
        sh = shape + hgt * shape_noise
    META[name] = save(name, col, hgt, nstr, LAT, sh)

# ===================== recipes =====================
def io():
    n = Noise(11)
    base = palette(0.5 + fbm(n, D, 2.2, 6) * 1.3, [(0, (205, 160, 70)), (0.35, (232, 205, 110)), (0.6, (240, 225, 150)), (0.8, (214, 170, 92)), (1, (180, 120, 60))])
    frost = ss(0.12, 0.3, fbm(n, D, 3.5, 5, off=8.0)); base = base * (1 - frost[..., None] * 0.6) + np.array([238, 236, 220], F) * frost[..., None] * 0.6
    polar = ss(0.85, 1.25, np.abs(LAT) + fbm(n, D, 4, 4) * 0.4); base = base * (1 - polar[..., None] * 0.55) + np.array([150, 120, 90], F) * polar[..., None] * 0.55
    hgt = fbm(n, D, 3.0, 5) * 0.02
    r_ = np.random.RandomState(12)
    for k in range(140):  # volcanic paterae: dark centres, reddish halos
        c = r_.normal(size=3); c /= np.linalg.norm(c); rad = r_.uniform(0.006, 0.03)
        d = np.arccos(np.clip(D @ c.astype(F), -1, 1)) * (1 + 0.6 * fbm(n, D, 25, 3, off=k))
        dark = ss(rad, rad * 0.6, d); halo = np.exp(-(d / (rad * r_.uniform(2.5, 6))) ** 2) * r_.uniform(0.15, 0.6)
        hc = [(190, 80, 40), (230, 225, 200), (120, 60, 30)][r_.randint(3)]
        base = base * (1 - halo[..., None] * 0.5) + np.array(hc, F) * halo[..., None] * 0.5
        base = base * (1 - dark[..., None] * 0.85) + np.array([30, 20, 15], F) * dark[..., None] * 0.85
        hgt = hgt - dark * 0.01
    for c, R in [((-19, -105), 0.22)]:  # Pele's red plume ring
        d = np.arccos(np.clip(D @ unit(*c), -1, 1)); ring = np.exp(-((d - R) / 0.03) ** 2)
        base = base * (1 - ring[..., None] * 0.6) + np.array([200, 70, 40], F) * ring[..., None] * 0.6
    META['io'] = save('io', base, hgt, 4, LAT)

def europa():
    n = Noise(21)
    base = palette(0.55 + fbm(n, D, 2.0, 6) * 1.2, [(0, (180, 150, 115)), (0.45, (222, 210, 190)), (0.75, (240, 236, 228)), (1, (250, 248, 244))])
    chaos = ss(0.1, 0.35, fbm(n, D, 1.6, 6, off=5.5))
    base = base * (1 - chaos[..., None] * 0.45) + np.array([150, 105, 75], F) * chaos[..., None] * 0.45
    wob = fbm(n, D, 6, 4, off=2.2)
    L1 = lines(D, 70, 0.006, 22, (0.8, 3.0), wob); L2 = lines(D, 160, 0.003, 23, (0.3, 1.5), wob)
    lin = np.maximum(L1, L2 * 0.7)
    base = base * (1 - lin[..., None] * 0.65) + np.array([125, 70, 45], F) * lin[..., None] * 0.65
    hgt = fbm(n, D, 5, 5) * 0.01 + lin * 0.006 - chaos * 0.004
    d = np.arccos(np.clip(D @ unit(-25, -89), -1, 1))  # Pwyll crater + bright rays
    rays = np.exp(-(d / 0.02) ** 2) + np.where(d < 0.7, (0.5 + 0.5 * np.cos(np.arctan2(D[..., 1], D[..., 0]) * 23)) ** 8 * np.exp(-d * 4) * 0.8, 0)
    base = base + rays[..., None] * 50
    META['europa'] = save('europa', base, hgt, 3, LAT)

def ganymede():
    n = Noise(31)
    dark = ss(0.02, 0.18, fbm(n, D, 1.4, 6))
    bright = palette(0.5 + fbm(n, D, 3, 5, off=1.1), [(0, (150, 140, 128)), (1, (205, 198, 186))])
    darkc = palette(0.5 + fbm(n, D, 3, 5, off=2.2), [(0, (70, 62, 52)), (1, (115, 102, 86))])
    base = bright * (1 - dark[..., None]) + darkc * dark[..., None]
    groove = (0.5 + 0.5 * np.sin((D @ np.array([0.3, 0.8, 0.5], F)) * 180 + fbm(n, D, 4, 3) * 30)) * (1 - dark)
    base = base * (1 - groove[..., None] * 0.12)
    Hc, Bc = craters(D, LAT, LON, 700, 0.006, 0.12, 32, 0.22, fresh_frac=0.18)
    base = base + Bc[..., None] * 70
    polar = ss(0.75, 1.1, np.abs(LAT)); base = base * (1 - polar[..., None] * 0.35) + np.array([220, 222, 225], F) * polar[..., None] * 0.35
    hgt = Hc + groove * 0.004 + fbm(n, D, 3, 5) * 0.01
    META['ganymede'] = save('ganymede', base, hgt, 5, LAT)

def callisto():
    n = Noise(41)
    base = palette(0.5 + fbm(n, D, 2.5, 6) * 1.2, [(0, (55, 48, 40)), (0.5, (85, 74, 60)), (1, (120, 106, 88))])
    Hc, Bc = craters(D, LAT, LON, 2600, 0.004, 0.08, 42, 0.25, fresh_frac=0.35)
    base = base + Bc[..., None] * 95
    d = np.arccos(np.clip(D @ unit(15, -57), -1, 1))  # Valhalla multi-ring basin
    rings = (0.5 + 0.5 * np.cos(d * 60)) ** 6 * np.exp(-d * 2.5) * (d < 0.9)
    centre = np.exp(-(d / 0.12) ** 2)
    base = base + (rings * 45 + centre * 70)[..., None]
    hgt = Hc + rings * 0.004 + fbm(n, D, 4, 5) * 0.01
    META['callisto'] = save('callisto', base, hgt, 6, LAT)

def titan():
    n = Noise(51)
    base = palette(0.5 + fbm(n, D, 1.5, 5) * 0.8, [(0, (190, 128, 50)), (1, (222, 160, 78))])
    dunes = ss(0.45, 0.2, np.abs(LAT)) * ss(-0.05, 0.15, fbm(n, D, 2.0, 5, off=4))
    base = base * (1 - dunes[..., None] * 0.18)
    xan = np.exp(-(np.arccos(np.clip(D @ unit(-10, -100), -1, 1)) / 0.45) ** 2); base = base + xan[..., None] * 18
    hgt = fbm(n, D, 3, 4) * 0.004
    META['titan'] = save('titan', base, hgt, 1.5, LAT)

def triton():
    n = Noise(61)
    cap = ss(-0.15, -0.35, LAT / 1.5 + fbm(n, D, 2.5, 5) * 0.25)
    capc = palette(0.5 + fbm(n, D, 3, 5) * 1.2, [(0, (210, 175, 165)), (1, (245, 225, 215))])
    north = palette(0.5 + fbm(n, D, 4, 5, off=2) * 1.2, [(0, (130, 140, 140)), (1, (185, 190, 185))])
    cell = np.abs(fbm(n, D, 14, 3, off=7)) ; north = north * (0.85 + 0.3 * ss(0.0, 0.12, cell))[..., None]
    base = capc * cap[..., None] + north * (1 - cap[..., None])
    streaks = lines(D, 50, 0.004, 62, (0.06, 0.25)) * cap
    base = base * (1 - streaks[..., None] * 0.6)
    Hc, _ = craters(D, LAT, LON, 120, 0.005, 0.04, 63, 0.15)
    hgt = Hc * 0.6 + cell * 0.01 * (1 - cap)
    META['triton'] = save('triton', base, hgt, 3, LAT)

def pluto():
    n = Noise(71)
    base = palette(0.5 + fbm(n, D, 2.2, 6) * 1.3, [(0, (150, 108, 76)), (0.5, (205, 170, 135)), (1, (232, 210, 182))])
    ds = np.arccos(np.clip(D @ unit(20, 175), -1, 1))
    sp = ss(0.42, 0.30, ds * (1 + 0.25 * fbm(n, D, 3, 4)))  # Sputnik Planitia (left lobe of the heart)
    de = np.arccos(np.clip(D @ unit(0, -150), -1, 1))
    east = ss(0.55, 0.3, de * (1 + 0.4 * fbm(n, D, 2.5, 4, off=1)))  # eastern lobe of Tombaugh Regio
    cell = np.abs(fbm(n, D, 18, 3, off=4)); cells = ss(0.0, 0.05, cell)
    heart = np.maximum(sp, east * 0.85)
    base = base * (1 - heart[..., None]) + np.array([244, 236, 222], F) * heart[..., None]
    base = base * (1 - (sp * (1 - cells) * 0.12)[..., None])
    lonc = np.degrees(LON)
    cth = ss(0.0, 1.0, (1 - np.abs((lonc - 95) / 75)).clip(0, 1) * 3) * ss(0.38, 0.1, np.abs(LAT + 0.12 + fbm(n, D, 3, 4) * 0.3))
    base = base * (1 - cth[..., None] * 0.85) + np.array([75, 35, 22], F) * cth[..., None] * 0.85  # Cthulhu Macula
    npole = ss(0.95, 1.35, LAT + fbm(n, D, 3, 4) * 0.3); base = base * (1 - npole[..., None] * 0.5) + np.array([165, 120, 95], F) * npole[..., None] * 0.5
    Hc, Bc = craters(D, LAT, LON, 500, 0.006, 0.12, 72, 0.2, fresh_frac=0.1)
    Hc = Hc * (1 - sp)
    hgt = Hc + fbm(n, D, 4, 5) * 0.012 * (1 - sp) + cells * 0.002 * sp
    META['pluto'] = save('pluto', base, hgt, 5, LAT)

def charon():
    n = Noise(81)
    base = palette(0.5 + fbm(n, D, 2.5, 6) * 1.2, [(0, (110, 106, 102)), (1, (182, 178, 172))])
    cap = ss(1.0, 1.35, LAT + fbm(n, D, 3, 4) * 0.35)
    base = base * (1 - cap[..., None] * 0.75) + np.array([95, 50, 35], F) * cap[..., None] * 0.75  # Mordor Macula
    can = lines(D, 14, 0.01, 82, (0.8, 1.8)) * ss(0.6, 0.2, np.abs(LAT - 0.1))
    Hc, Bc = craters(D, LAT, LON, 700, 0.006, 0.1, 83, 0.22, fresh_frac=0.15)
    base = base * (1 - can[..., None] * 0.3) + Bc[..., None] * 50
    hgt = Hc - can * 0.02 + fbm(n, D, 4, 5) * 0.01
    META['charon'] = save('charon', base, hgt, 5, LAT)

def ceres():
    def extra(n, col, hgt):
        d = np.arccos(np.clip(D @ unit(20, 239 - 360), -1, 1))
        occ = -0.03 * ss(0.1, 0.0, d) + 0.012 * np.exp(-((d - 0.1) / 0.02) ** 2)
        fac = np.exp(-(d / 0.012) ** 2) + 0.6 * np.exp(-(np.arccos(np.clip(D @ unit(19.5, 242 - 360), -1, 1)) / 0.009) ** 2)
        col = col * (1 - fac[..., None]) + np.array([245, 245, 240], F) * fac[..., None]
        ah = np.exp(-(np.arccos(np.clip(D @ unit(-10, 316 - 360), -1, 1)) / 0.02) ** 2)  # Ahuna Mons
        col = col + ah[..., None] * 60
        return col, hgt + occ + ah * 0.01
    rocky_body('ceres', 91, None, [(0, (70, 68, 66)), (0.5, (100, 98, 95)), (1, (128, 125, 120))], 1800, 0.15, 0.2, 6, 0.08, extra)

def mimas():
    def extra(n, col, hgt):
        d = np.arccos(np.clip(D @ unit(0, -110), -1, 1))
        x = d / 0.33
        h = np.where(x < 1, 0.09 * (x * x - 1), 0) + 0.04 * np.exp(-((x - 1) / 0.15) ** 2) + 0.05 * np.exp(-(x / 0.1) ** 2)
        return col, hgt + h
    rocky_body('mimas', 101, None, [(0, (165, 162, 158)), (1, (215, 212, 208))], 2400, 0.12, 0.3, 7, 0.05, extra)

def enceladus():
    def extra(n, col, hgt):
        south = ss(-1.0, -1.25, LAT)
        st = np.zeros_like(LAT)
        for k in range(4):
            off = -0.15 + k * 0.1
            s = D @ np.array([0.0, 1.0, 0.0], F) - off + fbm(n, D, 5, 3) * 0.03
            st = np.maximum(st, np.exp(-(s / 0.012) ** 2))
        st = st * ss(-0.95, -1.15, LAT)
        col = col * (1 - st[..., None] * 0.45) + np.array([120, 160, 185], F) * st[..., None] * 0.45
        hgt = hgt * (1 - ss(0.2, -0.6, LAT) * 0.8) - st * 0.02
        return col, hgt
    rocky_body('enceladus', 111, None, [(0, (232, 236, 240)), (1, (252, 253, 255))], 700, 0.08, 0.2, 4, 0.0, extra)

def tethys():
    def extra(n, col, hgt):
        d = np.arccos(np.clip(D @ unit(30, -130), -1, 1)); x = d / 0.4
        hgt = hgt + np.where(x < 1, 0.05 * (x * x - 1), 0) + 0.02 * np.exp(-((x - 1) / 0.15) ** 2)
        ith = lines(D, 1, 0.035, 112, (3.0, 3.2)); hgt = hgt - ith * 0.03; col = col * (1 - ith[..., None] * 0.15)
        return col, hgt
    rocky_body('tethys', 121, None, [(0, (200, 198, 192)), (1, (236, 234, 230))], 1600, 0.1, 0.25, 6, 0.05, extra)

def dione():
    def extra(n, col, hgt):
        trail = ss(0.0, 0.6, -(D @ np.array([0, 1, 0], F)))
        wisp = lines(D, 60, 0.005, 132, (0.2, 0.8)) * trail
        col = col * (1 - trail[..., None] * 0.15) + wisp[..., None] * 80
        return col, hgt - wisp * 0.01
    rocky_body('dione', 131, None, [(0, (175, 172, 168)), (1, (222, 220, 215))], 1400, 0.1, 0.25, 6, 0.06, extra)

def rhea():
    def extra(n, col, hgt):
        wisp = lines(D, 40, 0.004, 142, (0.2, 0.6)) * ss(0.0, 0.6, -(D @ np.array([0, 1, 0], F)))
        return col + wisp[..., None] * 60, hgt
    rocky_body('rhea', 141, None, [(0, (165, 162, 158)), (1, (215, 212, 206))], 2200, 0.12, 0.27, 7, 0.08, extra)

def iapetus():
    def extra(n, col, hgt):
        lead = D @ np.array([0, 1, 0], F) + fbm(n, D, 3, 5) * 0.35 + 0.15 * np.abs(D[..., 2])
        dark = ss(0.05, 0.35, lead) * ss(1.2, 0.9, np.abs(LAT))
        col = col * (1 - dark[..., None]) + np.array([48, 34, 25], F) * dark[..., None]
        ridge = np.exp(-(LAT / 0.025) ** 2) * ss(0.2, 0.6, dark + 0.3)
        return col, hgt + ridge * 0.03
    rocky_body('iapetus', 151, None, [(0, (205, 200, 190)), (1, (240, 236, 228))], 1500, 0.14, 0.25, 6, 0.04, extra)

def miranda():
    def extra(n, col, hgt):
        cor = np.zeros_like(LAT)
        for c in [(-20, 20), (-30, -90), (-40, 160)]:
            d = np.arccos(np.clip(D @ unit(*c), -1, 1))
            band = (0.5 + 0.5 * np.sin(d * 70 + fbm(n, D, 4, 3) * 8)) * ss(0.55, 0.45, d)
            cor = np.maximum(cor, band)
        col = col * (1 - cor[..., None] * 0.3) + cor[..., None] * 25
        return col, hgt + cor * 0.01
    rocky_body('miranda', 161, None, [(0, (150, 150, 150)), (1, (205, 205, 205))], 700, 0.08, 0.22, 6, 0.05, extra)

def ariel():
    def extra(n, col, hgt):
        ch = lines(D, 20, 0.012, 172, (0.8, 2.0)); return col * (1 - ch[..., None] * 0.15), hgt - ch * 0.02
    rocky_body('ariel', 171, None, [(0, (165, 165, 168)), (1, (215, 215, 220))], 800, 0.08, 0.22, 6, 0.1, extra)

def umbriel():
    def extra(n, col, hgt):
        d = np.arccos(np.clip(D @ unit(8, -86), -1, 1)); ring = np.exp(-((d - 0.12) / 0.03) ** 2)
        return col + ring[..., None] * 90, hgt
    rocky_body('umbriel', 181, None, [(0, (75, 75, 78)), (1, (115, 115, 118))], 1800, 0.12, 0.25, 6, 0.05, extra)

def titania():
    def extra(n, col, hgt):
        ch = lines(D, 12, 0.01, 192, (0.8, 2.0)); return col * (1 - ch[..., None] * 0.2), hgt - ch * 0.02
    rocky_body('titania', 191, None, [(0, (140, 132, 125)), (1, (190, 182, 175))], 1600, 0.1, 0.25, 6, 0.08, extra)

def oberon():
    def extra(n, col, hgt):
        return col, hgt
    rocky_body('oberon', 201, None, [(0, (115, 100, 92)), (1, (170, 155, 145))], 1900, 0.1, 0.28, 6, 0.12, extra)

def eris():
    n = Noise(211)
    base = palette(0.5 + fbm(n, D, 2, 5) * 0.8, [(0, (220, 218, 214)), (1, (248, 247, 245))])
    META['eris'] = save('eris', base, fbm(n, D, 3, 4) * 0.004, 1.5, LAT)

def makemake():
    n = Noise(221)
    base = palette(0.5 + fbm(n, D, 2, 6) * 1.2, [(0, (165, 110, 80)), (0.5, (205, 160, 125)), (1, (230, 205, 180))])
    META['makemake'] = save('makemake', base, fbm(n, D, 3, 5) * 0.01, 2, LAT)

def sedna():
    n = Noise(231)
    base = palette(0.5 + fbm(n, D, 2, 6) * 1.2, [(0, (140, 55, 35)), (1, (195, 95, 60))])
    META['sedna'] = save('sedna', base, fbm(n, D, 3, 5) * 0.01, 2, LAT)

def quaoar():
    n = Noise(241)
    base = palette(0.5 + fbm(n, D, 2, 6) * 1.2, [(0, (130, 80, 60)), (1, (185, 130, 100))])
    META['quaoar'] = save('quaoar', base, fbm(n, D, 3, 5) * 0.01, 2, LAT)

# ---------- irregular bodies: shape (radius / mean radius) + surface
def irregular(name, seed, axes, palette_stops, cr=900, crmax=0.2, depth=0.3, lobes=None, top=None, boulders=0, extra=None, nstr=7, rough=0.05):
    n = Noise(seed)
    ax = np.array(axes, F)
    if lobes:
        R = np.max(np.stack([ellipsoid_r(D, a, c) for a, c in lobes]), 0)
    elif top:
        k = top  # spinning top: equatorial ridge
        pw = 1.4; R = 1 / ((np.abs(np.sin(LAT)) / k) ** pw + np.abs(np.cos(LAT)) ** pw) ** (1 / pw)
    else:
        R = ellipsoid_r(D, ax)
    R = R / R.mean()
    Hc, Bc = craters(D, LAT, LON, cr, 0.01, crmax, seed + 1, depth, fresh_frac=0.1)
    hgt = Hc + fbm(n, D, 1.6, 6) * rough + ridged(n, D, 5, 5) * rough * 0.4
    if boulders:
        r_ = np.random.RandomState(seed + 5); Bd = np.zeros_like(LAT)
        for k in range(boulders):
            c = r_.normal(size=3); c /= np.linalg.norm(c); rad = r_.uniform(0.008, 0.035) * (1 if r_.rand() > 0.03 else 2.5)
            d = np.arccos(np.clip(D @ c.astype(F), -1, 1)); Bd = np.maximum(Bd, np.exp(-(d / rad) ** 4) * rad * 0.9)
        hgt = hgt + Bd; Bc = Bc + (Bd > 0.004) * 0.2
    col = palette(0.5 + fbm(n, D, 3, 5, off=4) * 1.2, palette_stops)
    col = col * (0.85 + 0.15 * np.clip(hgt * 6 + 0.5, 0, 1))[..., None] + Bc[..., None] * 25
    if extra: col, hgt, R = extra(n, col, hgt, R)
    shape = R * (1 + hgt * 0.6)
    META[name] = save(name, col, hgt, nstr, LAT, shape)
    META[name]['axes'] = [float(a) for a in axes]

def phobos_extra(n, col, hgt, R):
    d = np.arccos(np.clip(D @ unit(0, 0), -1, 1)); x = d / 0.42
    st = np.where(x < 1, 0.18 * (x * x - 1), 0) + 0.05 * np.exp(-((x - 1) / 0.15) ** 2)
    gr = np.zeros_like(LAT)
    r_ = np.random.RandomState(5)
    for k in range(-12, 13):
        s = D @ np.array([0.15, 0.2, 0.97], F) - k * 0.07 - r_.uniform(-0.02, 0.02) + fbm(n, D, 3, 3) * 0.02
        gr = np.maximum(gr, np.exp(-(s / 0.005) ** 2) * ss(-0.1, 0.25, fbm(n, D, 6, 3, off=k * 3.1)))
    gr = gr * ss(0.2, 0.6, d) * 0.6
    col = col * (1 - gr[..., None] * 0.25)
    return col, hgt + st - gr * 0.012, R

def vesta_extra(n, col, hgt, R):
    d = np.arccos(np.clip(D @ unit(-90, 0), -1, 1)); x = d / 0.95
    rs = np.where(x < 1, 0.12 * (x * x - 1), 0) + 0.03 * np.exp(-((x - 1) / 0.12) ** 2) + 0.14 * np.exp(-(x / 0.18) ** 2)
    tr = np.zeros_like(LAT)
    for k in range(9): tr = np.maximum(tr, np.exp(-((LAT + 0.12 + k * 0.035 + fbm(n, D, 2, 3) * 0.02) / 0.006) ** 2))
    tr = tr * ss(0.5, 0.2, np.abs(LAT + 0.25))
    spots = ss(0.18, 0.3, fbm(n, D, 4, 5, off=9)); col = col * (1 - spots[..., None] * 0.35) + spots[..., None] * 15
    bright = ss(0.2, 0.32, fbm(n, D, 5, 4, off=19)); col = col + bright[..., None] * 45
    return col, hgt + rs - tr * 0.015, R

def iapetus_like(): pass

def bennu_extra(n, col, hgt, R):
    return col * 0.95, hgt, R

def rock_extra(n, col, hgt, R):
    # a metre-scale boulder: angular facets, cracks, chondrule speckles
    fac = ridged(n, D, 1.3, 3)
    R2 = R * (0.86 + 0.28 * np.round(fac * 6) / 6 * 0.6 + 0.12 * fac)
    cr = lines(D, 18, 0.01, 777, (0.3, 1.2))
    speck = (np.random.RandomState(778).rand(*LAT.shape) > 0.985).astype(F)
    col = col * (1 - cr[..., None] * 0.45) + speck[..., None] * 45
    return col, hgt - cr * 0.02, R2

def main():
    jobs = {
        'io': io, 'europa': europa, 'ganymede': ganymede, 'callisto': callisto, 'titan': titan, 'triton': triton, 'pluto': pluto, 'charon': charon,
        'ceres': ceres, 'mimas': mimas, 'enceladus': enceladus, 'tethys': tethys, 'dione': dione, 'rhea': rhea, 'iapetus': iapetus,
        'miranda': miranda, 'ariel': ariel, 'umbriel': umbriel, 'titania': titania, 'oberon': oberon, 'eris': eris, 'makemake': makemake, 'sedna': sedna, 'quaoar': quaoar,
        'phobos': lambda: irregular('phobos', 301, (13.0, 11.4, 9.1), [(0, (55, 50, 46)), (1, (95, 88, 80))], 900, 0.15, 0.3, extra=phobos_extra),
        'deimos': lambda: irregular('deimos', 311, (7.5, 6.1, 5.2), [(0, (75, 70, 64)), (1, (115, 108, 100))], 400, 0.12, 0.12, rough=0.03),
        'vesta': lambda: irregular('vesta', 321, (284.6, 277.2, 226.3), [(0, (120, 115, 105)), (1, (175, 168, 155))], 1500, 0.12, 0.25, extra=vesta_extra),
        'pallas': lambda: irregular('pallas', 331, (284, 266, 224), [(0, (110, 108, 104)), (1, (160, 157, 150))], 1700, 0.15, 0.3),
        'psyche': lambda: irregular('psyche', 341, (139, 119, 85.5), [(0, (130, 128, 125)), (1, (180, 178, 172))], 1000, 0.15, 0.25),
        'eros': lambda: irregular('eros', 351, (17.2, 5.6, 5.6), [(0, (120, 105, 85)), (1, (170, 150, 125))], 800, 0.12, 0.25,
                                  lobes=[((10.5, 5.8, 5.4), (-6.5, 0.6, 0)), ((10.5, 5.2, 5.0), (6.5, -0.6, 0)), ((7, 4.6, 4.6), (0, 1.2, 0))]),
        'itokawa': lambda: irregular('itokawa', 361, (0.268, 0.147, 0.105), [(0, (105, 98, 88)), (1, (160, 150, 135))], 150, 0.1, 0.15,
                                     lobes=[((0.17, 0.13, 0.10), (-0.09, 0, 0)), ((0.11, 0.095, 0.085), (0.15, 0, 0.01))], boulders=900),
        'bennu': lambda: irregular('bennu', 371, (0.252, 0.246, 0.228), [(0, (40, 38, 36)), (1, (78, 74, 70))], 200, 0.1, 0.15, top=0.9, boulders=1400, extra=bennu_extra),
        'ryugu': lambda: irregular('ryugu', 381, (0.5, 0.44, 0.44), [(0, (42, 40, 38)), (1, (80, 76, 72))], 200, 0.1, 0.15, top=0.88, boulders=1200),
        'didymos': lambda: irregular('didymos', 391, (0.4, 0.39, 0.38), [(0, (85, 82, 80)), (1, (130, 126, 122))], 200, 0.1, 0.15, top=0.82, boulders=800),
        'dimorphos': lambda: irregular('dimorphos', 401, (0.0885, 0.0435, 0.0335), [(0, (95, 92, 88)), (1, (140, 136, 130))], 50, 0.1, 0.1, boulders=900),
        'apophis': lambda: irregular('apophis', 411, (0.225, 0.16, 0.135), [(0, (120, 112, 100)), (1, (170, 160, 145))], 200, 0.1, 0.2,
                                     lobes=[((0.14, 0.12, 0.11), (-0.08, 0, 0)), ((0.12, 0.11, 0.10), (0.1, 0, 0))], boulders=300),
        'arrokoth': lambda: irregular('arrokoth', 421, (18, 10, 5), [(0, (150, 80, 55)), (1, (200, 120, 85))], 120, 0.1, 0.15,
                                      lobes=[((10.1, 9.9, 3.6), (-7.5, 0, 0)), ((7.0, 6.7, 4.6), (9.0, 0, 0))]),
        'proteus': lambda: irregular('proteus', 431, (218, 208, 201), [(0, (70, 68, 66)), (1, (110, 107, 104))], 700, 0.2, 0.3),
        'nereid': lambda: irregular('nereid', 441, (180, 165, 160), [(0, (120, 118, 115)), (1, (165, 162, 158))], 300, 0.15, 0.25),
        'amalthea': lambda: irregular('amalthea', 451, (125, 73, 64), [(0, (130, 70, 45)), (1, (185, 110, 75))], 400, 0.18, 0.3),
        'hyperion': lambda: irregular('hyperion', 461, (180, 133, 103), [(0, (135, 115, 90)), (1, (190, 170, 140))], 2500, 0.12, 0.6, nstr=9),
        'haumea': lambda: irregular('haumea', 471, (1050, 840, 537), [(0, (215, 215, 220)), (1, (245, 245, 248))], 150, 0.08, 0.1, rough=0.01),
        'rock': lambda: irregular('rock', 481, (1.12, 1.0, 0.86), [(0, (72, 68, 63)), (0.5, (98, 92, 85)), (1, (125, 117, 107))], 120, 0.12, 0.2, extra=rock_extra, rough=0.07, nstr=10, boulders=0),
    }
    only = sys.argv[2:] or list(jobs)
    for k in only: jobs[k]()
    old = {}
    if os.path.exists(f'{OUT}/meta.json'): old = json.load(open(f'{OUT}/meta.json'))
    old.update(META); json.dump(old, open(f'{OUT}/meta.json', 'w'))

main()
