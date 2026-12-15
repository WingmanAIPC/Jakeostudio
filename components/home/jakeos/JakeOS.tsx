import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TbArrowDown, TbRefresh } from "react-icons/tb";
import type { ReelSlot } from "../../../lib/media";
import { ArrowRight } from "../../site/ui";
import Desktop from "./Desktop";
import { DOCK, noteById, SPACES, type Note } from "./data";
import type { Cue } from "./scenes/types";
import { osStore, type TourState } from "./store";
import os from "./jakeos.module.css";

/*
 * JakeOS: the home page opens on Jake's Mac. Desktop 1 is his introduction.
 * After a few seconds his cursor zooms out to Mission Control and walks
 * through the other desktops, where his apps and agents work in parallel:
 * sketching and assets, Claude, the Grok Bot agent team, Xcode and Cursor.
 *
 * - The tour pauses when the desktop scrolls away or the tab is hidden.
 * - Any click, tap, swipe or Tab inside hands control to the visitor, who can
 *   switch desktops from the dock, the menu bar dots or Mission Control.
 * - Reduced motion: no tour, no drifting wallpaper; every desktop shows its
 *   finished state and is one click away.
 * - Desktop 1 is server-rendered; the other desktops load after first paint.
 */

type Kit = typeof import("./scenes");
type Waiter = { i: number; id: number; resolve: () => void; reject: (e: unknown) => void };
type Toast = Note & { key: number; leaving?: boolean };

const CANCEL = Symbol("tour-cancelled");
/** How long the introduction holds before the tour moves on */
const DESK_HOLD = 6400;

/** Which notification arrives (ms into each desktop) while the tour is there. */
const NOTE_PLAN: Record<number, [number, string][]> = {
  0: [
    [1300, "builda"],
    [3900, "xcode"],
  ],
  1: [[5200, "claude"]],
  2: [[3800, "randy"]],
  3: [[3200, "cursor"]],
  4: [[3000, "vercel"]],
  5: [[3400, "premiere"]],
};

type McTile = { mx: number; my: number; ms: number };

