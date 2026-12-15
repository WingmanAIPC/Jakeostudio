/**
 * JakeOS — the landing walkthrough.
 *
 * A ~2.5 minute "operating system" tour that loops: boot, a login screen with
 * Jake's photo, a hello, then six chapters (web, software, iOS, design,
 * motion, everything side by side) where an agent cursor drives a tool that
 * cleans up into the finished work, then the outro, then it starts over.
 *
 * Everything that moves is a window with a pose per scene (x, y, scale,
 * opacity) on a fixed virtual stage, so the choreography is exact at any
 * viewport size: the stage is scaled to fit. Landscape and portrait each have
 * their own stage and poses.
 */

/* ───────────────────────── Asset slots ───────────────────────── */

export const JAKEOS_ASSETS = {
  /** 4:5 portrait for the hello scene (from Jake's Dec 15 photo) */
  headshot: "/jakeos/headshot.jpg" as string | null,
  /** Square crop of the same photo: login screen + menu bar */
  avatar: "/jakeos/avatar.jpg" as string | null,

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

  /**
   * Browser pages. `video` is a scroll recording of the live site, made for the
   * 1040×548 page area (1280×674, no audio). `src` is the still fallback.
   * JGMMA's admin needs a member sign-in, so its clip is cut from the existing
   * sample-data promo rather than recorded live.
   */
  sites: {
    inspections: {
      tab: "513 Home Inspections",
      url: "513-home-inspections.vercel.app",
      src: "/showcase/513-inspections-thumb.jpg",
      video: "/jakeos/sites/inspections.mp4",
      poster: "/jakeos/sites/inspections-poster.jpg",
      loop: false,
    },
    safi: {
      tab: "Safi Wine Bar",
      url: "safi-remodel.vercel.app",
      src: "/showcase/safi-thumb.jpg",
      video: "/jakeos/sites/safi.mp4",
      poster: "/jakeos/sites/safi-poster.jpg",
      loop: false,
    },
    biro: {
      tab: "Biro Sales",
      url: "birolabels.com",
      src: "/showcase/biro-storefront-thumb.jpg",
      video: "/jakeos/sites/biro.mp4",
      poster: "/jakeos/sites/biro-poster.jpg",
      loop: false,
    },
    chicken: {
      tab: "CM Chicken",
      url: "cm-chicken-eta.vercel.app",
      src: "/showcase/cm-chicken-thumb.jpg",
      video: "/jakeos/sites/chicken.mp4",
      poster: "/jakeos/sites/chicken-poster.jpg",
      loop: false,
    },
    jgmma: {
      tab: "JGMMA Admin",
      url: "jgmma-web.vercel.app/admin",
      src: "/showcase/jgmma-thumb.jpg",
      video: "/jakeos/sites/jgmma.mp4",
      poster: "/jakeos/sites/jgmma-poster.jpg",
      loop: true,
    },
  },

  /** Remote-control chapter: scroll recording of the live JSI site */
  remote: {
    src: "/showcase/jsi-cabinetry-thumb.jpg",
    video: "/jakeos/sites/jsi.mp4",
    poster: "/jakeos/sites/jsi-poster.jpg",
  },

  /** Motion chapter */
  motion: {
    still: "/showcase/operator-labs-thumb.jpg",
    poster: "/showcase/operator-labs-poster.jpg",
    video: "/showcase/operator-labs-720.mp4",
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
  | "login"
  | "hello"
  | "desktop"
  | "webTool"
  | "webOut"
  | "webTabs"
  | "dashTool"
  | "dashOut"
  | "remote"
  | "appTool"
  | "appOut"
  | "appNotes"
  | "designTool"
  | "designOut"
  | "motionTool"
  | "motionOut"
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

const WEB = "01 / WEB";
const SOFT = "02 / SOFTWARE";
const IOS = "03 / iOS";
const DESIGN = "04 / DESIGN";
const MOTION = "05 / MOTION";

const WINGMAN_CAPTION = { title: "WINGMAN 2.5", sub: "EQ coach for iPhone. SwiftUI." };

export const SCENES: Scene[] = [
  { id: "boot", at: 0 },
  { id: "login", at: 3000 },
  { id: "hello", at: 12500 },
  { id: "desktop", at: 21000, prompt: "Show them how Jake works." },
  { id: "webTool", at: 26000, prompt: "Build the inspector's website.", chapter: WEB },
  {
    id: "webOut",
    at: 34000,
    prompt: "Ship it.",
    chapter: WEB,
    caption: { title: "513 HOME INSPECTIONS", sub: "Website + operations hub" },
  },
  {
    id: "webTabs",
    at: 42000,
    prompt: "Open the other client sites.",
    chapter: WEB,
    caption: { title: "CLIENT SITES", sub: "Safi Wine Bar · Biro Sales · CM Chicken" },
  },
  { id: "dashTool", at: 51000, prompt: "Build JGMMA's front desk.", chapter: SOFT },
  {
    id: "dashOut",
    at: 59000,
    prompt: "Open the admin dashboard.",
    chapter: SOFT,
    caption: { title: "JGMMA", sub: "Member app + admin dashboard" },
  },
  {
    id: "remote",
    at: 67000,
    prompt: "Pull up JSI's rep app on the studio Mac.",
    chapter: SOFT,
    caption: { title: "JSI CABINETRY", sub: "Rep app + manager dashboard" },
  },
  { id: "appTool", at: 76000, prompt: "Run Wingman in the simulator.", chapter: IOS },
  { id: "appOut", at: 85000, prompt: "Walk through the new build.", chapter: IOS, caption: WINGMAN_CAPTION },
  { id: "appNotes", at: 95000, prompt: "Draft the release notes.", chapter: IOS, caption: WINGMAN_CAPTION },
  { id: "designTool", at: 102000, prompt: "Pull up the poster work.", chapter: DESIGN },
  {
    id: "designOut",
    at: 110000,
    prompt: "AirDrop it to my phone.",
    chapter: DESIGN,
    caption: { title: "OUT OF SYNC", sub: "Adobe ACA US National Champion, 2021" },
  },
  { id: "motionTool", at: 119000, prompt: "Render the Operator Labs spot.", chapter: MOTION },
  {
    id: "motionOut",
    at: 128000,
    prompt: "Play it back.",
    chapter: MOTION,
    caption: { title: "OPERATOR LABS", sub: "Brand + launch commercial" },
  },
  { id: "spaces", at: 137000, prompt: "All of it, side by side.", chapter: "06 / ALL" },
  { id: "outro", at: 146000 },
];

/** Tour length; after this it starts over from the boot. */
export const JAKEOS_TOTAL_MS = 158000;

export const OUTRO_INDEX = SCENES.length - 1;

export const sceneIndex = (id: SceneId) => SCENES.findIndex((s) => s.id === id);

/** Progress-rail chapters (index into SCENES) */
export const RAIL: { label: string; scene: number }[] = [
  { label: "Hi", scene: sceneIndex("login") },
  { label: "Web", scene: sceneIndex("webTool") },
  { label: "Software", scene: sceneIndex("dashTool") },
  { label: "iOS", scene: sceneIndex("appTool") },
  { label: "Design", scene: sceneIndex("designTool") },
  { label: "Motion", scene: sceneIndex("motionTool") },
  { label: "All", scene: sceneIndex("spaces") },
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
  | "grok"
  | "remote"
  | "xcode"
  | "phone"
  | "duet"
  | "canvas"
  | "poster"
  | "airdrop"
  | "ae"
  | "player"
  | "spaces"
  | "outro";

/** x, y (top-left on the virtual stage), scale, opacity (default 1) */
export type Pose = [number, number, number, number?];

type PoseTable = Partial<Record<SceneId, Partial<Record<WinId, Pose>>>>;

/** Dock icon centres (landscape) — minimised windows fly here */
const DOCK_Y = 838;
const dockX = (i: number) => 464 + i * 64;
const toDock = (i: number): Pose => [dockX(i), DOCK_Y, 0.05, 0];

/** Menu bar, dock and prompt bar: on screen for every desktop scene */
const L: Partial<Record<WinId, Pose>> = {
  menubar: [0, 0, 1],
  dock: [410, 822, 1],
  prompt: [420, 740, 1],
};

const LAND: PoseTable = {
  boot: {},
  login: {},
  hello: { photo: [270, 190, 1], bubbles: [720, 250, 1] },
  desktop: { ...L, photo: [1392, 6, 0.065, 0] },
  webTool: { ...L, terminal: [400, 170, 1] },
  webOut: { ...L, terminal: toDock(1), browser: [200, 96, 1] },
  webTabs: { ...L, browser: [200, 96, 1] },
  dashTool: { ...L, browser: [240, 130, 0.94, 0], grok: [400, 150, 1] },
  dashOut: { ...L, grok: toDock(2), browser: [200, 96, 1] },
  remote: { ...L, browser: [160, 70, 0.92, 0], remote: [220, 110, 1] },
  appTool: { ...L, remote: toDock(8), xcode: [230, 190, 1], phone: [1000, 130, 0.9] },
  appOut: { ...L, xcode: toDock(3), phone: [570, 84, 1] },
  appNotes: { ...L, phone: [380, 84, 1], duet: [760, 150, 1] },
  designTool: { ...L, phone: [420, 120, 0.94, 0], duet: toDock(7), canvas: [220, 110, 1] },
  designOut: {
    ...L,
    canvas: toDock(4),
    poster: [510, 92, 1],
    phone: [1050, 200, 0.62],
    airdrop: [1050, 56, 1],
  },
  motionTool: { ...L, poster: [510, 120, 0.94, 0], ae: [200, 96, 1] },
  motionOut: { ...L, ae: toDock(6), player: [220, 110, 1] },
  spaces: {
    ...L,
    spaces: [0, 0, 1],
    browser: [24, 330, 0.3],
    phone: [477, 290, 0.42],
    poster: [808, 290, 0.44],
    player: [1105, 330, 0.31],
  },
  outro: { photo: [250, 200, 1], outro: [720, 240, 1] },
};

const P: Partial<Record<WinId, Pose>> = {
  menubar: [0, 0, 1],
  prompt: [15, 760, 0.667],
};
const offPort = (x: number): Pose => [x, 880, 0.05, 0];

const PORT: PoseTable = {
  boot: {},
  login: {},
  hello: { photo: [65, 90, 0.79], bubbles: [15, 490, 0.77] },
  desktop: { ...P, photo: [392, 8, 0.05, 0] },
  webTool: { ...P, terminal: [15, 180, 0.625] },
  webOut: { ...P, terminal: offPort(120), browser: [15, 250, 0.385] },
  webTabs: { ...P, browser: [15, 250, 0.385] },
  dashTool: { ...P, browser: [15, 250, 0.36, 0], grok: [15, 200, 0.625] },
  dashOut: { ...P, grok: offPort(100), browser: [15, 250, 0.385] },
  remote: { ...P, browser: [15, 250, 0.36, 0], remote: [15, 250, 0.4] },
  appTool: { ...P, remote: offPort(380), xcode: [15, 170, 0.6], phone: [155, 470, 0.4] },
  appOut: { ...P, xcode: offPort(160), phone: [74, 100, 0.94] },
  appNotes: { ...P, phone: [15, 150, 0.58], duet: [205, 190, 0.5] },
  designTool: { ...P, phone: [15, 150, 0.55, 0], duet: offPort(300), canvas: [15, 250, 0.4] },
  designOut: {
    ...P,
    canvas: offPort(200),
    poster: [64, 150, 0.72],
    airdrop: [45, 50, 0.95],
  },
  motionTool: { ...P, poster: [64, 170, 0.68, 0], ae: [15, 240, 0.385] },
  motionOut: { ...P, ae: offPort(300), player: [15, 250, 0.4] },
  spaces: {
    ...P,
    spaces: [0, 0, 1],
    browser: [80, 120, 0.26],
    phone: [70, 345, 0.3],
    poster: [220, 345, 0.3],
    player: [90, 612, 0.25],
  },
  outro: { photo: [115, 80, 0.52], outro: [15, 380, 0.625] },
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
    login: { x: 760, y: 590, click: true },
    hello: { x: 1500, y: 960, hidden: true },
    desktop: { x: 700, y: 768, click: true },
    webTool: { x: 980, y: 300 },
    webOut: { x: 705, y: 120, click: true },
    webTabs: { x: 560, y: 120, click: true },
    dashTool: { x: 992, y: 584, click: true },
    dashOut: { x: 700, y: 400, click: true },
    remote: { x: 720, y: 420 },
    appTool: { x: 296, y: 212, click: true },
    appOut: { x: 720, y: 430, click: true },
    appNotes: { x: 1130, y: 612, click: true },
    designTool: { x: 1106, y: 440, click: true },
    designOut: { x: 1330, y: 92, click: true },
    motionTool: { x: 1170, y: 116, click: true },
    motionOut: { x: 720, y: 390, click: true },
    spaces: { x: 715, y: 250 },
    outro: { x: 1500, y: 960, hidden: true },
  },
  port: {
    boot: { x: 460, y: 940, hidden: true },
    login: { x: 240, y: 575, click: true },
    hello: { x: 460, y: 940, hidden: true },
    desktop: { x: 215, y: 778, click: true },
    webTool: { x: 330, y: 260 },
    webOut: { x: 215, y: 262, click: true },
    webTabs: { x: 150, y: 262, click: true },
    dashTool: { x: 382, y: 474, click: true },
    dashOut: { x: 215, y: 370, click: true },
    remote: { x: 215, y: 370 },
    appTool: { x: 51, y: 182, click: true },
    appOut: { x: 215, y: 400, click: true },
    appNotes: { x: 400, y: 410, click: true },
    designTool: { x: 369, y: 382, click: true },
    designOut: { x: 340, y: 82, click: true },
    motionTool: { x: 393, y: 248, click: true },
    motionOut: { x: 215, y: 370, click: true },
    spaces: { x: 215, y: 330 },
    outro: { x: 460, y: 940, hidden: true },
  },
};

export function cursorFor(layout: Layout, scene: number): CursorCue {
  return CURSOR[layout][SCENES[scene].id] ?? { x: 0, y: 0, hidden: true };
}
