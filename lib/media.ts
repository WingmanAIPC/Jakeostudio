/**
 * Preview media for the home page: short muted loops cut from the full project
 * reels in public/showcase by `node scripts/optimize-images.mjs clips`.
 * Each poster is its loop's first frame, so poster → playback never jumps.
 *
 * Highlight reels from Jake's project agents take over automatically: drop
 * public/reels/<id>.mp4 + <id>.webp (spec: docs/highlight-reels.md) and the
 * next build uses them in the case-study cards and in JakeOS.
 */
export type Clip = {
  src: string;
  poster: string;
  width: number;
  height: number;
};

export const CLIPS: Record<string, Clip> = {
  wingman: {
    src: "/optimized/wingman-walkthrough.mp4",
    poster: "/optimized/wingman-walkthrough-poster.webp",
    width: 324,
    height: 640,
  },
  "biro-labels": { src: "/optimized/clips/biro.mp4", poster: "/optimized/clips/biro.webp", width: 960, height: 540 },
  jgmma: { src: "/optimized/clips/jgmma.mp4", poster: "/optimized/clips/jgmma.webp", width: 960, height: 540 },
  "cm-chicken": {
    src: "/optimized/clips/cm-chicken.mp4",
    poster: "/optimized/clips/cm-chicken.webp",
    width: 960,
    height: 540,
  },
  "513-inspections": {
    src: "/optimized/clips/513-inspections.mp4",
    poster: "/optimized/clips/513-inspections.webp",
    width: 960,
    height: 540,
  },
  "operator-labs": {
    src: "/optimized/clips/operator-labs.mp4",
    poster: "/optimized/clips/operator-labs.webp",
    width: 960,
    height: 540,
  },
  safi: { src: "/optimized/clips/safi.mp4", poster: "/optimized/clips/safi.webp", width: 960, height: 540 },
  "jsi-cabinetry": {
    src: "/optimized/clips/jsi-cabinetry.mp4",
    poster: "/optimized/clips/jsi-cabinetry.webp",
    width: 960,
    height: 540,
  },
  cloverleaf: {
    src: "/optimized/cloverleaf-outro-720.mp4",
    poster: "/optimized/cloverleaf-outro-poster.webp",
    width: 1280,
    height: 720,
  },
};

/** Projects whose highlight reel Jake's agents are recording (docs/highlight-reels.md). */
export const REEL_SLOTS = ["wingman", "biro-labels", "jgmma"] as const;
export type ReelSlot = (typeof REEL_SLOTS)[number];

/** Recording size per reel: the iOS app in portrait, the web products at 16:10. */
const REEL_SIZE: Record<ReelSlot, { width: number; height: number }> = {
  wingman: { width: 886, height: 1920 },
  "biro-labels": { width: 1440, height: 900 },
  jgmma: { width: 1440, height: 900 },
};

/** Public paths a highlight reel is expected at. */
export const reelFiles = (id: ReelSlot) => ({ src: `/reels/${id}.mp4`, poster: `/reels/${id}.webp` });

/** Clip for `id`, swapped for the highlight reel when the build found one. */
export function clipFor(id: string, reels: Partial<Record<ReelSlot, boolean>> = {}): Clip {
  if ((REEL_SLOTS as readonly string[]).includes(id) && reels[id as ReelSlot]) {
    return { ...reelFiles(id as ReelSlot), ...REEL_SIZE[id as ReelSlot] };
  }
  return CLIPS[id];
}
