import React from "react";
import {
  TbBrush,
  TbEye,
  TbHandStop,
  TbMovie,
  TbPencil,
  TbPointer,
  TbSearch,
  TbTypography,
  TbVolume,
  TbZoomIn,
} from "react-icons/tb";
import { clipFor } from "../../../../lib/media";
import { ytPoster } from "../../../../lib/showcase";
import { at, SceneVideo, SceneYouTube, Win } from "./kit";
import { FILMS } from "./sites";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 7, After Effects: the video side. Jake steps through his comps, and
 * each one plays long enough to watch: the Wingman commercial from the top
 * (20 s), STARGIRL from 1:36 (15 s), Midwest from 3:50 to 4:15, then the
 * Cloverleaf outro, with layers, keyframes and a playhead on the timeline.
 * STARGIRL and Midwest play from YouTube with the player's own start and end.
 * Once a comp starts playing, the project and effects panels slide away and
 * the timeline shrinks, so the video plays big; they come back as the cursor
 * picks the next comp.
 */

type Comp = {
  name: string;
  file: string;
  fps: string;
  /** How long the comp plays, ms */
  ms: number;
  layers: [string, number, number, number][];
  video?: "cloverleaf" | "wingman";
  yt?: { id: string; start: number; end: number };
};

/* layers: [name, label colour index, start %, end %] */
const COMPS: Comp[] = [
  {
    name: "Wingman commercial",
    file: "Wingman_commercial.aep",
    fps: "30 fps",
    ms: 20000,
    video: "wingman",
    layers: [
      ["Title: Wingman", 0, 52, 100],
      ["Phone screens", 4, 10, 86],
      ["Hands_A.mov", 2, 0, 58],
      ["VO + music", 3, 0, 100],
    ],
  },
  {
    name: "STARGIRL",
    file: "STARGIRL.aep",
    fps: "24 fps",
    ms: 15000,
    yt: { id: "OZf9mW6tnT8", start: 96, end: 111 },
    layers: [
      ["STARGIRL title", 0, 6, 40],
      ["Runway glow", 1, 22, 100],
      ["A-cam_017.mxf", 2, 0, 100],
      ["Song.wav", 3, 0, 100],
    ],
  },
  {
    name: "Midwest",
    file: "Midwest.aep",
    fps: "23.976 fps",
    ms: 25000,
    yt: { id: "iZUIeVODCgs", start: 230, end: 255 },
    layers: [
      ["Midwest title", 0, 0, 34],
      ["Grade adjust", 4, 0, 100],
      ["Drive_B-roll.mov", 2, 12, 100],
      ["Ambience.wav", 3, 0, 100],
    ],
  },
  {
    name: "Cloverleaf outro",
    file: "Cloverleaf_outro.aep",
    fps: "23.976 fps",
    ms: 6500,
    video: "cloverleaf",
    layers: [
      ["Logo build", 0, 18, 96],
      ["Light sweep", 1, 30, 62],
      ["Outro_v3.mov", 2, 0, 100],
      ["Score.wav", 3, 0, 100],
    ],
  },
];

/** When each comp starts, ms into the scene */
const STARTS = COMPS.reduce<number[]>((a, c, i) => [...a, i ? a[i - 1] + COMPS[i - 1].ms : 0], []);
const T = { end: STARTS[COMPS.length - 1] + COMPS[COMPS.length - 1].ms + 500 };
const compAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < STARTS.length; i++) if (t >= STARTS[i]) k = i;
  return k;
};

const KEYS = [8, 22, 41, 63, 80];

