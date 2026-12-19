import { slotClip, type SlotId, type Slots } from "../../../../lib/jakeosSlots";
import type { Clip } from "../../../../lib/media";

/* Recordings of Jake's client sites (public/jakeos/sites), made for JakeOS. */

const site = (name: string, width: number, height: number, poster = `/jakeos/sites/${name}-poster.jpg`): Clip => ({
  src: `/jakeos/sites/${name}.mp4`,
  poster,
  width,
  height,
});

export const SITES = {
  chicken: site("chicken", 1280, 674),
  jgmma: site("jgmma", 1280, 674),
  // Safi and Operator Labs: cut from Jake's showcase reels, where the heroes animate.
  safi: site("safi", 1280, 720),
  jsi: site("jsi", 1280, 674),
  biro: site("biro", 1280, 800),
  operator: site("operator", 1280, 720),
};

export const FILMS = {
  wingman: { src: "/jakeos/film/wingman.mp4", poster: "/jakeos/film/wingman.jpg", width: 960, height: 540 } as Clip,
  /** The full Wingman launch commercial (45 s); After Effects plays its first 20 s. */
  wingmanAd: {
    src: "/showcase/wingman-720.mp4",
    poster: "/showcase/wingman-poster.jpg",
    width: 1280,
    height: 720,
  } as Clip,
  operator: { src: "/jakeos/film/operator.mp4", poster: "/jakeos/film/operator.jpg", width: 960, height: 540 } as Clip,
};

/**
 * Client work as Jake shows it: the public site, and where one exists, the
 * dashboard the business runs on, side by side. A site or dashboard recording
 * dropped into a slot (lib/jakeosSlots.ts) appears on the next build.
 */
export type Client = {
  key: string;
  label: string;
  url: string;
  site: Clip | null;
  dash: Clip | null;
  dashUrl: string;
};

type ClientDef = {
  key: string;
  label: string;
  url: string;
  /** The recording made for JakeOS */
  site?: Clip;
  /** A newer recording in this slot takes its place */
  siteSlot?: SlotId;
  dashSlot?: SlotId;
  dashUrl: string;
};

const CLIENTS: ClientDef[] = [
  {
    key: "chicken",
    label: "CM Chicken",
    url: "cm-chicken-eta.vercel.app",
    site: SITES.chicken,
    siteSlot: "chicken-site",
    dashUrl: "",
  },
  {
    key: "jgmma",
    label: "JGMMA",
    url: "jgmma-web.vercel.app",
    site: SITES.jgmma,
    siteSlot: "jgmma-site",
    dashSlot: "jgmma-dashboard",
    dashUrl: "jgmma-web.vercel.app/admin",
  },
  {
    key: "safi",
    label: "Safi",
    url: "safi-remodel.vercel.app",
    site: SITES.safi,
    dashSlot: "safi-dashboard",
    dashUrl: "safi-remodel.vercel.app/admin",
  },
  {
    key: "jsi",
    label: "JSI Cabinetry",
    url: "jsi-cabinetry.vercel.app",
    site: SITES.jsi,
    siteSlot: "jsi-site",
    dashSlot: "jsi-dashboard",
    dashUrl: "jsi-cabinetry.vercel.app/dashboard",
  },
  {
    key: "cmc",
    label: "Cincinnati Museum Center",
    url: "cmc-rotunda.vercel.app",
    siteSlot: "cmc-site",
    dashSlot: "cmc-dashboard",
    dashUrl: "cmc-rotunda.vercel.app/dashboard",
  },
];

/** The clients that have a site recording, each with its dashboard if one was dropped in. */
export function clients(slots: Slots): Client[] {
  return CLIENTS.map((c) => ({
    key: c.key,
    label: c.label,
    url: c.url,
    site: (c.siteSlot ? slotClip(c.siteSlot, slots) : null) ?? c.site ?? null,
    dash: c.dashSlot ? slotClip(c.dashSlot, slots) : null,
    dashUrl: c.dashUrl,
  })).filter((c) => c.site);
}
