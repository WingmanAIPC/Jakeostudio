/**
 * Drop-in recordings for JakeOS. Put `public/jakeos/slots/<id>.mp4` and its
 * poster `<id>.jpg` (the first frame) in place and the next build shows it;
 * no code change. The build reads each video's real size, so every phone and
 * browser frame is drawn at the recording's own shape.
 *
 * - wingman-sim-a / wingman-sim-b: the Wingman app running in the iOS
 *   Simulator (Xcode desktop). With both, two phones play side by side.
 * - <project>-site / <project>-dashboard: a client's public site and its
 *   admin dashboard, shown as a pair (the front end and the business side).
 *   chicken-site, jsi-site, jgmma-site and biro-site replace the older recordings of those sites; operator-dashboard is
 *   the Operator Labs admin hub, shown beside operatorlabs.dev.
 */
export const SLOT_IDS = [
  "wingman-sim-a",
  "wingman-sim-b",
  "chicken-site",
  "jsi-site",
  "jgmma-site",
  "biro-site",
  "biro-dashboard",
  "cmc-site",
  "cmc-dashboard",
  "jgmma-dashboard",
  "jsi-dashboard",
  "safi-dashboard",
  "operator-dashboard",
] as const;

export type SlotId = (typeof SLOT_IDS)[number];

/** Pixel size of each slot recording the build found. */
export type Slots = Partial<Record<SlotId, { width: number; height: number }>>;

export const slotFiles = (id: SlotId) => ({ src: `/jakeos/slots/${id}.mp4`, poster: `/jakeos/slots/${id}.jpg` });

export function slotClip(id: SlotId, slots: Slots) {
  const size = slots[id];
  return size ? { ...slotFiles(id), ...size } : null;
}
