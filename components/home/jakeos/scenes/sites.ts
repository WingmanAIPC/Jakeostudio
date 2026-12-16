import type { Clip } from "../../../../lib/media";

/* Scroll recordings of Jake's live client sites (public/jakeos/sites), made for JakeOS. */

const site = (name: string, width: number, height: number): Clip => ({
  src: `/jakeos/sites/${name}.mp4`,
  poster: `/jakeos/sites/${name}-poster.jpg`,
  width,
  height,
});

export const SITES = {
  chicken: site("chicken", 1280, 674),
  jgmma: site("jgmma", 1280, 674),
  safi: site("safi", 1280, 674),
  jsi: site("jsi", 1280, 674),
  biro: site("biro", 1280, 800),
  operator: site("operator", 1280, 800),
};

export const FILMS = {
  wingman: { src: "/jakeos/film/wingman.mp4", poster: "/jakeos/film/wingman.jpg", width: 960, height: 540 } as Clip,
  operator: { src: "/jakeos/film/operator.mp4", poster: "/jakeos/film/operator.jpg", width: 960, height: 540 } as Clip,
};
