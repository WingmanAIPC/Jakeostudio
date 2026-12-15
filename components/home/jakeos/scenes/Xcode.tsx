import React from "react";
import { SiSwift } from "react-icons/si";
import {
  TbChevronDown,
  TbChevronRight,
  TbFolderFilled,
  TbGitCommit,
  TbHammer,
  TbLayoutSidebar,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
} from "react-icons/tb";
import { clipFor } from "../../../../lib/media";
import { at, Code, codeLength, prog, SceneVideo, Status, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 5, Xcode: hands-on in SwiftUI. Grok Build finishes its subagents
 * and opens WingmanPro in Xcode, the check-in view is written, the build
 * succeeds, and Wingman runs in the Simulator.
 */

const T = { xcode: 2600, type: 2900, build: 7500, built: 8700, sim: 9600, end: 13400 };

const SWIFT = [
  "import SwiftUI",
  "",
  "struct CheckInView: View {",
  "    @Environment(EQProfile.self) private var profile",
  "    @State private var answers: [Int] = []",
  "",
  "    var body: some View {",
  "        VStack(spacing: 24) {",
  '            Text("How are you showing up today?")',
  "                .font(.title2.weight(.semibold))",
  "            LikertScale(selection: $answers)",
  '            Button("Finish check-in") {',
  "                profile.update(with: answers)",
  "            }",
  "            .buttonStyle(.wingman)",
  "        }",
  "        .padding()",
  "    }",
  "}",
];
const SWIFT_LEN = codeLength(SWIFT);

const TREE: { name: string; depth: number; folder?: boolean; on?: boolean }[] = [
  { name: "WingmanPro", depth: 0, folder: true },
  { name: "DesignSystem", depth: 1, folder: true },
  { name: "Models", depth: 1, folder: true },
  { name: "Services", depth: 1, folder: true },
  { name: "Supabase", depth: 1, folder: true },
  { name: "ViewModels", depth: 1, folder: true },
  { name: "Views", depth: 1, folder: true },
  { name: "CheckInView.swift", depth: 2, on: true },
  { name: "HomeView.swift", depth: 2 },
  { name: "InsightView.swift", depth: 2 },
  { name: "WingmanProApp.swift", depth: 1 },
];

const LOG: { at: number; done: number; text: string }[] = [
  { at: 300, done: 900, text: "Finished 3 subagents" },
  { at: 900, done: 1500, text: "Updated CheckInView.swift" },
  { at: 1500, done: 2100, text: "Opened WingmanPro.xcodeproj in Xcode-beta" },
];

const REPOS = ["wingman-ios", "jgmma-web", "biro-labels", "jakeostudio"];

function Xcode({ t, playing, reels }: SceneProps) {
  const focus = t < T.xcode ? 0 : t < T.sim ? 1 : 2;
  const shown = Math.floor(prog(t, T.type, T.build - 400) * SWIFT_LEN);
  const building = t >= T.build && t < T.built;
  const status =
    t < T.build ? "WingmanPro: Ready" : building ? "Building WingmanPro…" : "Build Succeeded";

  return (
    <>
      <Win title="Grok Build" focus={focus === 0} style={at(0, 0, 27, 56)}>
        <aside className={s.gkRepos}>
          <p>Repos</p>
          {REPOS.map((r, i) => (
            <span key={r} data-on={i === 0 ? "" : undefined}>
              {r}
            </span>
          ))}
        </aside>
        <div className={s.gkMain}>
          <p className={s.gkAsk}>Tighten the check-in flow on small iPhones, then open it in Xcode.</p>
          <ul className={s.gkLog} data-os="gk-log">
            {LOG.filter((l) => t >= l.at).map((l) => (
              <li key={l.text}>
                <Status t={t} doneAt={l.done} />
                {l.text}
              </li>
            ))}
          </ul>
          <div className={s.gkFoot}>
            <span>Changes</span>
            <b>
              <TbGitCommit /> Commit &amp; Push
            </b>
          </div>
        </div>
      </Win>

      <Win
        focus={focus === 1}
        show={t >= 1800}
        style={at(25.5, 4, 54, 96)}
        os="xc-editor"
        bar={
          <span className={s.xcBar}>
            <TbLayoutSidebar className={s.xcDim} />
            <TbPlayerPlayFilled data-os="xc-run" />
            <TbPlayerStopFilled className={s.xcDim} />
            <span className={s.xcScheme}>
              <SiSwift /> WingmanPro <TbChevronRight /> iPhone 17 Pro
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
              <SiSwift className={s.xcSwift} /> CheckInView.swift
            </span>
            <span>WingmanProApp.swift</span>
          </div>
          <p className={s.xcCrumbs}>
            WingmanPro <TbChevronRight /> Views <TbChevronRight /> CheckInView.swift
          </p>
          <Code lines={SWIFT} lang="swift" shown={t >= T.build ? Infinity : shown} />
          {t >= T.built ? (
            <p className={s.xcToast}>
              <TbHammer /> Build Succeeded
            </p>
          ) : null}
        </div>
      </Win>

      <Win device="phone" focus={focus === 2} show={t >= T.built - 200} style={at(81, 3, 19, 94)} os="xc-sim">
        {t >= T.built ? (
          <SceneVideo clip={clipFor("wingman", reels)} playing={playing && t >= T.built} />
        ) : (
          <span className={s.simBoot}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/optimized/wingman-icon.webp" alt="" width={320} height={316} loading="lazy" decoding="async" />
          </span>
        )}
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 900, to: "gk-log" },
    { at: T.xcode + 300, to: "xc-editor" },
    { at: T.build - 700, to: "xc-run", click: true },
    { at: T.sim + 200, to: "xc-sim" },
  ],
  apps: [
    [0, "Grok Build"],
    [T.xcode, "Xcode"],
    [T.sim, "Simulator"],
  ],
  Comp: Xcode,
};

export default scene;
