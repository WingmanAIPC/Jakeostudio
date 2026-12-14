import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  TbBuildingStore,
  TbFileText,
  TbKarate,
  TbLock,
  TbMail,
  TbMessageCircle,
  TbPhoto,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbRefresh,
  TbX,
} from "react-icons/tb";
import { posterSrc } from "../../lib/archive";
import { clipFor, type ReelSlot } from "../../lib/media";
import { CONFIRMED, CONTACT } from "../../lib/siteConfig";
import { PhoneFrame } from "../media/Frames";
import InViewVideo from "../media/InViewVideo";
import { ArrowRight, ArrowUpRight, ui } from "../site/ui";
import os from "./jakeos.module.css";

/*
 * JakeOS: a small desktop that gives itself a guided tour. A cursor opens each
 * project, points at a few facts, hovers the case-study link and moves on,
 * slowly. It starts when the screen is in view, pauses when it scrolls away or
 * the tab is hidden, and any click or Tab into the screen hands control to the
 * visitor. Reduced motion: no tour, the desktop is simply clickable.
 *
 * Every note is a fact already on the site (case studies, /work, the archive).
 */

type AppId = "wingman" | "biro" | "jgmma" | "posters" | "hello";
type Kind = "phone" | "browser" | "film" | "gallery" | "card";
type Mode = "idle" | "auto" | "paused" | "manual" | "done";

interface OsApp {
  id: AppId;
  name: string;
  title: string;
  kind: Kind;
  url?: string;
  reel?: ReelSlot;
  notes: string[];
  cta?: { label: string; href: string };
  tone: string;
  icon: React.ReactNode;
}

const APPS: OsApp[] = [
  {
    id: "wingman",
    name: "Wingman",
    title: "Wingman",
    kind: "phone",
    reel: "wingman",
    notes: [
      "A native iOS app, built in SwiftUI",
      "A 13-metric emotional intelligence profile shapes every chat",
      "Designed and built solo. Live on the App Store",
    ],
    cta: { label: "Case study", href: "/work/wingman" },
    tone: "#dff3ea",
    // eslint-disable-next-line @next/next/no-img-element
    icon: <img src="/optimized/wingman-icon.webp" alt="" width={48} height={48} loading="lazy" />,
  },
  {
    id: "biro",
    name: "Biro Sales",
    title: "Biro Sales Inc.",
    kind: "browser",
    url: "birolabels.com",
    reel: "biro-labels",
    notes: [
      "A B2B storefront for a thermal label distributor",
      "Fulfillment workflows and admin tools behind it",
      "Stripe payments and QuickBooks handoff",
    ],
    cta: { label: "Case study", href: "/work/biro-labels" },
    tone: "#dfe9fb",
    icon: <TbBuildingStore className="h-6 w-6 text-[#1d4ed8]" />,
  },
  {
    id: "jgmma",
    name: "JGMMA",
    title: "JGMMA",
    kind: "film",
    url: "jgmma-web.vercel.app",
    reel: "jgmma",
    notes: [
      "Brand and website for Jorge Gurgel Mixed Martial Arts",
      "A gamified member app: XP for every check-in",
      "An owner dashboard for check-ins, members, and orders",
    ],
    cta: { label: "Case study", href: "/work/jgmma" },
    tone: "#fbe0e0",
    icon: <TbKarate className="h-6 w-6 text-[#c81e1e]" />,
  },
  {
    id: "posters",
    name: "Posters",
    title: "Posters",
    kind: "gallery",
    notes: ["Out of Sync placed 1st of 44,000 in the Adobe ACA US National Championship"],
    cta: { label: "Full archive", href: "/archive" },
    tone: "#f6ead0",
    icon: <TbPhoto className="h-6 w-6 text-[#8a5a00]" />,
  },
  {
    id: "hello",
    name: "Say hi",
    title: "Say hi",
    kind: "card",
    notes: [],
    tone: "#e7e5df",
    icon: <TbMessageCircle className="h-6 w-6 text-[#3f3f46]" />,
  },
];

const GALLERY = ["out-of-sync", "dark-side", "lando-norris", "crystal-strawberry", "korean-bbq", "playboi-carti"];

/* ───────────────────────── Tour script ───────────────────────── */

type Step =
  | { t: "move"; to: string }
  | { t: "click"; to: string }
  | { t: "open"; app: AppId }
  | { t: "close" }
  | { t: "note"; i: number }
  | { t: "zoom"; slug: string | null }
  | { t: "hover"; key: string | null }
  | { t: "wait"; ms: number };

