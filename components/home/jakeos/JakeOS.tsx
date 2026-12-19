import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Slots } from "../../../lib/jakeosSlots";
import type { ReelSlot } from "../../../lib/media";
import Desktop from "./Desktop";
import { AppIcon, DOCK, noteById, SPACES, type Note } from "./data";
import type { Cue } from "./scenes/types";
import { osStore, type TourState } from "./store";
import os from "./jakeos.module.css";

/*
 * JakeOS: the home page opens on Jake's Mac. Desktop 1 is his introduction.
 * About ten seconds after the page loads his cursor zooms out to Mission
 * Control and walks through the other desktops in order: Design (Photoshop,
 * Figma), Xcode, Claude Code, Grok Bot, Grok Build, After Effects and his
 * resume in Acrobat, then loops back to the start, where the sun rises again.
 *
 * - The tour pauses when the desktop scrolls away or the tab is hidden.
 * - Any click, tap, swipe or Tab inside hands control to the visitor, who can
 *   switch desktops from the dock, the menu bar dots or Mission Control. The
 *   desktop they pick plays twice, then the tour carries on from the next one,
 *   so it never sits stuck on one screen.
 * - Performance: only the desktop in front is rendered live (one or two
 *   videos at most); the one sliding away is dropped after the slide, and
 *   Mission Control shows still thumbnails.
 * - Reduced motion: no tour, no drifting wallpaper; every desktop shows its
 *   finished state and is one click away.
 * - Desktop 1 is server-rendered; the other desktops load after first paint.
 */

type Kit = typeof import("./scenes");
type Waiter = { i: number; id: number; resolve: () => void; reject: (e: unknown) => void };
type Toast = Note & { key: number; leaving?: boolean };

const CANCEL = Symbol("tour-cancelled");
/** The tour leaves the introduction this long after the page started loading */
const FIRST_START = 10_000;
/** How long the introduction holds when the tour comes back around */
const DESK_HOLD = 7600;
/** A desktop the visitor picked plays this many times before the tour moves on */
const PICKED_PLAYS = 2;
/** The slide and zoom between desktops (jakeos.module.css .space transition) */
const SLIDE_MS = 1300;
/** How long the tour lingers in Mission Control before it picks the next desktop */
const MC_HOLD = 4600;

/** Which notification arrives (ms into each desktop) while the tour is there. */
const NOTE_PLAN: Record<number, [number, string][]> = {
  0: [[3600, "opbot"]],
  1: [[6200, "figma"]],
  2: [[7400, "xcode"]],
  3: [[5200, "claude"]],
  4: [[6000, "vercel"]],
  5: [[7000, "grokbuild"]],
  6: [[6400, "ae"]],
  7: [[5200, "acrobat"]],
};

type McTile = { mx: number; my: number; ms: number };