export default function JakeOS({
  portrait,
  reels,
}: {
  portrait: string | null;
  reels: Partial<Record<ReelSlot, boolean>>;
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
  const [cursorOn, setCursorOn] = useState(false);
  const [ripple, setRipple] = useState(0);
  const [mc, setMc] = useState<McTile[]>([]);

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

  const setMode = useCallback((m: TourState) => {
    modeRef.current = m;
    setModeState(m);
  }, []);

  /* ───────── Desktops ───────── */

  const go = useCallback((i: number) => {
    const a = activeRef.current;
    if (a !== i) setPrev(a);
    activeRef.current = i;
    setActive(i);
    setPlayKey((k) => k + 1);
    setOverview(false);
    setApp(SPACES[i].app);
  }, []);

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

  /** Pause-aware wait: time only counts while the tour is playing. */
  const sleep = useCallback(
    (ms: number, id: number) =>
      new Promise<void>((resolve, reject) => {
        let left = ms;
        let last = performance.now();
        const tick = () => {
          if (id !== runId.current) return reject(CANCEL);
          const now = performance.now();
          if (!paused.current) left -= now - last;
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
      await sleep(200, id);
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
        if (i === 0) {
          if (activeRef.current !== 0) go(0);
          scheduleNotes(0, id);
          await sleep(DESK_HOLD, id);
          await moveTo("mc", id);
          await click(id);
          setOverview(true);
          await sleep(2300, id);
          await moveTo("tile-1", id);
          await click(id);
          i = 1;
        }
        for (; i < SPACES.length; i++) {
          if (activeRef.current !== i || i === from) go(i);
          scheduleNotes(i, id);
          await waitScene(i, id);
        }
        await moveTo("mc", id);
        await click(id);
        setOverview(true);
        await sleep(2000, id);
        await moveTo("tile-0", id);
        await click(id);
        go(0);
        await sleep(600, id);
        setMode("done");
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    },
    [cancelRun, click, go, moveTo, scheduleNotes, setMode, sleep, waitScene],
  );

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

  /** The visitor clicked, tapped or tabbed in: the tour steps aside. */
  const takeOver = useCallback(() => {
    if (modeRef.current === "manual") return;
    if (modeRef.current === "idle" || modeRef.current === "auto" || modeRef.current === "paused") {
      cancelRun();
      setMode("manual");
    }
    setCursorOn(false);
  }, [cancelRun, setMode]);

  const userGo = useCallback(
    (i: number) => {
      takeOver();
      go(i);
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
    setOverview((v) => !v);
  }, [takeOver]);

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
    }
  }, []);

  /* ───────── Setup ───────── */

  // The menu bar (in the page header) reads this state and calls these actions.
  useEffect(() => {
    osStore.set({ app, active, overview, tour: mode, heroIn });
  }, [active, app, heroIn, mode, overview]);

  useEffect(() => {
    osStore.bind({ space: userGo, overview: onOverview, tour: onTour });
    osStore.set({ ready: true });
  }, [onOverview, onTour, userGo]);

  useEffect(() => () => osStore.reset(), []);

  // The other desktops load after the page itself: once it has loaded, a beat
  // later, when the browser is idle. The first desktop holds for seconds anyway.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const load = () => import("./scenes").then((m) => !cancelled && setKit(m));
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = () => (w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 2000 }) : load());
    const start = () => {
      timer = window.setTimeout(idle, 1200);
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
      document.removeEventListener("visibilitychange", onVis);
      cancelRun();
    };
  }, [cancelRun, placeCursor, setMode]);

  // Start the tour when the desktops are ready and on screen; pause when they leave.
  useEffect(() => {
    if (!kit || reduced) return;
    const onScreen = heroIn && visible;
    if (modeRef.current === "idle" && onScreen) {
      const t = window.setTimeout(() => modeRef.current === "idle" && run(0), 500);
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
      // The dock stands on the left edge on wide screens: keep the grid clear of it.
      const side = window.innerWidth >= 1024 ? 88 : 0;
      const W = el.clientWidth - side;
      const H = el.clientHeight;
      const n = SPACES.length;
      const tall = W < H * 0.95;
      const cols = tall ? 2 : 3;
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
  const running = heroIn && visible && mode !== "paused";
  const space = SPACES[active];

  return (
    <section
      ref={rootRef}
      className={os.root}
      aria-labelledby="hero-title"
      data-overview={overview ? "" : undefined}
      data-reduced={reduced ? "" : undefined}
    >
      <Wallpaper />

      <div className={os.menuSpace} aria-hidden />

      <div className={os.screen}>
        <nav className={os.dock} aria-label="Dock" onPointerDown={takeOver}>
          <ul>
            {DOCK.map((d) => {
              const on = d.space !== undefined && d.space === active && !overview;
              const content = (
                <>
                  <span className={os.dockIcon} aria-hidden>
                    {d.glyph}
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
              if (next !== activeRef.current) go(next);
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
                data-hidden={!overview && !moving ? "" : undefined}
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
                    <Desktop portrait={portrait} onOpen={userGo} />
                  ) : kit ? (
                    <kit.SceneHost
                      id={s.id}
                      active={i === active}
                      playKey={playKey}
                      running={running}
                      tour={tourOn}
                      reduced={reduced}
                      reels={reels}
                      onCue={onCue}
                      onEnd={() => onSceneEnd(i)}
                      onApp={setApp}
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
                <span className={os.toastIcon}>{n.glyph}</span>
                <span className={os.toastText}>
                  <span className={os.toastApp}>
                    {n.app}
                    <span>now</span>
                  </span>
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className={os.hud} data-show={overview ? undefined : ""} data-desk={active === 0 ? "" : undefined}>
          {active === 0 ? (
            <div className={os.hudInner} key="desk">
              {mode === "done" || mode === "manual" ? (
                <button type="button" className={os.hudBtn} onClick={() => run(0)}>
                  <TbRefresh aria-hidden /> {mode === "done" ? "Replay the tour" : "Watch me work"}
                </button>
              ) : null}
              <a href="#work" className={os.hudLink}>
                Selected work <TbArrowDown aria-hidden />
              </a>
            </div>
          ) : (
            <div className={os.hudInner} key={space.id}>
              <span className={os.hudIndex} aria-hidden>
                {String(active + 1).padStart(2, "0")}
                <span>/{String(SPACES.length).padStart(2, "0")}</span>
              </span>
              <p className={os.hudCaption}>
                <strong>{space.name}.</strong> {space.caption}
              </p>
              {space.link ? (
                space.link.href.startsWith("#") ? (
                  <a href={space.link.href} className={os.hudLink} data-os="hud-link">
                    {space.link.label} <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link href={space.link.href} className={os.hudLink} data-os="hud-link">
                    {space.link.label} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )
              ) : null}
            </div>
          )}
        </div>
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
   After Jake's own desktop: moon jellies drifting up through deep blue-violet
   water, with a faint dot grid. Pure CSS, no image. */

const JELLIES = [
  { x: "6%", s: 150, d: 64, delay: -6, o: 0.6, b: 0 },
  { x: "19%", s: 74, d: 46, delay: -31, o: 0.5, b: 0.5 },
  { x: "31%", s: 300, d: 96, delay: -64, o: 0.2, b: 7 },
  { x: "47%", s: 58, d: 40, delay: -12, o: 0.45, b: 0 },
  { x: "58%", s: 128, d: 58, delay: -40, o: 0.45, b: 0 },
  { x: "72%", s: 230, d: 80, delay: -20, o: 0.36, b: 2 },
  { x: "86%", s: 96, d: 52, delay: -46, o: 0.55, b: 0 },
  { x: "93%", s: 360, d: 110, delay: -80, o: 0.16, b: 12 },
  { x: "39%", s: 110, d: 70, delay: -52, o: 0.32, b: 1 },
];

function Wallpaper() {
  return (
    <div className={os.wall} aria-hidden>
      <span className={os.wallDots} />
      {JELLIES.map((j, i) => (
        <span
          key={i}
          className={os.jelly}
          style={
            {
              "--x": j.x,
              "--s": `${j.s}px`,
              "--d": `${j.d}s`,
              "--delay": `${j.delay}s`,
              "--o": j.o,
              "--b": `${j.b}px`,
            } as React.CSSProperties
          }
        >
          <span className={os.jellyBell} />
        </span>
      ))}
      <span className={os.wallGrain} />
    </div>
  );
}