function scriptFor(app: OsApp): Step[] {
  const s: Step[] = [
    { t: "move", to: `icon-${app.id}` },
    { t: "hover", key: `icon-${app.id}` },
    { t: "wait", ms: 450 },
    { t: "click", to: `icon-${app.id}` },
    { t: "hover", key: null },
    { t: "open", app: app.id },
    { t: "wait", ms: 1100 },
  ];
  if (app.kind === "gallery") {
    s.push(
      { t: "move", to: "poster-out-of-sync" },
      { t: "zoom", slug: "out-of-sync" },
      { t: "note", i: 0 },
      { t: "wait", ms: 3200 },
      { t: "zoom", slug: null },
      { t: "move", to: "poster-lando-norris" },
      { t: "zoom", slug: "lando-norris" },
      { t: "wait", ms: 2200 },
      { t: "zoom", slug: null },
    );
  } else {
    app.notes.forEach((_, i) => {
      s.push({ t: "note", i }, { t: "wait", ms: 300 }, { t: "move", to: `note-${i}` }, { t: "wait", ms: 2100 });
    });
  }
  if (app.kind === "card") {
    s.push({ t: "move", to: "email" }, { t: "hover", key: "email" }, { t: "wait", ms: 1800 });
    return s;
  }
  if (app.cta) s.push({ t: "move", to: "cta" }, { t: "hover", key: "cta" }, { t: "wait", ms: 1300 }, { t: "hover", key: null });
  s.push({ t: "move", to: "close" }, { t: "click", to: "close" }, { t: "close" }, { t: "wait", ms: 700 });
  return s;
}

const CANCEL = Symbol("tour-cancelled");

/* ───────────────────────── Component ───────────────────────── */

