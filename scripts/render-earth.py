"""
Renders the JakeOS wallpaper: the earth from orbit at sunrise, made from scratch
(procedural oceans, land and clouds on a sphere, an atmosphere and a sun burst),
so the site owns every pixel. No photos or third-party imagery.

  python3 scripts/render-earth.py public/jakeos/wall

Writes, for widths 3200 and 1600 (16:10):
  earth-lit-<w>.webp    the lit planet + atmosphere, transparent space around it
  earth-night-<w>.webp  the same planet before the sun is up
  rays-<w>.webp         the sun burst above the horizon, transparent
Layout numbers are mirrored in jakeos.module.css (--sun-x, --sun-y).
"""
import sys, os
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(OUT, exist_ok=True)

W, H = 3200, 2000
SUN_X, APEX_Y = 0.60, 0.50          # sun over the limb, as fractions of W and H
EDGE_DROP = 0.33                     # how far the limb falls by the image edge (fraction of H)

# Circle through the apex, dropping EDGE_DROP*H at the farther edge
dx = max(SUN_X, 1 - SUN_X) * W
dy = EDGE_DROP * H
R = (dx * dx + dy * dy) / (2 * dy)
CX, CY = SUN_X * W, APEX_Y * H + R
SX, SY = SUN_X * W, APEX_Y * H - 6

rng = np.random.default_rng(7)
TABLE = rng.random(1 << 20).astype(np.float32)
MASK = (1 << 20) - 1


def _hash(ix, iy, iz):
    h = (ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)
    return TABLE[h & MASK]


def vnoise(p):
    i = np.floor(p).astype(np.int64)
    f = p - i
    u = f * f * (3 - 2 * f)
    x, y, z = i[..., 0], i[..., 1], i[..., 2]
    ux, uy, uz = u[..., 0], u[..., 1], u[..., 2]
    c000 = _hash(x, y, z); c100 = _hash(x + 1, y, z)
    c010 = _hash(x, y + 1, z); c110 = _hash(x + 1, y + 1, z)
    c001 = _hash(x, y, z + 1); c101 = _hash(x + 1, y, z + 1)
    c011 = _hash(x, y + 1, z + 1); c111 = _hash(x + 1, y + 1, z + 1)
    a = c000 + (c100 - c000) * ux; b = c010 + (c110 - c010) * ux
    c = c001 + (c101 - c001) * ux; d = c011 + (c111 - c011) * ux
    e = a + (b - a) * uy; g = c + (d - c) * uy
    return e + (g - e) * uz


