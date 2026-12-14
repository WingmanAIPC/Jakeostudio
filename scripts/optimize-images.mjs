#!/usr/bin/env node
/**
 * One-off: make small WebP copies of every image the site shows, so pages never
 * ship the multi-megabyte originals. Outputs are committed to public/optimized/.
 * Originals are left in public/ untouched (delete them by hand once you're happy).
 *
 *   npm i --no-save sharp        # sharp is not a project dependency
 *   node scripts/optimize-images.mjs            # everything
 *   node scripts/optimize-images.mjs clips      # one step: posters | rail | brand | video | clips | icons
 *
 * Also writes favicon.ico (16/32/48), icon-192.png and apple-touch-icon.png
 * to public/ from the white jo mark.
 *
 * Optional (needs ffmpeg on PATH; skipped otherwise):
 *   - card still for Wingman, pulled from the commercial at 32 s
 *   - poster frame + MP4 copy of the Wingman walkthrough screen recording
 *   - short muted preview loops (960×540) cut from the project reels, plus a
 *     poster = each loop's first frame, for the home page cards, wall and JakeOS
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");
const OUT = join(PUB, "optimized");
const TMP = join(OUT, ".tmp");

const ONLY = process.argv[2] ?? "all";
const want = (step) => ONLY === "all" || ONLY === step;

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("sharp is missing. Run: npm i --no-save sharp");
  process.exit(1);
}

mkdirSync(join(OUT, "archive"), { recursive: true });
mkdirSync(TMP, { recursive: true });

const kb = (p) => `${Math.round(statSync(p).size / 1024)} KB`;

async function webp(src, dest, { width, quality = 78, alpha = false } = {}) {
  const out = join(OUT, dest);
  await sharp(join(PUB, src), { limitInputPixels: false })
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, alphaQuality: alpha ? 90 : undefined, effort: 6 })
    .toFile(out);
  console.log(`${dest.padEnd(42)} ${kb(out)}`);
}

/* ── Archive posters: 800 px for the grid, 1400 px for the lightbox ── */
const POSTERS = [
  ["BionicKid.jpg", "bionic-kid"],
  ["12.17.23.jpg", "dark-side"],
  ["CrystalStrawberry.jpg", "crystal-strawberry"],
  ["LandoNorris.jpg", "lando-norris"],
  ["SSLCards.jpg", "ssl-cards"],
  ["PlayboiCarti.jpg", "playboi-carti"],
  ["OutofSync.jpg", "out-of-sync"],
  ["BeatsStudioBuds.png", "beats-studio-buds"],
  ["VelocityBlueLong.png", "velocity"],
  ["SocialHour.jpg", "social-hour"],
  ["KoreanBBQ.jpg", "korean-bbq"],
  ["WHMDayton.jpg", "whm-dayton"],
  ["WomenLead.jpg", "women-lead"],
  ["ProfessionalDevelopment.jpg", "professional-development"],
  ["Poster 1 (Design Process).png", "design-process"],
  ["Senior Exhibition Radial Poster.jpg", "senior-exhibition"],
];

if (want("posters")) {
  for (const [file, slug] of POSTERS) {
    await webp(file, `archive/${slug}-800.webp`, { width: 800, quality: 76 });
    await webp(file, `archive/${slug}-1400.webp`, { width: 1400, quality: 72 });
  }
}

// Poster rail on the home page: tiles are about 230 px tall, so 480 px wide covers 2x screens.
if (want("rail")) {
  for (const [, slug] of POSTERS) {
    await webp(`optimized/archive/${slug}-1400.webp`, `archive/${slug}-480.webp`, { width: 480, quality: 74 });
  }
}

/* ── Brand + case-study assets ── */
// Shown 22-24 px tall (about 95 px wide): 300 px covers 3x screens. Light theme inverts it in CSS.
if (want("brand")) {
  await webp("jakeostudiowhitetsnprt.png", "wordmark-white.webp", { width: 300, alpha: true });
  await webp("jowhite.png", "jo-mark.webp", { width: 200, alpha: true });
  await webp("Wingman WoG.png", "wingman-icon.webp", { width: 320, alpha: true });
  await webp("openai chart.png", "openai-chart.webp", { width: 1266, quality: 85 });
  await webp("showcase/biro-storefront-thumb.jpg", "biro-card.webp", { width: 1280, quality: 80 });
}

/* ── Video-derived stills (ffmpeg) ── */
function hasFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const frame = (input, at, png) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(at), "-i", input, "-frames:v", "1", png]);