export default function JakeOS({
  reels,
  portrait,
}: {
  reels: Partial<Record<ReelSlot, boolean>>;
  portrait: string | null;
}) {
  const deskRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const runId = useRef(0);
  const paused = useRef(false);
  const autoPaused = useRef(false);
  const inView = useRef(false);
  const anim = useRef<Animation | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const modeRef = useRef<Mode>("idle");

  const [mode, setModeState] = useState<Mode>("idle");
  const [reduced, setReduced] = useState(false);
  const [openApp, setOpenApp] = useState<AppId | null>(null);
  const [seen, setSeen] = useState<AppId[]>([]);
  const [notes, setNotes] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [pressKey, setPressKey] = useState<string | null>(null);
  const [ripple, setRipple] = useState(0);
  const [chapter, setChapter] = useState(0);
  const [cursorOn, setCursorOn] = useState(false);

  const setMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  }, []);

  const openWindow = useCallback((id: AppId) => {
    setOpenApp(id);
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
    setNotes(0);
    setZoom(null);
  }, []);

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

  const cancelRun = useCallback(() => {
    runId.current++;
    paused.current = false;
    stopAnim();
  }, [stopAnim]);

  const start = useCallback(
    async (from = 0) => {
      cancelRun();
      const id = runId.current;
      autoPaused.current = false;
      setMode("auto");
      setCursorOn(true);
      setHoverKey(null);
      setPressKey(null);
      setZoom(null);
      setOpenApp(null);

      const alive = () => {
        if (id !== runId.current) throw CANCEL;
      };
      // Pause-aware wait: time only counts while the tour is playing.
      const sleep = (ms: number) =>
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
        });
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const point = (key: string) => {
        const desk = deskRef.current;
        const el = desk?.querySelector<HTMLElement>(`[data-os="${key}"]`);
        if (!desk || !el) return null;
        const d = desk.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const atStart = el.dataset.osAt === "start";
        return {
          x: r.left - d.left + (atStart ? Math.min(22, r.width / 2) : r.width / 2),
          y: r.top - d.top + r.height / 2,
        };
      };
      let bendSign = 1;
      // Glide along a gentle arc, the way a hand moves a mouse.
      const glide = async (to: { x: number; y: number }) => {
        const el = cursorRef.current;
        if (!el) return;
        const from = pos.current;
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        if (dist < 3) return;
        const duration = Math.min(1700, Math.max(800, 520 + dist * 0.85));
        bendSign *= -1;
        const bend = Math.min(70, dist * 0.16) * bendSign;
        const cx = (from.x + to.x) / 2 + (-(to.y - from.y) / dist) * bend;
        const cy = (from.y + to.y) / 2 + ((to.x - from.x) / dist) * bend;
        const frames: Keyframe[] = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const u = 1 - t;
          const x = u * u * from.x + 2 * u * t * cx + t * t * to.x;
          const y = u * u * from.y + 2 * u * t * cy + t * t * to.y;
          frames.push({ transform: `translate3d(${x}px, ${y}px, 0)` });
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
        alive();
      };

      const exec = async (s: Step) => {
        alive();
        switch (s.t) {
          case "wait":
            return sleep(s.ms);
          case "move": {
            await frame();
            alive();
            const p = point(s.to);
            if (p) await glide(p);
            return;
          }
          case "click":
            setPressKey(s.to);
            setRipple((r) => r + 1);
            await sleep(240);
            setPressKey(null);
            return;
          case "open":
            openWindow(s.app);
            await frame();
            return;
          case "close":
            setOpenApp(null);
            setZoom(null);
            return;
          case "note":
            setNotes(s.i + 1);
            await frame();
            return;
          case "zoom":
            setZoom(s.slug);
            return;
          case "hover":
            setHoverKey(s.key);
            return;
        }
      };

      try {
        for (let c = from; c < APPS.length; c++) {
          alive();
          setChapter(c);
          for (const s of scriptFor(APPS[c])) await exec(s);
        }
        setMode("done");
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    },
    [cancelRun, openWindow, setMode, stopAnim],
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

  /** The visitor clicked or tabbed into the screen: the tour steps aside. */
  const takeOver = useCallback(() => {
    if (modeRef.current === "manual") return;
    cancelRun();
    setMode("manual");
    setCursorOn(false);
    setHoverKey(null);
    setPressKey(null);
    setZoom(null);
    setNotes(99);
  }, [cancelRun, setMode]);

  // Start when the screen is mostly in view; pause when it leaves or the tab hides.
  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    const d = desk.getBoundingClientRect();
    placeCursor(d.width * 0.62, d.height * 0.6);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setMode("manual");
      setNotes(99);
      return;
    }

    let startTimer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.intersectionRatio >= 0.55;
        if (inView.current) {
          if (modeRef.current === "idle") {
            window.clearTimeout(startTimer);
            startTimer = window.setTimeout(() => {
              if (inView.current && modeRef.current === "idle") start(0);
            }, 700);
          } else if (modeRef.current === "paused" && autoPaused.current) resume();
        } else if (modeRef.current === "auto") pause(true);
      },
      { threshold: [0, 0.55] },
    );
    io.observe(desk);

    const onVisibility = () => {
      if (document.hidden) pause(true);
      else if (inView.current && autoPaused.current) resume();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Keep the resting cursor in proportion when the screen resizes.
    let size = { w: d.width, h: d.height };
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!anim.current && size.w && size.h) placeCursor((pos.current.x * w) / size.w, (pos.current.y * h) / size.h);
      size = { w, h };
    });
    ro.observe(desk);

    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(startTimer);
      cancelRun();
    };
  }, [cancelRun, pause, placeCursor, resume, setMode, start]);

  const current = APPS.find((a) => a.id === openApp) ?? null;
  const playing = mode === "auto" || mode === "manual" || mode === "done";
  const kindOf = (app: OsApp): Kind => (app.kind === "film" && app.reel && reels[app.reel] ? "browser" : app.kind);
  const visibleNotes = current ? Math.min(notes, current.notes.length) : 0;

  const primary =
    mode === "auto"
      ? { label: "Pause", icon: <TbPlayerPauseFilled className="h-4 w-4" />, run: () => pause() }
      : mode === "paused"
        ? { label: "Play", icon: <TbPlayerPlayFilled className="h-4 w-4" />, run: resume }
        : mode === "idle"
          ? { label: "Play the tour", icon: <TbPlayerPlayFilled className="h-4 w-4" />, run: () => start(0) }
          : { label: "Replay the tour", icon: <TbRefresh className="h-4 w-4" />, run: () => start(0) };

  return (
    <section id="tour" aria-labelledby="tour-title" className="scroll-mt-20">
      <div className={`${ui.page} pb-6 pt-14 md:pb-10 md:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <p className={ui.label}>JakeOS</p>
            <h2 id="tour-title" className={`${ui.h2} mt-3`}>
              Take the one-minute tour
            </h2>
            <p className="mt-3 max-w-[46ch] text-[16px] leading-[1.6] text-muted">
              {reduced
                ? "Open any app on the little desktop below to look around."
                : "Sit back while I click through a few things I've made. Click the screen anytime to drive it yourself."}
            </p>
          </div>
          {!reduced ? (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={primary.run} className={os.ctl} aria-label={`${primary.label} (JakeOS tour)`}>
                {primary.icon}
                {primary.label}
              </button>
              {mode === "auto" || mode === "paused" ? (
                <button type="button" onClick={() => start(0)} className={os.ctlGhost}>
                  <TbRefresh className="h-4 w-4" aria-hidden /> Restart
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className={os.screen}>
          <div className={os.menubar} aria-hidden>
            <span className={os.brand}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} loading="lazy" />
              JakeOS
            </span>
            <span className={os.focus}>{current ? current.title : "Desktop"}</span>
            <span className={os.menuRight}>
              {CONFIRMED.openToWork ? (
                <span className={os.status}>
                  <span className={os.statusDot} />
                  Open to work
                </span>
              ) : null}
              <Clock />
            </span>
          </div>

          <div
            ref={deskRef}
            className={os.desktop}
            data-kind={current ? kindOf(current) : undefined}
            role="group"
            aria-label="JakeOS desktop"
            onPointerDown={() => takeOver()}
            onFocusCapture={(e) => {
              if ((e.target as HTMLElement).matches(":focus-visible")) takeOver();
            }}
          >
            <div className={os.wallpaper} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/optimized/wordmark-white.webp" alt="" width={300} height={76} loading="lazy" />
            </div>

            <ul className={os.icons} aria-label="Apps">
              {APPS.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    data-os={`icon-${app.id}`}
                    className={os.icon}
                    data-hover={hoverKey === `icon-${app.id}` ? "" : undefined}
                    data-press={pressKey === `icon-${app.id}` ? "" : undefined}
                    data-active={openApp === app.id ? "" : undefined}
                    onClick={() => {
                      openWindow(app.id);
                      setNotes(99);
                    }}
                    aria-label={`Open ${app.title}`}
                  >
                    <span className={os.iconTile} style={{ background: app.tone }} aria-hidden>
                      {app.icon}
                    </span>
                    <span className={os.iconLabel} aria-hidden>
                      {app.name}
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <a href={CONTACT.resume} target="_blank" rel="noopener noreferrer" className={os.icon} aria-label="Resume (PDF, opens in a new tab)">
                  <span className={os.iconTile} style={{ background: "#ffffff" }} aria-hidden>
                    <TbFileText className="h-6 w-6 text-[#57534e]" />
                  </span>
                  <span className={os.iconLabel} aria-hidden>
                    Resume.pdf
                  </span>
                </a>
              </li>
            </ul>

            {APPS.map((app) => {
              const isOpen = openApp === app.id;
              const kind = kindOf(app);
              const clip = app.reel ? clipFor(app.reel, reels) : null;
              return (
                <section
                  key={app.id}
                  className={os.win}
                  data-kind={kind}
                  data-open={isOpen ? "" : undefined}
                  aria-label={app.title}
                  aria-hidden={!isOpen}
                >
                  <header className={os.bar}>
                    <span className={os.barTitle}>
                      <span className={os.barIcon} style={{ background: app.tone }} aria-hidden>
                        {app.icon}
                      </span>
                      {app.title}
                    </span>
                    {app.url && kind === "browser" ? (
                      <span className={os.url} aria-hidden>
                        <TbLock className="h-3 w-3 shrink-0" />
                        {app.url}
                      </span>
                    ) : (
                      <span className="flex-1" />
                    )}
                    <span className={os.barActions}>
                      {app.cta ? (
                        <Link
                          href={app.cta.href}
                          data-os={isOpen ? "cta" : undefined}
                          className={os.cta}
                          data-hover={isOpen && hoverKey === "cta" ? "" : undefined}
                          tabIndex={isOpen ? undefined : -1}
                        >
                          {app.cta.label}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        data-os={isOpen ? "close" : undefined}
                        className={os.close}
                        data-press={isOpen && pressKey === "close" ? "" : undefined}
                        onClick={() => setOpenApp(null)}
                        aria-label={`Close ${app.title}`}
                        tabIndex={isOpen ? undefined : -1}
                      >
                        <TbX className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </span>
                  </header>

                  <div className={os.body}>
                    {seen.includes(app.id) && clip && kind === "phone" ? (
                      <div className={os.phoneStage}>
                        <PhoneFrame className={os.phone}>
                          <InViewVideo
                            src={clip.src}
                            poster={clip.poster}
                            width={clip.width}
                            height={clip.height}
                            active={isOpen && playing}
                          />
                        </PhoneFrame>
                      </div>
                    ) : null}
                    {seen.includes(app.id) && clip && kind !== "phone" ? (
                      <InViewVideo
                        src={clip.src}
                        poster={clip.poster}
                        width={clip.width}
                        height={clip.height}
                        active={isOpen && playing}
                        className={os.video}
                      />
                    ) : null}
                    {seen.includes(app.id) && kind === "gallery" ? (
                      <ul className={os.gallery}>
                        {GALLERY.map((slug) => (
                          <li key={slug} data-os={`poster-${slug}`} data-zoom={zoom === slug ? "" : undefined}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={posterSrc(slug, 480)} alt="" loading="lazy" decoding="async" />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {kind === "card" ? (
                      <div className={os.hello}>
                        <div className={`${os.helloPhoto} ${portrait ? "portrait-tone" : ""}`} aria-hidden>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={portrait ?? "/optimized/jo-mark.webp"} alt="" loading="lazy" data-mark={portrait ? undefined : ""} />
                        </div>
                        <div className="min-w-0">
                          <p className={os.helloKicker}>Thanks for taking the tour</p>
                          <p className={os.helloTitle}>I&rsquo;m Jake, a product designer in Cincinnati.</p>
                          {CONFIRMED.openToWork ? (
                            <p className={os.helloLine}>
                              <span className={os.statusDot} aria-hidden />
                              Open to remote or hybrid product design roles.
                            </p>
                          ) : null}
                          <div className={os.helloBtns}>
                            <a
                              href={CONTACT.mailto}
                              data-os={isOpen ? "email" : undefined}
                              data-hover={isOpen && hoverKey === "email" ? "" : undefined}
                              className={os.helloPrimary}
                              tabIndex={isOpen ? undefined : -1}
                            >
                              <TbMail className="h-4 w-4" aria-hidden /> Email me
                            </a>
                            <a
                              href={CONTACT.resume}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={os.helloGhost}
                              tabIndex={isOpen ? undefined : -1}
                            >
                              Resume <ArrowUpRight className="h-3.5 w-3.5" />
                              <span className="sr-only"> (PDF, opens in a new tab)</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </section>
              );
            })}

            {current && current.notes.length ? (
              <ol className={os.notes} aria-label={`${current.title}: notes`}>
                {current.notes.map((n, i) => (
                  <li
                    key={`${current.id}-${i}`}
                    data-os={`note-${i}`}
                    data-os-at="start"
                    className={os.note}
                    data-on={i < visibleNotes ? "" : undefined}
                    data-latest={i === visibleNotes - 1 ? "" : undefined}
                  >
                    <span className={os.noteNum} aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {n}
                  </li>
                ))}
              </ol>
            ) : null}

            {mode === "manual" && !reduced ? (
              <div className={os.toast}>
                You&rsquo;re driving.
                <button type="button" onClick={() => start(chapter)}>
                  Resume the tour
                </button>
              </div>
            ) : null}

            <div ref={cursorRef} className={os.cursor} data-on={cursorOn ? "" : undefined} aria-hidden>
              <svg viewBox="0 0 24 24" width="24" height="24">
                <path
                  d="M5 3.2v15.9l4.3-4.1 2.9 6.4 2.7-1.2-2.9-6.3 6-.4z"
                  fill="#fff"
                  stroke="#111"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className={os.cursorTag}>Jake</span>
              {ripple ? <span key={ripple} className={os.ripple} /> : null}
            </div>
          </div>
        </div>

        {!reduced ? (
          <ol className={os.chapters} aria-label="Tour stops">
            {APPS.map((app, c) => (
              <li key={app.id}>
                <button
                  type="button"
                  onClick={() => start(c)}
                  className={os.chapter}
                  aria-current={(mode === "auto" || mode === "paused") && chapter === c ? "step" : undefined}
                  data-done={mode === "done" || ((mode === "auto" || mode === "paused") && c < chapter) ? "" : undefined}
                >
                  <span className={os.chapterBar} aria-hidden />
                  {app.name}
                </button>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}

/** Visitor's local time, rendered after hydration (the server can't know it). */
function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    tick();
    const t = window.setInterval(tick, 20_000);
    return () => window.clearInterval(t);
  }, []);
  return <span className={os.clock}>{now}</span>;
}
