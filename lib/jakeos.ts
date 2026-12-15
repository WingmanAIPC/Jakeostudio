/**
 * JakeOS — the landing walkthrough.
 *
 * A ~28 second, auto-playing "operating system" tour: boot, a hello with the
 * portrait, then three work chapters (web, iOS, design) where an agent cursor
 * drives a tool window that cleans up into the finished outcome, then every
 * desktop side by side, then the outro.
 *
 * Everything that moves is a window with a pose per scene (x, y, scale,
 * opacity) on a fixed virtual stage, so the choreography is exact at any
 * viewport size: the stage is scaled to fit. Landscape and portrait each have
 * their own stage and poses.
 *
 * Asset slots marked PLACEHOLDER / INTERIM are meant to be replaced with
 * exports from Jake's MacBook (see the JakeOS storyboard doc).
 */

/* ───────────────────────── Asset slots ───────────────────────── */

export const JAKEOS_ASSETS = {
  /**
   * PLACEHOLDER — no headshot exists in the repo yet.
   * Drop a 1600×2000 (4:5) JPG at public/jakeos/headshot.jpg and set this to
   * "/jakeos/headshot.jpg". While null, a monogram placeholder renders.
   */
  headshot: null as string | null,

  /**
   * Current local Wingman 2.5 (2) build, captured in the iOS Simulator
   * (iPhone 18 Pro, 1206×2622, status bar 9:41) via the app's Design Lab, so
   * every screen shows sample data only. Full set of stills and recordings:
   * wingman-portfolio-captures/ in the local Jakeostudio folder.
   */
  wingman: {
    splash: "/jakeos/wingman/splash.jpg",
    screens: [
      "/jakeos/wingman/home.jpg",
      "/jakeos/wingman/eq-profile.jpg",
      "/jakeos/wingman/chat-reply.jpg",
    ],
    /** Set true once the files above are current-build captures */
    current: true,
  },

  /** Web outcome (real, from lib/showcase.ts) */
  web: {
    hero: "/showcase/513-inspections-thumb.jpg",
    url: "513-home-inspections.vercel.app",
    tabs: ["513 Home Inspections", "JGMMA Owner", "Operator Labs", "CM Chicken"],
  },

  /** Design outcome (real, from /public/archive) */
  design: {
    hero: "/archive/out-of-sync.jpg",
    artboards: [
      { label: "Bionic Kid", src: "/archive/bionic-kid.jpg" },
      { label: "Lando Norris", src: "/archive/lando-norris.jpg" },
      { label: "Crystal Strawberry", src: "/archive/crystal-strawberry.jpg" },
      { label: "Playboi Carti", src: "/archive/playboi-carti.jpg" },
      { label: "Out of Sync", src: "/archive/out-of-sync.jpg" },
    ],
  },
} as const;

/* ───────────────────────── Timeline ───────────────────────── */

export type SceneId =
  | "boot"
  | "hello"
  | "desktop"
  | "webTool"
  | "webOut"
  | "appTool"
  | "appOut"
  | "designTool"
  | "designOut"
  | "spaces"
  | "outro";

export type Scene = {
  id: SceneId;
  /** Start, in ms from the top of the tour */
  at: number;
  /** What the agent prompt bar says during this scene */
  prompt?: string;
  /** Top-left chapter chip */
  chapter?: string;
  /** Bottom-left outcome caption */
  caption?: { title: string; sub: string };
};