if (want("video") && hasFfmpeg()) {
  // Wingman card: onboarding screens from the commercial.
  const cardPng = join(TMP, "wingman-card.png");
  frame(join(PUB, "showcase/wingman-1080.mp4"), 32, cardPng);
  await sharp(cardPng).resize({ width: 1600 }).webp({ quality: 80, effort: 6 }).toFile(join(OUT, "wingman-card.webp"));
  console.log(`${"wingman-card.webp".padEnd(42)} ${kb(join(OUT, "wingman-card.webp"))}`);

  // Walkthrough: real app screens pulled from the screen recording (324×640 source),
  // used as interim "key screens" until proper App Store screenshots arrive.
  const mov = join(PUB, "ScreenRecording_04-10-2026 21-43-06_1.mov");
  const SCREENS = [
    [6.0, "wingman-screen-home.webp"],
    [16.0, "wingman-screen-checkin.webp"],
    [23.0, "wingman-screen-checkin-done.webp"],
    [25.2, "wingman-screen-insight.webp"],
  ];
  for (const [at, name] of SCREENS) {
    const png = join(TMP, `${name}.png`);
    frame(mov, at, png);
    await sharp(png).webp({ quality: 88, effort: 6 }).toFile(join(OUT, name));
    console.log(`${name.padEnd(42)} ${kb(join(OUT, name))}`);
  }

  // Poster frame for the walkthrough video = the home screen.
  const posterPng = join(TMP, "walkthrough.png");
  frame(mov, 6.0, posterPng);
  await sharp(posterPng).webp({ quality: 85 }).toFile(join(OUT, "wingman-walkthrough-poster.webp"));
  console.log(`${"wingman-walkthrough-poster.webp".padEnd(42)} ${kb(join(OUT, "wingman-walkthrough-poster.webp"))}`);

  // MP4 copy of the MOV (same H.264 stream, no re-encode, no audio) so it plays everywhere.
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-i", mov, "-c:v", "copy", "-an", "-movflags", "+faststart",
    join(OUT, "wingman-walkthrough.mp4"),
  ]);
  console.log(`${"wingman-walkthrough.mp4".padEnd(42)} ${kb(join(OUT, "wingman-walkthrough.mp4"))}`);

  // Cloverleaf outro: 1080p at ~5 Mbps autoplayed in full. A 720p copy with the
  // index up front (faststart) plus a poster lets it load only when played.
  const outro = join(PUB, "Cloverleaf Outro Final.mp4");
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-i", outro,
    "-vf", "scale=1280:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "24",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
    join(OUT, "cloverleaf-outro-720.mp4"),
  ]);
  console.log(`${"cloverleaf-outro-720.mp4".padEnd(42)} ${kb(join(OUT, "cloverleaf-outro-720.mp4"))}`);
  const outroPng = join(TMP, "outro.png");
  frame(outro, 4.5, outroPng);
  await sharp(outroPng).resize({ width: 1280 }).webp({ quality: 80 }).toFile(join(OUT, "cloverleaf-outro-poster.webp"));
  console.log(`${"cloverleaf-outro-poster.webp".padEnd(42)} ${kb(join(OUT, "cloverleaf-outro-poster.webp"))}`);
} else if (want("video")) {
  console.warn("ffmpeg not found: skipped the Wingman card still and walkthrough MP4.");
}

/* ── Preview loops for the home page (case-study cards, project wall, JakeOS) ──
   Cut from the full reels in public/showcase: 960×540, muted, index up front.
   The poster is the loop's own first frame, so poster → playback never jumps.
   [id, source reel, start s, length s] */
const CLIPS = [
  ["biro", "showcase/biro-storefront-720.mp4", 3, 14],
  ["jgmma", "showcase/jgmma-1080.mp4", 5, 12],
  ["cm-chicken", "showcase/cm-chicken-1080.mp4", 7, 9],
  ["513-inspections", "showcase/513-inspections-1080.mp4", 4.5, 10],
  ["operator-labs", "showcase/operator-labs-1080.mp4", 3, 9],
  ["safi", "showcase/safi-1080.mp4", 4.4, 9],
  ["jsi-cabinetry", "showcase/jsi-cabinetry-1080.mp4", 1, 10],
];

if (want("clips") && hasFfmpeg()) {
  mkdirSync(join(OUT, "clips"), { recursive: true });
  for (const [id, src, start, secs] of CLIPS) {
    const out = join(OUT, "clips", `${id}.mp4`);
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-ss", String(start), "-i", join(PUB, src), "-t", String(secs),
      "-vf", "scale=960:540:force_original_aspect_ratio=increase,crop=960:540,fps=30",
      "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-profile:v", "high", "-pix_fmt", "yuv420p",
      "-g", "60", "-an", "-movflags", "+faststart", out,
    ]);
    console.log(`${`clips/${id}.mp4`.padEnd(42)} ${kb(out)}`);
    const png = join(TMP, `clip-${id}.png`);
    frame(out, 0, png);
    await sharp(png).webp({ quality: 78, effort: 6 }).toFile(join(OUT, "clips", `${id}.webp`));
    console.log(`${`clips/${id}.webp`.padEnd(42)} ${kb(join(OUT, "clips", `${id}.webp`))}`);
  }
}


// ── Favicons: the white jo mark centred on black ──
async function joSquare(size, pad = 0.18) {
  const inner = Math.round(size * (1 - pad * 2));
  const mark = await sharp(join(PUB, "jowhite.png"))
    .resize({ width: inner, height: inner, fit: "inside" })
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: "#000000" } })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toBuffer();
}

/** Minimal .ico writer: PNG-compressed entries (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, buf }, n) => {
    const o = n * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(buf.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.buf)]);
}

if (want("icons")) {
  const { writeFileSync } = await import("node:fs");
  const sizes = [16, 32, 48];
  const entries = [];
  for (const size of sizes) entries.push({ size, buf: await joSquare(size, size <= 16 ? 0.08 : 0.14) });
  writeFileSync(join(PUB, "favicon.ico"), ico(entries));
  writeFileSync(join(PUB, "icon-192.png"), await joSquare(192));
  writeFileSync(join(PUB, "apple-touch-icon.png"), await joSquare(180));
  for (const f of ["favicon.ico", "icon-192.png", "apple-touch-icon.png"]) {
    console.log(`${f.padEnd(42)} ${kb(join(PUB, f))}`);
  }
}

if (existsSync(TMP)) rmSync(TMP, { recursive: true, force: true });
console.log("Done.");
