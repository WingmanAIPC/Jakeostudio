import React from "react";
import { SiSwift, SiXcode } from "react-icons/si";
import {
  TbAlertTriangle,
  TbBook,
  TbBookmark,
  TbBrandApple,
  TbBrandAppstore,
  TbFilter,
  TbFolder,
  TbHandStop,
  TbPackage,
  TbPhoto,
  TbSearch,
  TbSquareKey,
  TbTable,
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
  "struct EQProfileSummary: View {",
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

/* Jake's real WingmanPro project navigator (folders, files and source-control marks) */
type Kind = "project" | "folder" | "group" | "swift" | "assets" | "plist" | "privacy" | "readme" | "ent" | "icon";
const TREE: { name: string; depth: number; kind: Kind; open?: boolean; git?: string; on?: boolean }[] = [
  { name: "WingmanPro", depth: 0, kind: "project", open: true, git: "M" },
  { name: "WingmanPro", depth: 1, kind: "folder", open: true },
  { name: ".cursor", depth: 2, kind: "folder" },
  { name: "DesignLab", depth: 2, kind: "folder", git: "M" },
  { name: "DesignSystem", depth: 2, kind: "folder" },
  { name: "EQ", depth: 2, kind: "folder", open: true },
  { name: "EQArchetype", depth: 3, kind: "swift" },
  { name: "EQCharacterDesign", depth: 3, kind: "swift" },
  { name: "EQEvidence", depth: 3, kind: "swift" },
  { name: "EQProfileSummary", depth: 3, kind: "swift", on: true },
  { name: "EQTraitCatalog", depth: 3, kind: "swift" },
  { name: "Models", depth: 2, kind: "folder", git: "–" },
  { name: "Services", depth: 2, kind: "folder", git: "–" },
  { name: "Supabase", depth: 2, kind: "folder" },
  { name: "ViewModels", depth: 2, kind: "folder", git: "M" },
  { name: "Views", depth: 2, kind: "folder", git: "–" },
  { name: "AppDelegate", depth: 2, kind: "swift" },
  { name: "Assets", depth: 2, kind: "assets" },
  { name: "ContentView", depth: 2, kind: "swift", git: "M" },
  { name: "DebugLogger", depth: 2, kind: "swift" },
  { name: "Info", depth: 2, kind: "plist" },
  { name: "PrivacyInfo", depth: 2, kind: "privacy", git: "?" },
  { name: "README", depth: 2, kind: "readme" },
  { name: "WingmanPro", depth: 2, kind: "ent" },
  { name: "WingmanPro", depth: 2, kind: "icon", git: "M" },
  { name: "WingmanProApp", depth: 2, kind: "swift", git: "M" },
  { name: "WingmanProTests", depth: 1, kind: "folder", git: "–" },
  { name: "Frameworks", depth: 1, kind: "group" },
  { name: "Products", depth: 1, kind: "group" },
  { name: "Recovered References", depth: 1, kind: "group", git: "–" },
];

const PACKAGES: [string, string][] = [
  ["cmark-gfm", "0.7.1"],
  ["NetworkImage", "6.0.1"],
  ["Supabase", "2.38.1"],
  ["swift-asn1", "1.5.1"],
  ["swift-clocks", "1.0.6"],
  ["swift-concurrency-extras", "1.3.2"],
  ["swift-crypto", "4.2.0"],
  ["swift-http-types", "1.5.1"],
];

function NavIcon({ kind }: { kind: Kind }) {
  switch (kind) {
    case "project":
      return <SiXcode className={s.xcProj} />;
    case "folder":
      return <TbFolderFilled className={s.xcFolder} />;
    case "group":
      return <TbFolderFilled className={s.xcGroup} />;
    case "swift":
      return <SiSwift className={s.xcSwift} />;
    case "assets":
      return <TbPhoto className={s.xcFolder} />;
    case "plist":
      return <TbTable className={s.xcDimIcon} />;
    case "privacy":
      return <TbHandStop className={s.xcFolder} />;
    case "readme":
      return <TbBook className={s.xcDimIcon} />;
    case "ent":
      return <TbSquareKey className={s.xcEnt} />;
    case "icon":
      return <TbBrandAppstore className={s.xcFolder} />;
  }
}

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
  const status = t < T.build ? "WingmanPro: Ready" : building ? "Building WingmanPro…" : "Build Succeeded";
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
              <SiSwift /> WingmanPro <TbChevronRight /> iPhone 18 Pro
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
          <div className={s.xcNavTabs}>
            <TbFolder data-on="" />
            <TbBookmark />
            <TbSearch />
            <TbAlertTriangle />
          </div>
          <div className={s.xcTree}>
            {TREE.map((n, k) => (
              <span
                key={`${n.name}-${k}`}
                style={{ paddingLeft: `${0.35 + n.depth * 0.85}em` }}
                data-on={n.on ? "" : undefined}
              >
                {n.kind === "project" || n.kind === "folder" || n.kind === "group" ? (
                  n.open ? (
                    <TbChevronDown className={s.xcCaret} />
                  ) : (
                    <TbChevronRight className={s.xcCaret} />
                  )
                ) : (
                  <i className={s.xcCaret} />
                )}
                <NavIcon kind={n.kind} />
                <em>{n.name}</em>
                {n.git ? <b>{n.git}</b> : null}
              </span>
            ))}
            <p className={s.xcPkgHead}>Package Dependencies</p>
            {PACKAGES.map(([name, v]) => (
              <span key={name} className={s.xcPkg}>
                <TbChevronRight className={s.xcCaret} />
                <TbPackage className={s.xcPkgIcon} />
                <em>
                  {name} <small>{v}</small>
                </em>
              </span>
            ))}
          </div>
          <span className={s.xcFilter}>
            <TbFilter /> Filter
          </span>
        </aside>
        <div className={s.xcEditor}>
          <div className={s.xcTabs}>
            <span data-on="">
              <SiSwift className={s.xcSwift} /> EQProfileSummary.swift
            </span>
            <span>WingmanProApp.swift</span>
          </div>
          <p className={s.xcCrumbs}>
            WingmanPro <TbChevronRight /> EQ <TbChevronRight /> EQProfileSummary.swift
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