export const SCENES: Scene[] = [
  { id: "boot", at: 0 },
  { id: "hello", at: 2600 },
  { id: "desktop", at: 7200, prompt: "Show them how Jake works." },
  {
    id: "webTool",
    at: 9400,
    prompt: "Build the inspector's website.",
    chapter: "01 / WEB",
  },
  {
    id: "webOut",
    at: 12000,
    prompt: "Ship it.",
    chapter: "01 / WEB",
    caption: { title: "513 HOME INSPECTIONS", sub: "Website + operations hub" },
  },
  {
    id: "appTool",
    at: 14400,
    prompt: "Run Wingman in the simulator.",
    chapter: "02 / iOS",
  },
  {
    id: "appOut",
    at: 16800,
    prompt: "Build succeeded.",
    chapter: "02 / iOS",
    caption: { title: "WINGMAN", sub: "EQ coach for iPhone. SwiftUI." },
  },
  {
    id: "designTool",
    at: 19600,
    prompt: "Pull up the poster work.",
    chapter: "03 / DESIGN",
  },
  {
    id: "designOut",
    at: 22000,
    prompt: "AirDrop it to my phone.",
    chapter: "03 / DESIGN",
    caption: {
      title: "OUT OF SYNC",
      sub: "Adobe ACA US National Champion, 2021",
    },
  },
  {
    id: "spaces",
    at: 24600,
    prompt: "All of it, side by side.",
    chapter: "04 / ALL",
  },
  { id: "outro", at: 26800 },
];

/** Tour length; after this the stage rests on the outro. */
export const JAKEOS_TOTAL_MS = 28400;

export const OUTRO_INDEX = SCENES.length - 1;

/** Progress-rail chapters (index into SCENES) */
export const RAIL: { label: string; scene: number }[] = [
  { label: "Hello", scene: 1 },
  { label: "Web", scene: 3 },
  { label: "iOS", scene: 5 },
  { label: "Design", scene: 7 },
  { label: "All", scene: 9 },
];

export function sceneIndexAt(ms: number): number {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (ms >= SCENES[k].at) i = k;
  return i;
}

/* ───────────────────────── Stages & poses ───────────────────────── */

export type Layout = "land" | "port";

export const STAGE: Record<Layout, { w: number; h: number }> = {
  land: { w: 1440, h: 900 },
  port: { w: 430, h: 880 },
};

export type WinId =
  | "menubar"
  | "dock"
  | "prompt"
  | "photo"
  | "bubbles"
  | "terminal"
  | "browser"
  | "xcode"
  | "phone"
  | "canvas"
  | "poster"
  | "airdrop"
  | "spaces"
  | "outro";

/** x, y (top-left on the virtual stage), scale, opacity (default 1) */
export type Pose = [number, number, number, number?];

type PoseTable = Partial<Record<SceneId, Partial<Record<WinId, Pose>>>>;

/** Dock icon centres (landscape) — minimised windows fly here */
const DOCK_Y = 838;
const dockX = (i: number) => 464 + i * 64;

const LAND: PoseTable = {
  boot: {},
  hello: {
    photo: [270, 190, 1],
    bubbles: [720, 250, 1],
  },
  desktop: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    photo: [1392, 6, 0.065, 0],
  },
  webTool: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    terminal: [400, 170, 1],
  },
  webOut: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    terminal: [dockX(1), DOCK_Y, 0.05, 0],
    browser: [200, 96, 1],
  },
  appTool: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    browser: [240, 130, 0.94, 0],
    xcode: [230, 190, 1],
    phone: [1000, 130, 0.9],
  },
  appOut: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    xcode: [dockX(3), DOCK_Y, 0.05, 0],
    phone: [570, 84, 1],
  },
  designTool: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    phone: [600, 120, 0.94, 0],
    canvas: [220, 110, 1],
  },
  designOut: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    canvas: [dockX(4), DOCK_Y, 0.05, 0],
    poster: [510, 92, 1],
    phone: [1050, 200, 0.62],
    airdrop: [1050, 56, 1],
  },
  spaces: {
    menubar: [0, 0, 1],
    dock: [410, 822, 1],
    prompt: [420, 740, 1],
    spaces: [0, 0, 1],
    browser: [62, 330, 0.38],
    phone: [640, 280, 0.5],
    poster: [1070, 280, 0.52],
  },
  outro: {
    photo: [250, 200, 1],
    outro: [720, 240, 1],
  },
};