function AfterEffects({ t, playing, live, reels }: SceneProps) {
  const c = compAt(t);
  const comp = COMPS[c];
  const local = Math.min(1, (t - STARTS[c]) / comp.ms);
  const head = 0.04 + local * 0.9;
  const sel = Math.min(comp.layers.length - 1, Math.floor(local * 4));
  const frames = Math.floor(((t - STARTS[c]) / 1000) * 24 + (comp.yt ? comp.yt.start * 24 : 0));
  const secs = Math.floor(frames / 24);
  const tc = `0:${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}:${String(frames % 24).padStart(2, "0")}`;
  const rendered = t >= T.end - 1400;
  const inComp = t - STARTS[c];
  const viewing = inComp > 1300 && inComp < comp.ms - 900;

  return (
    <Win
      focus
      style={at(0, 0, 100, 100)}
      os="ae-win"
      bar={
        <span className={s.aeBar}>
          <span className={s.aeTools}>
            <TbPointer data-on="" />
            <TbHandStop />
            <TbZoomIn />
            <TbPencil />
            <TbTypography />
            <TbBrush />
          </span>
          <span className={s.aeTitle}>Adobe After Effects · {comp.file}</span>
        </span>
      }
    >
      {/* While a comp plays, the panels make room and the viewer grows to fill the window */}
      <div className={s.aeGrid} data-view={viewing ? "" : undefined}>
        <aside className={s.aeProject} data-os="ae-project">
          <p>Project</p>
          <span className={s.aeSearch}>
            <TbSearch /> Search
          </span>
          {COMPS.map((x, i) => (
            <span key={x.name} className={s.aeItem} data-on={i === c ? "" : undefined}>
              <TbMovie /> {x.name}
            </span>
          ))}
          <span className={s.aeItem}>Footage</span>
          <span className={s.aeItem}>Audio</span>
        </aside>

        <div className={s.aeViewer}>
          <div className={s.aeViewTabs}>
            <b>Composition: {comp.name}</b>
          </div>
          <div className={s.aeStage}>
            <div className={s.aeFrame}>
              {COMPS.map((x, i) =>
                i !== c ? null : x.video ? (
                  <SceneVideoFor key={x.name} which={x.video} playing={playing} live={live} reels={reels} />
                ) : x.yt ? (
                  <SceneYouTube
                    key={x.name}
                    id={x.yt.id}
                    start={x.yt.start}
                    end={x.yt.end}
                    playing={playing}
                    live={live}
                    poster={ytPoster(x.yt.id)}
                  />
                ) : null,
              )}
              <span className={s.aeSafe} />
            </div>
          </div>
          <p className={s.aeViewFoot}>
            <span>50%</span>
            <span>{tc}</span>
            <span>Full</span>
            <span>{comp.fps}</span>
          </p>
        </div>

        <aside className={s.aeFx}>
          <p>Effects &amp; Presets</p>
          {["Glow", "Lumetri Color", "Fractal Noise", "Gaussian Blur", "Turbulent Displace"].map((x, i) => (
            <span key={x} data-on={i === c ? "" : undefined}>
              {x}
            </span>
          ))}
        </aside>

        <div className={s.aeTimeline} data-os="ae-timeline">
          <div className={s.aeTlHead}>
            <b>{comp.name}</b>
            <span>{tc}</span>
          </div>
          <div className={s.aeTracks}>
            {comp.layers.map(([name, color, a, b], i) => (
              <div key={name} className={s.aeTrack} data-on={i === sel ? "" : undefined}>
                <span className={s.aeLayer}>
                  {color === 3 ? <TbVolume /> : <TbEye />}
                  <i data-c={color} />
                  {i + 1}
                  <em>{name}</em>
                </span>
                <span className={s.aeLane}>
                  <i data-c={color} style={{ left: `${a}%`, width: `${b - a}%` }} />
                  {color !== 3
                    ? KEYS.filter((k) => k >= a && k <= b).map((k) => (
                        <b key={k} className={s.aeKey} style={{ left: `${k}%` }} />
                      ))
                    : null}
                </span>
              </div>
            ))}
            <span className={s.aeHead} style={{ left: `calc(36% + 64% * ${head.toFixed(4)})` }} />
          </div>
        </div>
      </div>
      {rendered ? (
        <p className={s.aeRender}>
          <span>Render Queue</span>
          <b>Cloverleaf_outro_final.mp4 · Done</b>
        </p>
      ) : null}
    </Win>
  );
}

function SceneVideoFor({
  which,
  playing,
  live,
  reels,
}: {
  which: "cloverleaf" | "wingman";
  playing: boolean;
  live: boolean;
  reels: SceneProps["reels"];
}) {
  // The commercial plays from its first frame, once, for its 20 seconds here.
  const clip = which === "cloverleaf" ? clipFor("cloverleaf", reels) : FILMS.wingmanAd;
  return <SceneVideo clip={clip} playing={playing} live={live} loop={which === "cloverleaf"} />;
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 800, to: "ae-timeline" },
    ...[1, 2, 3].map((i) => ({ at: STARTS[i] - 500, to: "ae-project", click: true })),
  ],
  apps: [[0, "After Effects"]],
  Comp: AfterEffects,
};

export default scene;
