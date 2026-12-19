import React from "react";
import { SiFigma } from "react-icons/si";
import {
  TbArtboard,
  TbBrush,
  TbColorPicker,
  TbCrop,
  TbEraser,
  TbEye,
  TbFile,
  TbHandStop,
  TbHash,
  TbLasso,
  TbMarquee2,
  TbPencil,
  TbPointer,
  TbTypography,
  TbWand,
  TbX,
  TbZoomIn,
} from "react-icons/tb";
import { posterSrc } from "../../../../lib/archive";
import { at, prog, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 2, Design: the hands-on side. Jake's cursor opens his posters one
 * after another in Photoshop: each opens in a new tab, as a new document on
 * top of the ones already open, so all five end up stacked and overlapping,
 * each whole at its own proportions. Then Figma shows the Wingman 2.5 file:
 * the hand sketches first, then the finished screens.
 */

const T = { fig: 12400, ui: 16800, end: 21800 };

const POSTERS = [
  { slug: "out-of-sync", name: "Out of Sync", w: 700, h: 1024, layers: ["Title", "Outline type", "Figure", "Split", "Mint"] },
  { slug: "lando-norris", name: "Lando Norris", w: 800, h: 1200, layers: ["Number", "Driver", "Speed lines", "Grain", "Papaya"] },
  { slug: "playboi-carti", name: "Playboi Carti", w: 800, h: 1067, layers: ["Type", "Portrait", "Halftone", "Red wash", "Paper"] },
  { slug: "bionic-kid", name: "Bionic Kid", w: 800, h: 1018, layers: ["Title", "Arm", "Glow", "Texture", "Background"] },
  { slug: "korean-bbq", name: "Decibel Chicken", w: 800, h: 1067, layers: ["Wordmark", "Mascot", "Wings", "Locations", "Orange"] },
];
const PER = T.fig / POSTERS.length;

/* A hand-drawn wireframe of a Wingman screen, stroke by stroke. [path, weight, accent] */
const SKETCH: [string, number, boolean?][] = [
  ["M167 21 C190 19 214 22 234 20 Q251 21 250 37 C249 110 251 190 250 263 Q249 280 233 279 C210 281 188 279 166 280 Q151 279 150 264 C151 190 149 110 151 37 Q151 21 167 21 Z", 5],
  ["M164 44 C180 43 196 45 212 44", 1],
  ["M200 70 C217 69 231 83 230 100 C229 117 215 131 199 130 C182 129 170 116 170 99 C171 83 184 71 202 71", 3, true],
  ["M189 103 C193 92 206 91 209 100 C211 108 197 112 191 104", 1],
  ["M164 146 C188 145 212 147 236 146 Q240 147 240 151 L240 174 Q239 178 235 178 C212 179 188 177 164 178 Q160 177 160 173 L160 150 Q161 146 164 146", 3],
  ["M170 158 C185 157 200 159 214 158 M170 168 C180 167 190 169 200 168", 1],
  ["M164 188 C188 187 212 189 236 188 Q240 189 240 193 L240 216 Q239 220 235 220 C212 221 188 219 164 220 Q160 219 160 215 L160 192 Q161 188 164 188", 3],
  ["M170 200 C187 199 205 201 222 200 M170 210 C179 209 188 211 196 210", 1],
  ["M178 238 C192 237 208 239 222 238 Q232 238 232 248 Q232 258 222 258 C208 259 192 257 178 258 Q168 258 168 248 Q168 238 178 238", 3, true],
  ["M58 98 C96 90 130 92 164 99 M155 92 L166 99 L156 106", 2],
  ["M28 84 C34 74 40 92 46 82 C52 72 56 90 63 81 C69 74 74 88 82 80", 2],
  ["M344 208 C312 202 282 202 246 206 M254 199 L244 206 L254 212", 2],
  ["M298 228 C304 218 310 234 316 224 C322 214 328 230 336 222 C341 216 346 226 352 220", 2],
];
const SKETCH_TOTAL = SKETCH.reduce((n, [, w]) => n + w, 0);

const NOTES = ["EQ score up top", "One question per card", "Coach replies in chat"];

const SCREENS = [
  { name: "Splash", src: "/jakeos/wingman/splash-600.webp" },
  { name: "Home", src: "/jakeos/wingman/home-600.webp" },
  { name: "EQ Profile", src: "/jakeos/wingman/eq-profile-600.webp" },
  { name: "Coach", src: "/jakeos/wingman/chat-reply-600.webp" },
];

function Design({ t }: SceneProps) {
  const focus = t < T.fig ? 0 : 1;
  const p = Math.min(POSTERS.length - 1, Math.floor(t / PER));
  const local = t - p * PER;

  const page = t < T.ui ? 0 : 1;
  const drawn = prog(t, T.fig + 300, T.ui - 600) * SKETCH_TOTAL;
  const sel = t < T.ui ? -1 : Math.min(SCREENS.length - 1, Math.floor((t - T.ui - 300) / 1100));
  let acc = 0;

  return (
    <>
      {/* Photoshop */}
      <Win
        focus={focus === 0}
        style={at(0, 0, 66, 100)}
        bar={
          <span className={s.dzDocs}>
            {POSTERS.map((x, i) => (
              <span
                key={x.slug}
                data-on={i === p ? "" : undefined}
                data-open={i <= p ? "" : undefined}
                data-os={`ps-tab-${i}`}
              >
                {x.name}.psd
                <TbX />
              </span>
            ))}
          </span>
        }
      >
        <div className={s.psTools} aria-hidden>
          <TbPointer />
          <TbMarquee2 />
          <TbLasso />
          <TbWand />
          <TbCrop />
          <TbColorPicker />
          <TbBrush data-on="" />
          <TbEraser />
          <TbTypography />
          <TbHandStop />
          <TbZoomIn />
        </div>
        <div className={s.psCanvas} data-os="ps-canvas">
          <div className={s.dzStack}>
            {POSTERS.map((x, i) => (
              <div
                key={x.slug}
                className={s.psDoc}
                data-on={i <= p ? "" : undefined}
                data-front={i === p ? "" : undefined}
                style={{ "--ar": `${x.w} / ${x.h}`, "--n": i, zIndex: i + 1 } as React.CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={posterSrc(x.slug, 800)} alt="" width={x.w} height={x.h} loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
          {local < 700 ? (
            <span className={s.psOpening}>
              Opening {POSTERS[p].name}.psd
              <i style={{ transform: `scaleX(${Math.min(1, local / 600)})` }} />
            </span>
          ) : null}
          <span className={s.dzZoom}>
            {POSTERS[p].name}.psd @ {local < 900 ? 33.3 : 50}% (RGB/8)
          </span>
        </div>
        <div className={s.psPanel} data-os="ps-layers">
          <div className={s.psTabs}>
            <b>Layers</b>
            <span>Channels</span>
            <span>Paths</span>
          </div>
          <div className={s.psBlend}>
            <span>Normal</span>
            <span>Opacity: 100%</span>
          </div>
          <ul className={s.psLayers}>
            {POSTERS[p].layers.map((name, i) => (
              <li key={name} data-on={i === 0 ? "" : undefined}>
                <TbEye />
                <i data-n={i} />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </Win>

      {/* Figma */}
      <Win
        focus={focus === 1}
        show={t >= T.fig - 600}
        style={at(24, 7, 76, 93)}
        bar={
          <span className={s.figBar}>
            <SiFigma />
            <span>
              Wingman 2.5 <em>/</em> {page === 0 ? "Sketches" : "App screens"}
            </span>
            <b>Share</b>
          </span>
        }
      >
        <div className={s.figLayers}>
          <p>Pages</p>
          <span data-on={page === 0 ? "" : undefined}>
            <TbPencil /> Sketches
          </span>
          <span data-on={page === 1 ? "" : undefined} data-os="fg-page">
            <TbFile /> App screens
          </span>
          <p className={s.dzGap}>Layers</p>
          {page === 0
            ? ["Check-in wireframe", "Flow notes"].map((n) => (
                <span key={n}>
                  <TbArtboard /> {n}
                </span>
              ))
            : SCREENS.map((sc, i) => (
                <span key={sc.name} data-on={i === sel ? "" : undefined}>
                  <TbHash /> {sc.name}
                </span>
              ))}
        </div>
        <div className={s.figCanvas} data-os="fg-canvas">
          {page === 0 ? (
            <div className={s.dzSketch}>
              <svg viewBox="0 0 400 300" className={s.pcPaper} aria-hidden>
                {SKETCH.map(([d, w, accent], i) => {
                  const start = acc;
                  acc += w;
                  const k = Math.min(1, Math.max(0, (drawn - start) / w));
                  return (
                    <path
                      key={i}
                      d={d}
                      pathLength={1}
                      className={accent ? s.pcInk2 : s.pcInk}
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 - k, opacity: k > 0 ? 1 : 0 }}
                    />
                  );
                })}
              </svg>
              <ul className={s.dzNotes}>
                {NOTES.map((n, i) => (
                  <li key={n} data-on={t >= T.fig + 1600 + i * 900 ? "" : undefined}>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            SCREENS.map((sc, i) => (
              <figure key={sc.name} className={`${s.figFrame} ${s.dzFrame}`} data-on={i === sel ? "" : undefined}>
                <figcaption>{sc.name}</figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sc.src} alt="" width={1206} height={2622} loading="lazy" decoding="async" />
                {i === sel ? <span className={s.figSize}>402 × 874</span> : null}
              </figure>
            ))
          )}
        </div>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 900, to: "ps-canvas" },
    // The cursor opens each next poster in a new tab
    ...[1, 2, 3, 4].map((i) => ({ at: PER * i - 450, to: `ps-tab-${i}`, click: true })),
    { at: PER * 4 + 900, to: "ps-canvas" },
    { at: T.fig + 900, to: "fg-canvas" },
    { at: T.ui - 500, to: "fg-page", click: true },
  ],
  apps: [
    [0, "Photoshop"],
    [T.fig, "Figma"],
  ],
  Comp: Design,
};

export default scene;