const PORT: PoseTable = {
  boot: {},
  hello: {
    photo: [65, 90, 0.79],
    bubbles: [15, 490, 0.77],
  },
  desktop: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    photo: [392, 8, 0.05, 0],
  },
  webTool: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    terminal: [15, 180, 0.625],
  },
  webOut: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    terminal: [120, 880, 0.05, 0],
    browser: [15, 250, 0.385],
  },
  appTool: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    browser: [15, 250, 0.36, 0],
    xcode: [15, 170, 0.6],
    phone: [155, 470, 0.4],
  },
  appOut: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    xcode: [160, 880, 0.05, 0],
    phone: [74, 100, 0.94],
  },
  designTool: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    phone: [74, 100, 0.9, 0],
    canvas: [15, 250, 0.4],
  },
  designOut: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    canvas: [200, 880, 0.05, 0],
    poster: [64, 150, 0.72],
    airdrop: [45, 50, 0.95],
  },
  spaces: {
    menubar: [0, 0, 1],
    prompt: [15, 760, 0.667],
    spaces: [0, 0, 1],
    browser: [64, 120, 0.29],
    phone: [164, 350, 0.34],
    poster: [152, 610, 0.3],
  },
  outro: {
    photo: [115, 80, 0.52],
    outro: [15, 380, 0.625],
  },
};

const TABLES: Record<Layout, PoseTable> = { land: LAND, port: PORT };

/**
 * Pose for a window in a scene. A window that isn't listed for the scene
 * stays where it last was (or where it's about to appear) and fades out,
 * drifting slightly, so entrances and exits never jump.
 */
export function poseFor(layout: Layout, scene: number, win: WinId): Pose {
  const table = TABLES[layout];
  const here = table[SCENES[scene].id]?.[win];
  if (here) return here;
  let near: Pose | undefined;
  for (let k = scene - 1; k >= 0 && !near; k--) near = table[SCENES[k].id]?.[win];
  for (let k = scene + 1; k < SCENES.length && !near; k++)
    near = table[SCENES[k].id]?.[win];
  const [x, y, s] = near ?? [0, 0, 1];
  return [x, y + 24, s * 0.97, 0];
}

/** Agent cursor target per scene; `click` fires a ripple once it lands. */
type CursorCue = { x: number; y: number; click?: boolean; hidden?: boolean };

const CURSOR: Record<Layout, Partial<Record<SceneId, CursorCue>>> = {
  land: {
    boot: { x: 1500, y: 960, hidden: true },
    hello: { x: 1500, y: 960, hidden: true },
    desktop: { x: 700, y: 768, click: true },
    webTool: { x: 980, y: 300 },
    webOut: { x: 705, y: 120, click: true },
    appTool: { x: 296, y: 212, click: true },
    appOut: { x: 720, y: 430, click: true },
    designTool: { x: 1106, y: 440, click: true },
    designOut: { x: 1330, y: 92, click: true },
    spaces: { x: 715, y: 250 },
    outro: { x: 1500, y: 960, hidden: true },
  },
  port: {
    boot: { x: 460, y: 940, hidden: true },
    hello: { x: 460, y: 940, hidden: true },
    desktop: { x: 215, y: 778, click: true },
    webTool: { x: 330, y: 260 },
    webOut: { x: 215, y: 262, click: true },
    appTool: { x: 51, y: 182, click: true },
    appOut: { x: 215, y: 400, click: true },
    designTool: { x: 369, y: 382, click: true },
    designOut: { x: 340, y: 82, click: true },
    spaces: { x: 215, y: 330 },
    outro: { x: 460, y: 940, hidden: true },
  },
};

export function cursorFor(layout: Layout, scene: number): CursorCue {
  return CURSOR[layout][SCENES[scene].id] ?? { x: 0, y: 0, hidden: true };
}
