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
import { at, SceneVideo, Win } from "./kit";
import { FILMS } from "./sites";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 7, After Effects: the video side. Jake steps through his comps:
 * the Cloverleaf outro, the Wingman commercial, STARGIRL and Midwest, with
 * layers, keyframes and a playhead on the timeline. Then the tour loops home.
 */

const PER = 4300;
const T = { end: PER * 4 + 700 };

type Comp = {
  name: string;
  file: string;
  fps: string;
  layers: [string, number, number, number][];
  video?: "cloverleaf" | "wingman";
  still?: string;
};

/* layers: [name, label colour index, start %, end %] */
const COMPS: Comp[] = [
  {
    name: "Cloverleaf outro",
    file: "Cloverleaf_outro.aep",
    fps: "23.976 fps",
    video: "cloverleaf",
    layers: [
      ["Logo build", 0, 18, 96],
      ["Light sweep", 1, 30, 62],
      ["Outro_v3.mov", 2, 0, 100],
      ["Score.wav", 3, 0, 100],
    ],
  },
  {
    name: "Wingman commercial",
    file: "Wingman_commercial.aep",
    fps: "30 fps",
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
    still: ytPoster("OZf9mW6tnT8"),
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
    still: ytPoster("iZUIeVODCgs"),
    layers: [
      ["Midwest title", 0, 0, 34],
      ["Grade adjust", 4, 0, 100],
      ["Drive_B-roll.mov", 2, 12, 100],
      ["Ambience.wav", 3, 0, 100],
    ],
  },
];

const KEYS = [8, 22, 41, 63, 80];

function AfterEffects({ t, playing, reels }: SceneProps) {
  const c = Math.min(COMPS.length - 1, Math.floor(t / PER));
  const local = (t - c * PER) / PER;
  const comp = COMPS[c];
  const head = 0.04 + Math.min(1, local) * 0.9;
  const sel = Math.min(comp.layers.length - 1, Math.floor(local * 4));
  const frames = Math.floor(head * 240);
  const tc = `0:00:${String(Math.floor(frames / 24)).padStart(2, "0")}:${String(frames % 24).padStart(2, "0")}`;
  const rendered = t >= PER * 4 - 200;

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
      <div className={s.aeGrid}>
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
                  <SceneVideoFor key={x.name} which={x.video} playing={playing} reels={reels} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={x.name}
                    className={s.aeStill}
                    src={x.still}
                    alt=""
                    width={1280}
                    height={720}
                    decoding="async"
                    style={{ transform: `scale(${1.04 + local * 0.08})` }}
                  />
                ),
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
          <b>Midwest_final.mp4 · Done</b>
        </p>
      ) : null}
    </Win>
  );
}

function SceneVideoFor({
  which,
  playing,
  reels,
}: {
  which: "cloverleaf" | "wingman";
  playing: boolean;
  reels: SceneProps["reels"];
}) {
  const clip = which === "cloverleaf" ? clipFor("cloverleaf", reels) : FILMS.wingman;
  return <SceneVideo clip={clip} playing={playing} />;
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 800, to: "ae-timeline" },
    ...[1, 2, 3].map((i) => ({ at: PER * i - 500, to: "ae-project", click: true })),
  ],
  apps: [[0, "After Effects"]],
  Comp: AfterEffects,
};

export default scene;
