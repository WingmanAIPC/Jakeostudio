"""
Renders the JakeOS wallpaper: the earth from orbit at sunrise, made from scratch
(procedural oceans, land and clouds on a sphere, an atmosphere and a sun burst),
so the site owns every pixel. No photos or third-party imagery.

  python3 scripts/render-earth.py public/jakeos/wall

Writes, for widths 3840 (4K) and 1920 (16:10):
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

W, H = 3840, 2400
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


GRAD = rng.normal(size=(1 << 20, 3)).astype(np.float32)
GRAD /= np.linalg.norm(GRAD, axis=1, keepdims=True)


def _h(ix, iy, iz):
    return ((ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)) & MASK


def vnoise(p):
    """3D gradient (Perlin-style) noise, roughly 0..1: crisper, less blobby than value noise."""
    i = np.floor(p).astype(np.int64)
    f = p - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    out = None
    acc = []
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                g = GRAD[_h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz)]
                d = (f[..., 0] - dx) * g[..., 0] + (f[..., 1] - dy) * g[..., 1] + (f[..., 2] - dz) * g[..., 2]
                acc.append(d)
    ux, uy, uz = u[..., 0], u[..., 1], u[..., 2]
    x00 = acc[0] + (acc[4] - acc[0]) * ux
    x01 = acc[1] + (acc[5] - acc[1]) * ux
    x10 = acc[2] + (acc[6] - acc[2]) * ux
    x11 = acc[3] + (acc[7] - acc[3]) * ux
    y0 = x00 + (x10 - x00) * uy
    y1 = x01 + (x11 - x01) * uy
    out = y0 + (y1 - y0) * uz
    return out * 0.9 + 0.5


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
    land_m = sstep(0.64, 0.665, land) * 0.8
    warp = np.stack([fbm(p * 5 + 11, 4), fbm(p * 5 + 23, 4), fbm(p * 5 + 37, 4)], -1)
    cl = fbm(p * 11 + warp * 2.2, 10)
    streak = fbm(p * np.array([26.0, 7.0, 26.0], np.float32) + warp * 3, 6)
    detail = fbm(p * 160 + warp * 4, 4)
    clouds = np.clip(sstep(0.47, 0.6, cl + (detail - 0.5) * 0.08) * 0.97 + sstep(0.53, 0.72, streak) * 0.45, 0, 1)

    ocean = np.array([0.02, 0.11, 0.30], np.float32)
    ocean2 = np.array([0.04, 0.20, 0.45], np.float32)
    o_mix = fbm(p * 5 + 91, 3)[..., None]
    col = ocean + (ocean2 - ocean) * o_mix
    landc = np.array([0.12, 0.17, 0.16], np.float32) + 0.06 * fbm(p * 12, 3)[..., None]
    col = col + (landc - col) * land_m[..., None]
    # cloud relief: compare with the cloud field nudged toward the light, so
    # tops facing the sun are bright and their far sides fall into shadow
    cl2 = fbm(p * 11 + warp * 2.2 + np.array([0.0, -0.012, 0.0], np.float32), 10)
    relief = np.clip((cl - cl2) * 9.0, -1, 1)
    cloudc = np.array([0.84, 0.89, 0.98], np.float32)
    cshade = (0.82 + 0.28 * relief)[..., None]
    col = col + (cloudc * cshade - col) * clouds[..., None]

    # light from above the horizon, a touch toward the viewer; the sun side glows
    L = np.array([0.05, -0.80, 0.60], np.float32); L /= np.linalg.norm(L)
    diff = np.clip(n @ L, 0, 1)
    sx = (xs[inside] - SX) / W; sy = (ys[inside] - SY) / H
    prox = np.exp(-np.sqrt(sx * sx * 1.4 + sy * sy * 2.2) / 0.22)
    shade = 0.2 + 0.82 * diff ** 0.8 + 0.42 * prox
    haze = (1 - nz) ** 2.2
    atmo = np.array([0.32, 0.58, 1.0], np.float32)
    c_lit = col * shade[..., None]
    c_lit = c_lit + (atmo * (0.7 + 0.5 * prox[..., None]) - c_lit) * (haze[..., None] * 0.8)
    # rim line where the atmosphere meets space
    rim = np.exp(-(1 - dist[inside]) * R / (7 / 1.0)) * (0.35 + 1.4 * prox)
    c_lit = c_lit + np.array([0.6, 0.8, 1.0], np.float32) * rim[..., None]
    # sun glint on open water, just under the sun
    glint = np.exp(-((xs[inside] - SX) / (0.05 * W)) ** 2 - ((ys[inside] - SY) / (0.12 * H)) ** 2) * (1 - clouds) * (1 - land_m)
    c_lit = c_lit + np.array([0.9, 0.95, 1.0], np.float32) * (glint * 0.6)[..., None]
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


for wpx in (3840, 1920):
    lit, night, rays = render(wpx / W)
    save(lit, f"{OUT}/earth-lit-{wpx}.webp", 90)
    save(night, f"{OUT}/earth-night-{wpx}.webp", 78)
    save(rays, f"{OUT}/rays-{wpx}.webp", 84)

print("sun", SUN_X, APEX_Y - 6 / H, "R/W", R / W)