export default function JakeOS({
  portrait,
  reels,
  slots,
}: {
  portrait: string | null;
  reels: Partial<Record<ReelSlot, boolean>>;
  slots: Slots;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const spacesRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [kit, setKit] = useState<Kit | null>(null);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(0);
  const [overview, setOverview] = useState(false);
  const [mode, setModeState] = useState<TourState>("idle");
  const [playKey, setPlayKey] = useState(0);
  const [app, setApp] = useState(SPACES[0].app);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [heroIn, setHeroIn] = useState(true);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  /**
   * Mission Control on big screens shows the desktops themselves, as still
   * thumbnails. They are mounted ahead of time, one per idle moment, and kept
   * (posters only, no video, no running clocks), so opening it costs nothing;
   * `prep` also unhides the desktops a beat early so they are painted before
   * the zoom. Smaller screens show each desktop's app icon instead.
   */
  const [big, setBig] = useState(false);
  const [warm, setWarm] = useState(0);
  const [prep, setPrep] = useState(false);
  /**
   * Mission Control's zoom is running (opening, open, or zooming back): the
   * desktops pause their CSS animations and the glass cards drop their blur,
   * so the GPU only moves finished layers. `settling` is the zoom back alone:
   * the desktop you picked starts playing once it has landed.
   */
  const [zoom, setZoom] = useState(false);
  const [settling, setSettling] = useState(false);
  const warmRef = useRef(0);
  const bigRef = useRef(false);
  const [cursorOn, setCursorOn] = useState(false);
  const [ripple, setRipple] = useState(0);
  const [mc, setMc] = useState<McTile[]>([]);
  /** Bumps each time the tour comes back to the start, to replay the sunrise. */
  const [dawn, setDawn] = useState(0);

  const modeRef = useRef<TourState>("idle");
  const activeRef = useRef(0);
  const runId = useRef(0);
  const paused = useRef(false);
  const autoPaused = useRef(false);
  const anim = useRef<Animation | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const waiter = useRef<Waiter | null>(null);
  const toastKey = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  /** Hero on screen and tab visible: time only counts then */
  const onScreen = useRef(true);
  const overviewRef = useRef(false);
  /** Plays of the desktop the visitor picked */
  const plays = useRef(0);
  const firstRun = useRef(true);
  const runRef = useRef<(from?: number) => void>(() => {});

  const setMode = useCallback((m: TourState) => {
    modeRef.current = m;
    setModeState(m);
  }, []);

  /* ───────── Desktops ───────── */

  const prevTimer = useRef(0);
  const pickedFromMc = useRef(false);
  const go = useCallback((i: number) => {
    const a = activeRef.current;
    if (a !== i) setPrev(a);
    // Once the slide is over, the desktop that left is no longer rendered.
    window.clearTimeout(prevTimer.current);
    prevTimer.current = window.setTimeout(() => {
      setPrev(-1);
      setPrep(false);
    }, SLIDE_MS + 60);
    activeRef.current = i;
    // Picked from Mission Control: the scene starts over once the zoom lands.
    pickedFromMc.current = overviewRef.current;
    setActive(i);
    setPlayKey((k) => k + 1);
    setOverview(false);
    overviewRef.current = false;
    setApp(SPACES[i].app);
  }, []);

  /** Mount Mission Control's thumbnails (still hidden), one per idle moment. */
  const warmUp = useCallback(() => {
    if (!bigRef.current) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const step = () => {
      if (warmRef.current >= SPACES.length - 1) return;
      warmRef.current += 1;
      setWarm(warmRef.current);
      if (w.requestIdleCallback) w.requestIdleCallback(step, { timeout: 120 });
      else window.setTimeout(step, 60);
    };
    step();
  }, []);

  /** Get Mission Control ready: mount the thumbnails, and paint them. */
  const prewarm = useCallback(() => {
    if (!bigRef.current) return;
    setPrep(true);
    warmUp();
  }, [warmUp]);

  /* ───────── Cursor ───────── */

  const placeCursor = useCallback((x: number, y: number) => {
    pos.current = { x, y };
    if (cursorRef.current) cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, []);

  const stopAnim = useCallback(() => {
    const a = anim.current;
    if (!a) return;
    try {
      a.commitStyles();
      const m = cursorRef.current?.style.transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
      if (m) pos.current = { x: parseFloat(m[1]), y: parseFloat(m[2]) };
    } catch {
      /* element gone */
    }
    a.cancel();
    anim.current = null;
  }, []);

  const alive = useCallback((id: number) => {
    if (id !== runId.current) throw CANCEL;
  }, []);

  /** Pause-aware wait: time only counts while the tour is playing and the desktop is on screen. */
  const sleep = useCallback(
    (ms: number, id: number, duringOverview = false) =>
      new Promise<void>((resolve, reject) => {
        let left = ms;
        let last = performance.now();
        const tick = () => {
          if (id !== runId.current) return reject(CANCEL);
          const now = performance.now();
          if (!paused.current && onScreen.current && (duringOverview || !overviewRef.current)) left -= now - last;
          last = now;
          if (left <= 0) resolve();
          else window.setTimeout(tick, Math.min(left, 80));
        };
        window.setTimeout(tick, Math.min(ms, 80));
      }),
    [],
  );

  const point = useCallback((key: string) => {
    const root = rootRef.current;
    const el = document.querySelector<HTMLElement>(`[data-os="${key}"]`);
    if (!root || !el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    const d = root.getBoundingClientRect();
    return { x: r.left - d.left + Math.min(r.width / 2, 40), y: r.top - d.top + r.height / 2 };
  }, []);

  const bend = useRef(1);
  /** Glide along a gentle arc, the way a hand moves a mouse. */
  const glide = useCallback(
    async (to: { x: number; y: number }, id: number) => {
      const el = cursorRef.current;
      if (!el) return;
      const from = pos.current;
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      if (dist < 3) return;
      const duration = Math.min(1500, Math.max(700, 460 + dist * 0.7));
      bend.current *= -1;
      const b = Math.min(70, dist * 0.16) * bend.current;
      const cx = (from.x + to.x) / 2 + (-(to.y - from.y) / dist) * b;
      const cy = (from.y + to.y) / 2 + ((to.x - from.x) / dist) * b;
      const frames: Keyframe[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const u = 1 - t;
        frames.push({
          transform: `translate3d(${u * u * from.x + 2 * u * t * cx + t * t * to.x}px, ${u * u * from.y + 2 * u * t * cy + t * t * to.y}px, 0)`,
        });
      }
      stopAnim();
      const a = el.animate(frames, { duration, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" });
      anim.current = a;
      if (paused.current) a.pause();
      try {
        await a.finished;
      } catch {
        throw CANCEL;
      }
      pos.current = to;
      alive(id);
    },
    [alive, stopAnim],
  );

  const moveTo = useCallback(
    async (key: string, id: number) => {
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      alive(id);
      const p = point(key);
      if (!p) return;
      setCursorOn(true);
      await glide(p, id);
    },
    [alive, glide, point],
  );

  const click = useCallback(
    async (id: number) => {
      setRipple((r) => r + 1);
      // Counts in Mission Control too (a click there is what leaves it).
      await sleep(200, id, true);
    },
    [sleep],
  );

  /* ───────── Notifications ───────── */

  const notify = useCallback((n: Note) => {
    const key = ++toastKey.current;
    setToasts((list) => [...list.filter((x) => !x.leaving).slice(-1), { ...n, key }]);
    window.setTimeout(() => setToasts((l) => l.map((x) => (x.key === key ? { ...x, leaving: true } : x))), 5600);
    window.setTimeout(() => setToasts((l) => l.filter((x) => x.key !== key)), 6100);
  }, []);

  const scheduleNotes = useCallback(
    (space: number, id: number) => {
      for (const [at, nid] of NOTE_PLAN[space] ?? []) {
        (async () => {
          await sleep(at, id);
          const phoneIntro = space === 0 && window.matchMedia("(max-width: 639px)").matches;
          if (activeRef.current === space && !phoneIntro) notify(noteById(nid));
        })().catch(() => {});
      }
    },
    [notify, sleep],
  );

  /* ───────── Tour ───────── */

  const cancelRun = useCallback(() => {
    runId.current++;
    paused.current = false;
    autoPaused.current = false;
    stopAnim();
    const w = waiter.current;
    waiter.current = null;
    w?.reject(CANCEL);
  }, [stopAnim]);

  const waitScene = useCallback(
    (i: number, id: number) =>
      new Promise<void>((resolve, reject) => {
        alive(id);
        waiter.current = { i, id, resolve, reject };
      }),
    [alive],
  );

  const run = useCallback(
    async (from = 0) => {
      cancelRun();
      const id = runId.current;
      setMode("auto");
      try {
        let i = from;
        let first = from;
        for (;;) {
          if (i === 0) {
            if (activeRef.current !== 0) go(0);
            scheduleNotes(0, id);
            // The first time, leave about ten seconds after the page began loading.
            const hold = firstRun.current ? Math.max(1200, FIRST_START - performance.now()) : DESK_HOLD;
            firstRun.current = false;
            await sleep(Math.max(0, hold - 1600), id);
            prewarm();
            await sleep(Math.min(hold, 1600), id);
            await moveTo("mc", id);
            await click(id);
            setOverview(true);
            await sleep(MC_HOLD, id, true);
            await moveTo("tile-1", id);
            await click(id);
            i = 1;
          }
          for (; i < SPACES.length; i++) {
            if (activeRef.current !== i || i === first) go(i);
            scheduleNotes(i, id);
            await waitScene(i, id);
          }
          prewarm();
          await sleep(900, id);
          await moveTo("mc", id);
          await click(id);
          setOverview(true);
          await sleep(MC_HOLD, id, true);
          await moveTo("tile-0", id);
          await click(id);
          go(0);
          // Back at the start: the sun comes up over the earth again.
          setDawn((d) => d + 1);
          setCursorOn(false);
          await sleep(1400, id);
          i = 0;
          first = -1;
        }
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    },
    [cancelRun, click, go, moveTo, prewarm, scheduleNotes, setMode, sleep, waitScene],
  );

  runRef.current = run;

  const pause = useCallback(
    (auto = false) => {
      if (modeRef.current !== "auto") return;
      paused.current = true;
      autoPaused.current = auto;
      anim.current?.pause();
      setMode("paused");
    },
    [setMode],
  );

  const resume = useCallback(() => {
    if (modeRef.current !== "paused") return;
    paused.current = false;
    autoPaused.current = false;
    anim.current?.play();
    setMode("auto");
  }, [setMode]);

  /**
   * The visitor clicked, tapped or tabbed in: the tour steps aside. The desktop
   * in front plays twice (the introduction holds for two of its turns), then
   * the tour picks up again from the next desktop. Every new interaction
   * starts that count over, so it never moves on while someone is exploring.
   */
  const armPicked = useCallback(
    (i: number) => {
      plays.current = 0;
      if (i !== 0) return;
      const id = runId.current;
      (async () => {
        await sleep(DESK_HOLD * PICKED_PLAYS, id);
        if (modeRef.current === "manual" && activeRef.current === 0) runRef.current(1);
      })().catch(() => {});
    },
    [sleep],
  );

  const takeOver = useCallback(() => {
    const m = modeRef.current;
    if (m === "idle" || m === "auto" || m === "paused" || m === "manual") {
      cancelRun();
      setMode("manual");
      armPicked(activeRef.current);
    }
    setCursorOn(false);
  }, [armPicked, cancelRun, setMode]);

  const userGo = useCallback(
    (i: number) => {
      go(i);
      takeOver();
    },
    [go, takeOver],
  );

  const onTour = useCallback(() => {
    const m = modeRef.current;
    if (m === "auto") pause();
    else if (m === "paused") resume();
    else run(m === "manual" ? activeRef.current : 0);
  }, [pause, resume, run]);

  const onOverview = useCallback(() => {
    takeOver();
    const toggle = () =>
      setOverview((v) => {
        overviewRef.current = !v;
        return !v;
      });
    // Opening: unhide and paint the desktops first, then start the zoom two
    // frames later, so the first frames of the zoom don't wait on painting.
    if (!overviewRef.current && bigRef.current) {
      prewarm();
      requestAnimationFrame(() => requestAnimationFrame(toggle));
    } else {
      toggle();
    }
  }, [prewarm, takeOver]);

  /* Scenes report cues (cursor moves) and their end while the tour runs. */
  const onCue = useCallback(
    (cue: Cue) => {
      if (modeRef.current !== "auto" && modeRef.current !== "paused") return;
      const id = runId.current;
      (async () => {
        await moveTo(cue.to, id);
        if (cue.click) await click(id);
      })().catch(() => {});
    },
    [click, moveTo],
  );

  const onSceneEnd = useCallback((i: number) => {
    const w = waiter.current;
    if (w && w.i === i && w.id === runId.current) {
      waiter.current = null;
      w.resolve();
      return;
    }
    // A desktop the visitor picked: after its second play, carry on with the tour.
    if (modeRef.current === "manual" && i === activeRef.current && !overviewRef.current) {
      plays.current += 1;
      if (plays.current >= PICKED_PLAYS) {
        const id = runId.current;
        window.setTimeout(() => {
          if (id === runId.current && modeRef.current === "manual" && activeRef.current === i) {
            runRef.current((i + 1) % SPACES.length);
          }
        }, 1400);
      }
    }
  }, []);

  /* ───────── Setup ───────── */

  const wasOverview = useRef(false);
  useEffect(() => {
    overviewRef.current = overview;
    if (overview) {
      wasOverview.current = true;
      setSettling(false);
      setZoom(true);
      return;
    }
    if (!wasOverview.current) return;
    wasOverview.current = false;
    // Mission Control closed: once the zoom back is over, hide the other
    // desktops again. A desktop picked there starts playing once it lands;
    // closing without a pick just resumes the one that was in front.
    setSettling(pickedFromMc.current);
    pickedFromMc.current = false;
    const t = window.setTimeout(() => {
      setPrep(false);
      setZoom(false);
      setSettling(false);
    }, SLIDE_MS + 60);
    return () => window.clearTimeout(t);
  }, [overview]);

  // Big screens: mount the thumbnails in the background once the sunrise is
  // over, so opening Mission Control never has to build a desktop mid-zoom.
  useEffect(() => {
    if (!big) return;
    const t = window.setTimeout(warmUp, 6500);
    return () => window.clearTimeout(t);
  }, [big, warmUp]);

  useEffect(() => {
    onScreen.current = heroIn && visible;
  }, [heroIn, visible]);

  // The menu bar (in the page header) reads this state and calls these actions.
  useEffect(() => {
    osStore.set({ app, active, overview, tour: mode, heroIn });
  }, [active, app, heroIn, mode, overview]);

  useEffect(() => {
    osStore.bind({ space: userGo, overview: onOverview, tour: onTour });
    osStore.set({ ready: true });
  }, [onOverview, onTour, userGo]);

  useEffect(() => () => osStore.reset(), []);

  // The other desktops load after the page itself, as soon as the browser is
  // idle: the tour leaves the introduction about ten seconds in.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const load = () => import("./scenes").then((m) => !cancelled && setKit(m));
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = () => (w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 1500 }) : load());
    const start = () => {
      timer = window.setTimeout(idle, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  // Reduced motion, viewport and tab visibility.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    placeCursor(r.width * 0.72, r.height * 0.7);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => {
      bigRef.current = mq.matches;
      setBig(mq.matches);
    };
    onMq();
    mq.addEventListener("change", onMq);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setMode("manual");
    }
    const io = new IntersectionObserver(([e]) => setHeroIn(e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(root);
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      cancelRun();
    };
  }, [cancelRun, placeCursor, setMode]);

  // Start the tour when the desktops are ready and on screen; pause when they leave.
  useEffect(() => {
    if (!kit || reduced) return;
    const onScreen = heroIn && visible;
    if (modeRef.current === "idle" && onScreen) {
      const t = window.setTimeout(() => modeRef.current === "idle" && run(0), 200);
      return () => window.clearTimeout(t);
    }
    if (!onScreen && modeRef.current === "auto") pause(true);
    if (onScreen && modeRef.current === "paused" && autoPaused.current) resume();
  }, [heroIn, kit, pause, reduced, resume, run, visible]);

  // Mission Control layout: every desktop scaled into a grid.
  useEffect(() => {
    const el = spacesRef.current;
    if (!el) return;
    const calc = () => {
      const side = 0;
      const W = el.clientWidth - side;
      const H = el.clientHeight;
      const n = SPACES.length;
      const tall = W < H * 0.95;
      const cols = tall ? 2 : 4;
      const rows = Math.ceil(n / cols);
      const gap = tall ? 16 : 30;
      const label = tall ? 24 : 30;
      const full = el.clientWidth;
      const ms = Math.min((W - gap * (cols + 1)) / cols / full, (H - gap * (rows + 1) - label * rows) / rows / H);
      const tw = full * ms;
      const th = H * ms;
      setMc(
        SPACES.map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          return {
            mx: (c - (cols - 1) / 2) * (tw + gap) + side / 2,
            my: (r - (rows - 1) / 2) * (th + gap + label) - label / 2,
            ms,
          };
        }),
      );
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Escape leaves Mission Control.
  useEffect(() => {
    if (!overview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOverview(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overview]);

  const tourOn = mode === "auto" || mode === "paused";
  // Mission Control freezes the desktops (the tour's own visit there is brief).
  const running = heroIn && visible && mode !== "paused" && !overview && !settling;

  return (
    <section
      ref={rootRef}
      className={os.root}
      aria-labelledby="hero-title"
      data-overview={overview ? "" : undefined}
      data-prep={prep || overview ? "" : undefined}
      data-zoom={zoom || overview ? "" : undefined}
      data-reduced={reduced ? "" : undefined}
    >
      <Wallpaper key={dawn} />

      <div className={os.menuSpace} aria-hidden />

      <div className={os.screen}>
        <nav className={os.dock} aria-label="Dock" onPointerDown={takeOver}>
          <ul>
            {DOCK.map((d) => {
              const on = d.space !== undefined && d.space === active && !overview;
              const content = (
                <>
                  <span className={os.dockIcon} aria-hidden>
                    <AppIcon app={d.id} />
                  </span>
                  <span className={os.dockTip} aria-hidden>
                    {d.label}
                  </span>
                </>
              );
              return (
                <li
                  key={d.id}
                  className={os.dockItem}
                  data-compact={d.compact ? "" : undefined}
                  data-divider={d.divider ? "" : undefined}
                >
                  {d.href ? (
                    <a
                      href={d.href}
                      className={os.dockBtn}
                      aria-label={d.external ? `${d.label} (opens in a new tab)` : d.label}
                      target={d.external ? "_blank" : undefined}
                      rel={d.external ? "noopener noreferrer" : undefined}
                    >
                      {content}
                    </a>
                  ) : (
                    <button
                      type="button"
                      className={os.dockBtn}
                      data-on={on ? "" : undefined}
                      aria-label={`${d.label}: show the ${SPACES[d.space ?? 0].name} desktop`}
                      onClick={() => userGo(d.space ?? 0)}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          ref={spacesRef}
          className={os.spaces}
          onPointerDown={(e) => {
            takeOver();
            if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s || overview) return;
            const dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) {
              const next = Math.min(SPACES.length - 1, Math.max(0, activeRef.current + (dx < 0 ? 1 : -1)));
              if (next !== activeRef.current) userGo(next);
            }
          }}
          onFocusCapture={(e) => {
            const target = e.target as HTMLElement;
            if (!target.matches(":focus-visible")) return;
            takeOver();
            // Tabbing into the introduction while another desktop shows: bring it back.
            if (activeRef.current !== 0 && target.closest("[data-space='desktop']")) go(0);
          }}
        >
          {SPACES.map((s, i) => {
            const offset = i === active ? 0 : i < active ? -1 : 1;
            const moving = i === active || i === prev;
            const tile = mc[i];
            return (
              <div
                key={s.id}
                className={os.space}
                data-space={s.id}
                data-active={i === active ? "" : undefined}
                data-hidden={!overview && !moving && !prep ? "" : undefined}
                aria-hidden={i === 0 ? undefined : true}
                style={
                  {
                    "--o": offset,
                    "--mx": `${tile?.mx ?? 0}px`,
                    "--my": `${tile?.my ?? 0}px`,
                    "--ms": tile?.ms ?? 0.3,
                  } as React.CSSProperties
                }
              >
                <div className={os.spaceInner}>
                  {i === 0 ? (
                    <Desktop key={dawn} portrait={portrait} />
                  ) : overview && !moving && !(big && kit && i <= warm) ? (
                    <span className={os.mcIcon} aria-hidden>
                      <AppIcon app={s.icon} />
                    </span>
                  ) : kit ? (
                    <kit.SceneHost
                      id={s.id}
                      active={i === active}
                      shown={moving || (big && i <= warm)}
                      playKey={playKey}
                      running={running}
                      tour={tourOn}
                      reduced={reduced}
                      reels={reels}
                      slots={slots}
                      onCue={onCue}
                      onEnd={() => onSceneEnd(i)}
                      onApp={setApp}
                      hold={settling}
                    />
                  ) : null}
                </div>
                <span className={os.spaceLabel} aria-hidden>
                  {s.name}
                </span>
              </div>
            );
          })}

          {overview ? (
            <div className={os.mcHits}>
              {SPACES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className={os.mcHit}
                  data-os={`tile-${i}`}
                  data-current={i === active ? "" : undefined}
                  style={
                    {
                      "--mx": `${mc[i]?.mx ?? 0}px`,
                      "--my": `${mc[i]?.my ?? 0}px`,
                      "--ms": mc[i]?.ms ?? 0.3,
                    } as React.CSSProperties
                  }
                  onClick={() => userGo(i)}
                  aria-label={`Open the ${s.name} desktop`}
                />
              ))}
            </div>
          ) : null}
        </div>

        <ol className={os.toasts} aria-hidden>
          {toasts.map((n) => (
            <li key={n.key} className={os.toast} data-leaving={n.leaving ? "" : undefined}>
              <button type="button" tabIndex={-1} onClick={() => userGo(n.space)}>
                <span className={os.toastIcon}>
                  <AppIcon app={n.app} />
                </span>
                <span className={os.toastText}>
                  <span className={os.toastApp}>
                    {n.appName}
                    <span>now</span>
                  </span>
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

      </div>

      <div ref={cursorRef} className={os.cursor} data-on={cursorOn && tourOn ? "" : undefined} aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M5 3.2v15.9l4.3-4.1 2.9 6.4 2.7-1.2-2.9-6.3 6-.4z"
            fill="#fff"
            stroke="#0b0b1a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        <span className={os.cursorTag}>Jake</span>
        {ripple ? <span key={ripple} className={os.ripple} /> : null}
      </div>
    </section>
  );
}

/* ───────────────────────── Wallpaper ─────────────────────────
   The earth from orbit at sunrise: black space, stars, the planet's curve and
   a sun burst over the limb. On load the sun climbs over the horizon and
   daylight spreads across the earth; then the rays shimmer and (on big
   screens) the rays drift. Images rendered by scripts/render-earth.py
   (public/jakeos/wall), 1920 and 3840 (4K) wide; animated with CSS only. */

const WALL = "/jakeos/wall";
const wallSet = (name: string) => `${WALL}/${name}-1920.webp 1920w, ${WALL}/${name}-3840.webp 3840w`;
const WALL_SIZES = "(max-aspect-ratio: 16/10) 160vh, 100vw";

function Wallpaper() {
  return (
    <div className={os.wall} aria-hidden>
      <span className={os.stars} />
      <div className={os.stage}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={os.rays}
          src={`${WALL}/rays-1920.webp`}
          srcSet={wallSet("rays")}
          sizes={WALL_SIZES}
          alt=""
          width={1920}
          height={1200}
          decoding="async"
        />
        <span className={os.sunGlow} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={os.earth}
          src={`${WALL}/earth-night-1920.webp`}
          srcSet={wallSet("earth-night")}
          sizes={WALL_SIZES}
          alt=""
          width={1920}
          height={1200}
          decoding="async"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={`${os.earth} ${os.earthLit}`}
          src={`${WALL}/earth-lit-1920.webp`}
          srcSet={wallSet("earth-lit")}
          sizes={WALL_SIZES}
          alt=""
          width={1920}
          height={1200}
          decoding="async"
        />
        <span className={os.sun} />
        <span className={os.flare} />
      </div>
    </div>
  );
}