def fbm(p, octaves, lac=2.03, gain=0.5):
    s = np.zeros(p.shape[:-1], np.float32); amp = 0.5; norm = 0
    for _ in range(octaves):
        s += amp * vnoise(p); norm += amp; p = p * lac + 17.31; amp *= gain
    return s / norm


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def render(scale):
    w, h = int(W * scale), int(H * scale)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    xs = (xs + 0.5) / scale; ys = (ys + 0.5) / scale
    ddx = (xs - CX) / R; ddy = (ys - CY) / R
    dist = np.sqrt(ddx * ddx + ddy * ddy)
    inside = dist < 1.0

    lit = np.zeros((h, w, 4), np.float32)
    night = np.zeros((h, w, 4), np.float32)

    # ── Surface ──
    nx = ddx[inside]; ny = ddy[inside]
    nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1))
    n = np.stack([nx, ny, nz], -1)
    # tilt the globe so the visible face is mostly ocean under weather
    a, b = 0.55, 2.1
    rx = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]], np.float32)
    ry = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]], np.float32)
    p = n @ (ry @ rx).T

    land = fbm(p * 3.4 + 3.0, 7)
    land_m = sstep(0.60, 0.63, land) * 0.85
    warp = np.stack([fbm(p * 5 + 11, 4), fbm(p * 5 + 23, 4), fbm(p * 5 + 37, 4)], -1)
    cl = fbm(p * 11 + warp * 2.2, 8)
    streak = fbm(p * np.array([26.0, 7.0, 26.0], np.float32) + warp * 3, 6)
    clouds = np.clip(sstep(0.46, 0.66, cl) * 0.95 + sstep(0.52, 0.78, streak) * 0.45, 0, 1)

    ocean = np.array([0.02, 0.11, 0.30], np.float32)
    ocean2 = np.array([0.04, 0.20, 0.45], np.float32)
    o_mix = fbm(p * 5 + 91, 3)[..., None]
    col = ocean + (ocean2 - ocean) * o_mix
    landc = np.array([0.12, 0.17, 0.16], np.float32) + 0.06 * fbm(p * 12, 3)[..., None]
    col = col + (landc - col) * land_m[..., None]
    cloudc = np.array([0.86, 0.91, 1.0], np.float32)
    col = col + (cloudc - col) * clouds[..., None]

    # light from above the horizon, a touch toward the viewer; the sun side glows
    L = np.array([0.05, -0.80, 0.60], np.float32); L /= np.linalg.norm(L)
    diff = np.clip(n @ L, 0, 1)
    sx = (xs[inside] - SX) / W; sy = (ys[inside] - SY) / H
    prox = np.exp(-np.sqrt(sx * sx * 1.4 + sy * sy * 2.2) / 0.22)
    shade = 0.22 + 0.9 * diff ** 0.8 + 0.9 * prox
    haze = (1 - nz) ** 2.2
    atmo = np.array([0.32, 0.58, 1.0], np.float32)
    c_lit = col * shade[..., None]
    c_lit = c_lit + (atmo * (0.75 + 0.8 * prox[..., None]) - c_lit) * (haze[..., None] * 0.85)
    # rim line where the atmosphere meets space
    rim = np.exp(-(1 - dist[inside]) * R / (7 / 1.0)) * (0.35 + 1.4 * prox)
    c_lit = c_lit + np.array([0.6, 0.8, 1.0], np.float32) * rim[..., None]
    # cool, slightly darker toward the lower corners
    vig = np.clip(1.0 - 0.55 * ((ys[inside] / H - APEX_Y) / (1 - APEX_Y)) ** 1.6, 0.35, 1)
    c_lit *= vig[..., None]

    c_night = col * (0.06 + 0.10 * diff)[..., None] + atmo * (haze * 0.18)[..., None] + np.array([0.5, 0.75, 1.0], np.float32) * (rim * 0.5)[..., None]
    lit[inside, :3] = c_lit; lit[inside, 3] = 1
    night[inside, :3] = c_night; night[inside, 3] = 1

    # ── Atmosphere outside the limb ──
    out = ~inside
    d = (dist[out] - 1) * R
    near = np.exp(-np.abs(xs[out] - SX) / (0.28 * W))
    g = np.exp(-d / 22) * (0.55 + 1.6 * near) + np.exp(-d / 110) * (0.18 + 0.7 * near)
    g = np.clip(g, 0, 1)
    glow = np.array([0.42, 0.68, 1.0], np.float32)
    lit[out, :3] = glow; lit[out, 3] = g
    night[out, :3] = glow; night[out, 3] = g * 0.35

    # ── Sun burst ──
    rays = np.zeros((h, w, 4), np.float32)
    rx_ = xs - SX; ry_ = ys - SY
    r = np.sqrt(rx_ * rx_ + ry_ * ry_)
    th = np.arctan2(ry_, rx_)  # up is -pi/2
    bins = 8192
    ang = np.linspace(-np.pi, np.pi, bins, endpoint=False)
    strength = np.zeros(bins, np.float32); length = np.full(bins, 1.0, np.float32)
    for _ in range(110):
        c = rng.uniform(-np.pi + 0.12, -0.12)
        wdt = rng.uniform(0.004, 0.022)
        s = rng.uniform(0.12, 0.8) * (0.25 + 0.75 * np.sin(-c) ** 2)
        ln = rng.uniform(0.05, 0.20) * W * (0.35 + 0.65 * np.sin(-c))
        dth = np.angle(np.exp(1j * (ang - c)))
        k = s * np.exp(-(dth / wdt) ** 2)
        upd = k > strength
        length[upd] = ln
        strength = np.maximum(strength, k)
    idx = ((th + np.pi) / (2 * np.pi) * bins).astype(np.int64) % bins
    above = (ys < CY - np.sqrt(np.clip(R * R - (xs - CX) ** 2, 0, None)) + 2)
    ray = strength[idx] * np.exp(-r / length[idx]) * sstep(4, 40, r)
    core = 1 / (1 + (r / 34) ** 2) + 0.45 / (1 + (r / 210) ** 2) + 0.12 / (1 + (r / 700) ** 2)
    flare = np.exp(-(ry_ / 6) ** 2) * np.exp(-np.abs(rx_) / (0.10 * W)) * 0.7
    I = np.clip(ray * 0.95 + core + flare, 0, 1) * above
    rays[..., :3] = np.array([0.80, 0.90, 1.0], np.float32)
    rays[..., 3] = I

    return lit, night, rays


def save(arr, path, q):
    a = np.clip(arr, 0, 1)
    img = Image.fromarray((a * 255 + 0.5).astype(np.uint8), "RGBA")
    img.save(path, "WEBP", quality=q, method=6, alpha_quality=80)
    print(path, os.path.getsize(path) // 1024, "KB")


for wpx in (3200, 1600):
    lit, night, rays = render(wpx / W)
    save(lit, f"{OUT}/earth-lit-{wpx}.webp", 82)
    save(night, f"{OUT}/earth-night-{wpx}.webp", 70)
    save(rays, f"{OUT}/rays-{wpx}.webp", 78)

print("sun", SUN_X, APEX_Y - 6 / H, "R/W", R / W)
