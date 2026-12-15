import React from "react";
import {
  TbArrowsMove,
  TbBrush,
  TbColorPicker,
  TbCrop,
  TbEraser,
  TbEye,
  TbHandStop,
  TbHash,
  TbLasso,
  TbMarquee2,
  TbPencil,
  TbPlayerPlayFilled,
  TbPointer,
  TbStack2,
  TbTool,
  TbTypography,
  TbVectorBezier2,
  TbWand,
  TbZoomIn,
} from "react-icons/tb";
import { SiFigma } from "react-icons/si";
import { posterSrc } from "../../../../lib/archive";
import { clipFor } from "../../../../lib/media";
import { at, prog, SceneVideo, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 2, Create: Jake's design side. A wireframe sketched in Procreate on
 * the iPad, the award-winning Out of Sync poster in Photoshop, the Wingman
 * screens in Figma, and the Cloverleaf outro cut in Premiere Pro.
 */

const T = { ps: 3300, fig: 6200, pr: 9000, end: 12200 };

/* A hand-drawn wireframe of the Wingman check-in screen, stroke by stroke. [path, weight, accent] */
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

const LAYERS = ["Title", "Glow", "Figure", "Grain", "Background"];
const SCREENS = [
  { name: "Home", src: "/optimized/wingman-screen-home.webp" },
  { name: "Check-in", src: "/optimized/wingman-screen-checkin.webp" },
  { name: "Insight", src: "/optimized/wingman-screen-insight.webp" },
];

function Create({ t, playing, reels }: SceneProps) {
  const focus = t < T.ps ? 0 : t < T.fig ? 1 : t < T.pr ? 2 : 3;

  // Procreate: the sketch draws itself over the first three seconds.
  const drawn = prog(t, 250, 3050) * SKETCH_TOTAL;
  let acc = 0;

  const layer = t < T.ps ? 0 : Math.min(LAYERS.length - 1, Math.floor((t - T.ps) / 650));
  const frame = t < T.fig ? 1 : Math.min(2, Math.floor((t - T.fig) / 900));
  const head = t < T.pr ? 0.32 : 0.32 + prog(t, T.pr, T.end) * 0.6;

  return (
    <>
      {/* Procreate on the iPad */}
      <Win device="ipad" focus={focus === 0} style={at(0, 3, 41, 55)} os="pc-canvas">
        <div className={s.pcTop}>
          <span className={s.pcGallery}>Gallery</span>
          <span className={s.pcTools}>
            <TbTool />
            <TbWand />
            <TbMarquee2 />
            <TbArrowsMove />
          </span>
          <span className={s.pcTools} data-right="">
            <TbBrush data-on="" />
            <TbPencil />
            <TbEraser />
            <TbStack2 />
            <i className={s.pcColor} />
          </span>
        </div>
        <div className={s.pcStage}>
          <span className={s.pcSliders}>
            <i />
            <i />
          </span>
          <svg viewBox="0 0 400 300" className={s.pcPaper} aria-hidden>
            {SKETCH.map(([d, w, accent], i) => {
              const start = acc;
              acc += w;
              const p = Math.min(1, Math.max(0, (drawn - start) / w));
              return (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  className={accent ? s.pcInk2 : s.pcInk}
                  style={{ strokeDasharray: 1, strokeDashoffset: 1 - p, opacity: p > 0 ? 1 : 0 }}
                />
              );
            })}
          </svg>
        </div>
      </Win>

      {/* Photoshop */}
      <Win title="Out of Sync.psd @ 66.7% (RGB/8)" focus={focus === 1} style={at(43, 0, 57, 54)}>
        <div className={s.psTools} aria-hidden>
          <TbPointer />
          <TbMarquee2 data-on="" />
          <TbLasso />
          <TbWand />
          <TbCrop />
          <TbColorPicker />
          <TbBrush />
          <TbEraser />
          <TbTypography />
          <TbHandStop />
          <TbZoomIn />
        </div>
        <div className={s.psCanvas}>
          <div className={s.psDoc}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterSrc("out-of-sync", 480)} alt="" width={700} height={1024} loading="lazy" decoding="async" />
            <span className={s.ants} data-on={t >= T.ps + 300 ? "" : undefined} />
          </div>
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
            {LAYERS.map((name, i) => (
              <li key={name} data-on={i === layer ? "" : undefined}>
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
        focus={focus === 2}
        style={at(3, 60, 48, 40)}
        bar={
          <span className={s.figBar}>
            <SiFigma />
            <span>
              Wingman <em>/</em> Check-in flow
            </span>
            <b>Share</b>
          </span>
        }
      >
        <div className={s.figLayers}>
          <p>Layers</p>
          {SCREENS.map((sc, i) => (
            <span key={sc.name} data-on={i === frame ? "" : undefined}>
              <TbHash /> {sc.name}
            </span>
          ))}
          <span>
            <TbVectorBezier2 /> Components
          </span>
        </div>
        <div className={s.figCanvas} data-os="fg-frame">
          {SCREENS.map((sc, i) => (
            <figure key={sc.name} className={s.figFrame} data-on={i === frame ? "" : undefined}>
              <figcaption>{sc.name}</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sc.src} alt="" width={324} height={640} loading="lazy" decoding="async" />
              {i === frame ? <span className={s.figSize}>393 × 852</span> : null}
            </figure>
          ))}
        </div>
      </Win>

      {/* Premiere Pro */}
      <Win title="Cloverleaf outro · Premiere Pro" focus={focus === 3} style={at(52, 57, 48, 43)}>
        <div className={s.prWrap}>
          <div className={s.prTop}>
            <div className={s.prBin}>
              <p>Project</p>
              <span data-c="a">Outro_v3</span>
              <span data-c="b">Logo_anim</span>
              <span data-c="c">Score</span>
            </div>
            <div className={s.prMonitor}>
              <div className={s.prScreen}>
                <SceneVideo clip={clipFor("cloverleaf", reels)} playing={playing && t >= T.pr - 400} />
              </div>
              <div className={s.prControls} data-os="pr-play">
                <span>00:00:{String(Math.floor(2 + head * 10)).padStart(2, "0")}:12</span>
                <TbPlayerPlayFilled />
              </div>
            </div>
          </div>
          <div className={s.prTimeline}>
            <span className={s.prRuler} />
            <div className={s.prTrack}>
              <b>V2</b>
              <i data-c="b" style={{ left: "22%", width: "26%" }} />
            </div>
            <div className={s.prTrack}>
              <b>V1</b>
              <i data-c="a" style={{ left: "4%", width: "34%" }} />
              <i data-c="a" style={{ left: "39%", width: "28%" }} />
              <i data-c="a" style={{ left: "68%", width: "26%" }} />
            </div>
            <div className={s.prTrack}>
              <b>A1</b>
              <i data-c="c" data-wave="" style={{ left: "4%", width: "90%" }} />
            </div>
            <span className={s.prHead} style={{ left: `calc(30px + (100% - 36px) * ${head.toFixed(4)})` }} />
          </div>
        </div>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 1000, to: "pc-canvas" },
    { at: T.ps + 100, to: "ps-layers", click: true },
    { at: T.fig + 100, to: "fg-frame", click: true },
    { at: T.pr + 100, to: "pr-play", click: true },
  ],
  apps: [
    [0, "Procreate"],
    [T.ps, "Photoshop"],
    [T.fig, "Figma"],
    [T.pr, "Premiere Pro"],
  ],
  Comp: Create,
};

export default scene;
