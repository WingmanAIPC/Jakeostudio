import React from "react";
import { SiSwift } from "react-icons/si";
import {
  TbBrandApple,
  TbChevronDown,
  TbChevronRight,
  TbFolderFilled,
  TbHammer,
  TbLayoutSidebar,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
} from "react-icons/tb";
import { slotClip, type Slots } from "../../../../lib/jakeosSlots";
import { at, Code, codeLength, prog, SceneVideo, Win } from "./kit";
import type { SceneDef, SceneFactory, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 3, Xcode: Wingman. A card introduces the app, Jake writes the EQ
 * profile view in SwiftUI, the build succeeds, and Wingman 2.5 runs in the
 * iPhone Simulator. With a Simulator recording dropped in (wingman-sim-a, and
 * a second device as wingman-sim-b), the phones play it, each framed at the
 * recording's own shape; until then, the app's screens step through.
 */

const T = { xcode: 3400, type: 3700, build: 9300, built: 10500, sim: 10900 };
/** How long the Simulator plays a recording, and the screenshots */
const SIM_VIDEO = 16000;
const SIM_SHOTS = 8300;
/** Wingman screenshots are iPhone 17 Pro captures */
const SHOT_AR = 1206 / 2622;

const SWIFT = [
  "import SwiftUI",
  "",
  "struct EQProfileView: View {",
  "    @Environment(EQProfile.self) private var profile",
  "",
  "    var body: some View {",
  "        ScrollView {",
  "            EQScoreRing(score: profile.score)",
  '            Text("Your EQ profile")',
  "                .font(.title.weight(.bold))",
  "            ForEach(profile.traits) { trait in",
  "                TraitRow(trait: trait)",
  "            }",
  '            Button("Talk it through with Wingman") {',
  "                router.open(.coach)",
  "            }",
  "            .buttonStyle(.wingman)",
  "        }",
  "    }",
  "}",
];
const SWIFT_LEN = codeLength(SWIFT);

const TREE: { name: string; depth: number; folder?: boolean; on?: boolean }[] = [
  { name: "Wingman", depth: 0, folder: true },
  { name: "Coach", depth: 1, folder: true },
  { name: "DesignSystem", depth: 1, folder: true },
  { name: "Models", depth: 1, folder: true },
  { name: "Views", depth: 1, folder: true },
  { name: "EQProfileView.swift", depth: 2, on: true },
  { name: "HomeView.swift", depth: 2 },
  { name: "CoachChatView.swift", depth: 2 },
  { name: "WingmanApp.swift", depth: 1 },
];

const SCREENS = ["splash", "home", "eq-profile", "chat", "chat-reply"];
const SCREEN_MS = 1600;

function build(slots: Slots): SceneDef {
  const simA = slotClip("wingman-sim-a", slots);
  const simB = slotClip("wingman-sim-b", slots);
  const end = T.sim + (simA ? SIM_VIDEO : SIM_SHOTS);

function Xcode({ t, playing, live }: SceneProps) {
  const focus = t < T.xcode ? 0 : t < T.sim ? 1 : 2;
  const shown = Math.floor(prog(t, T.type, T.build - 400) * SWIFT_LEN);
  const building = t >= T.build && t < T.built;
  const status = t < T.build ? "Wingman: Ready" : building ? "Building Wingman…" : "Build Succeeded";
  const screen = t < T.sim ? -1 : Math.min(SCREENS.length - 1, Math.floor((t - T.sim) / SCREEN_MS));

  return (
    <>
      {/* The introduction */}
      <Win title="Wingman" focus={focus === 0} style={at(0, 0, 30, 60)} os="wm-intro">
        <div className={s.wmIntro}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/optimized/wingman-icon.webp" alt="" width={320} height={316} className={s.wmIcon} />
          <p className={s.wmName}>Wingman 2.5</p>
          <p className={s.wmTag}>An EQ coach for iPhone.</p>
          <ul className={s.wmFacts}>
            <li>
              <span>Built in</span> SwiftUI
            </li>
            <li>
              <span>Design and code</span> Jake, solo
            </li>
            <li>
              <span>Status</span>
              <b>
                <TbBrandApple /> Live on the App Store
              </b>
            </li>
          </ul>
        </div>
      </Win>

      {/* Xcode */}
      <Win
        focus={focus === 1}
        show={t >= 1800}
        style={simB ? at(16, 4, 44, 96) : at(20, 4, 56, 96)}
        os="xc-editor"
        bar={
          <span className={s.xcBar}>
            <TbLayoutSidebar className={s.xcDim} />
            <TbPlayerPlayFilled data-os="xc-run" />
            <TbPlayerStopFilled className={s.xcDim} />
            <span className={s.xcScheme}>
              <SiSwift /> Wingman <TbChevronRight /> iPhone 17 Pro
            </span>
            <span className={s.xcStatus} data-ok={t >= T.built ? "" : undefined}>
              {building ? <span className={s.xcBuild} style={{ transform: `scaleX(${prog(t, T.build, T.built)})` }} /> : null}
              {t >= T.built ? <TbHammer /> : null}
              {status}
            </span>
          </span>
        }
      >
        <aside className={s.xcNav}>
          {TREE.map((n) => (
            <span key={n.name} style={{ paddingLeft: 8 + n.depth * 12 }} data-on={n.on ? "" : undefined}>
              {n.folder ? (
                <>
                  {n.name === "Views" || n.depth === 0 ? <TbChevronDown /> : <TbChevronRight />}
                  <TbFolderFilled className={s.xcFolder} />
                </>
              ) : (
                <SiSwift className={s.xcSwift} />
              )}
              {n.name}
            </span>
          ))}
        </aside>
        <div className={s.xcEditor}>
          <div className={s.xcTabs}>
            <span data-on="">
              <SiSwift className={s.xcSwift} /> EQProfileView.swift
            </span>
            <span>WingmanApp.swift</span>
          </div>
          <p className={s.xcCrumbs}>
            Wingman <TbChevronRight /> Views <TbChevronRight /> EQProfileView.swift
          </p>
          <Code lines={SWIFT} lang="swift" shown={t >= T.build ? Infinity : shown} />
          {t >= T.built ? (
            <p className={s.xcToast}>
              <TbHammer /> Build Succeeded
            </p>
          ) : null}
        </div>
      </Win>

      {/* The Simulator */}
      {simA ? (
        <>
          <Win
            device="phone"
            focus={focus === 2}
            show={t >= T.built - 300}
            style={simB ? at(58, 2, 21, 96) : at(76, 2, 24, 96)}
            align={[1, 0.5]}
            ar={simA.width / simA.height}
            os="xc-sim"
          >
            {t >= T.sim - 200 ? <SceneVideo clip={simA} playing={playing} live={live} /> : null}
          </Win>
          {simB ? (
            <Win
              device="phone"
              focus={focus === 2}
              show={t >= T.built}
              style={at(79.5, 2, 20.5, 96)}
              align={[1, 0.5]}
              ar={simB.width / simB.height}
            >
              {t >= T.sim - 200 ? <SceneVideo clip={simB} playing={playing} live={live} /> : null}
            </Win>
          ) : null}
        </>
      ) : (
        <Win
          device="phone"
          focus={focus === 2}
          show={t >= T.built - 300}
          style={at(78, 2, 22, 96)}
          align={[1, 0.5]}
          ar={SHOT_AR}
          os="xc-sim"
        >
          <span className={s.simBoot} data-gone={screen >= 0 ? "" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/optimized/wingman-icon.webp" alt="" width={320} height={316} loading="lazy" decoding="async" />
          </span>
          {SCREENS.map((name, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              className={s.wmScreen}
              data-pos={screen < 0 || i > screen ? "next" : i === screen ? "cur" : "prev"}
              data-fade={i === SCREENS.length - 1 ? "" : undefined}
              src={`/jakeos/wingman/${name}-600.webp`}
              alt=""
              width={1206}
              height={2622}
              loading="lazy"
              decoding="async"
            />
          ))}
        </Win>
      )}
    </>
  );
}

  return {
    duration: end,
    cues: [
      { at: 900, to: "wm-intro" },
      { at: T.xcode + 400, to: "xc-editor" },
      { at: T.build - 700, to: "xc-run", click: true },
      { at: T.sim + 600, to: "xc-sim" },
    ],
    apps: [
      [0, "Wingman"],
      [T.xcode, "Xcode"],
      [T.sim, "Simulator"],
    ],
    Comp: Xcode,
  };
}

const scene: SceneFactory = build;

export default scene;
