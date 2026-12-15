import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Link from "next/link";
import { SiClaude, SiFigma, SiGooglechrome, SiXcode } from "react-icons/si";
import {
  TbArrowDown,
  TbBattery3,
  TbBrandAdobeAfterEffect,
  TbBrandAdobePhotoshop,
  TbDeviceDesktopShare,
  TbMessageChatbot,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbPlayerSkipForwardFilled,
  TbRotate,
  TbSparkles,
  TbWifi,
} from "react-icons/tb";
import {
  JAKEOS_ASSETS as A,
  JAKEOS_TOTAL_MS,
  OUTRO_INDEX,
  RAIL,
  SCENES,
  STAGE,
  cursorFor,
  poseFor,
  sceneIndexAt,
  type Layout,
  type WinId,
} from "../../lib/jakeos";
import { SITE_LOGO_HEADER_SRC } from "../../lib/siteNav";
import { scrollToId } from "../../lib/scrollToId";
import styles from "./jakeos.module.css";

const SEEN_KEY = "jo_jakeos_seen";
/** Shows asset-slot notes on local and preview builds, never on production */
const SHOW_SLOT_NOTES = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";

/** Base (unscaled) window sizes on the virtual stage */
const SIZE: Partial<Record<WinId, [number, number]>> = {
  dock: [620, 64],
  prompt: [600, 56],
  photo: [380, 480],
  bubbles: [520, 360],
  terminal: [640, 420],
  browser: [1040, 630],
  xcode: [660, 440],
  phone: [300, 640],
  canvas: [1000, 600],
  poster: [420, 615],
  airdrop: [340, 72],
  outro: [640, 420],
};

const DOCK: { label: string; icon: ReactNode }[] = [
  { label: "Chrome", icon: <SiGooglechrome /> },
  { label: "Claude Code", icon: <SiClaude /> },
  { label: "Grok Build", icon: <TbSparkles /> },
  { label: "Xcode", icon: <SiXcode /> },
  { label: "Photoshop", icon: <TbBrandAdobePhotoshop /> },
  { label: "Figma", icon: <SiFigma /> },
  { label: "After Effects", icon: <TbBrandAdobeAfterEffect /> },
  { label: "Claude Duet", icon: <TbMessageChatbot /> },
  { label: "Remote", icon: <TbDeviceDesktopShare /> },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `00:${String(s).padStart(2, "0")}`;
};

/* ───────────────────────── Small pieces ───────────────────────── */

/** Types `text` out once `run` is on; restarts when the text changes. */
function Typed({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(run ? 0 : text.length);
  useEffect(() => {
    setN(run ? 0 : text.length);
  }, [text, run]);
  useEffect(() => {
    if (!run || n >= text.length) return;
    const t = window.setTimeout(() => setN((v) => v + 1), n === 0 ? 260 : 26);
    return () => clearTimeout(t);
  }, [n, run, text]);
  return (
    <>
      {text.slice(0, n)}
      <span className={styles.caret} data-on={n < text.length ? "" : undefined} />
    </>
  );
}

/** Traffic lights + title, shared by every desktop window */
function Chrome({
  title,
  right,
  children,
  className = "",
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${styles.chrome} ${className}`}>
      <div className={styles.titlebar}>
        <span className={styles.lights}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.titleRight}>{right}</span>
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

function Portrait({ small = false }: { small?: boolean }) {
  if (A.headshot) {
    return <img src={A.headshot} alt="" className={styles.portraitImg} draggable={false} />;
  }
  // PLACEHOLDER — monogram until public/jakeos/headshot.jpg exists
  return (
    <div className={styles.portraitPh} data-small={small ? "" : undefined}>
      <svg viewBox="0 0 100 125" aria-hidden className={styles.silhouette}>
        <circle cx="50" cy="44" r="20" />
        <path d="M12 125c2-26 18-42 38-42s36 16 38 42z" />
      </svg>
      {!small && <span className={styles.monogram}>JO</span>}
    </div>
  );
}

/* ───────────────────────── Main ───────────────────────── */

export default function JakeOS() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);

  const [mounted, setMounted] = useState(false);
  const [layout, setLayout] = useState<Layout>("land");
  const [scale, setScale] = useState(1);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [done, setDone] = useState(false);
  const [inView, setInView] = useState(true);
  const [docVisible, setDocVisible] = useState(true);
  /** Bumps on replay so one-shot animations (lid open) restart */
  const [run, setRun] = useState(0);
  const [clock, setClock] = useState("");

  const running = mounted && playing && !done && inView && docVisible;

  /* First paint: decide whether to play or rest on the outro */
  useLayoutEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch {
      /* private mode */
    }
    if (seen || prefersReducedMotion()) {
      elapsed.current = JAKEOS_TOTAL_MS;
      setScene(OUTRO_INDEX);
      setDone(true);
    }
    setMounted(true);
  }, []);

  /* Fit the virtual stage into the viewport */
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      const next: Layout = width / height < 0.85 ? "port" : "land";
      const st = STAGE[next];
      setLayout(next);
      setScale(Math.min(width / st.w, height / st.h));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Pause off-screen and in background tabs */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    const vis = () => setDocVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  /* Menu bar clock */
  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      );
    tick();
    const t = window.setInterval(tick, 15000);
    return () => clearInterval(t);
  }, []);

  const paintProgress = useCallback(() => {
    const p = Math.min(1, elapsed.current / JAKEOS_TOTAL_MS);
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
    if (timeRef.current) timeRef.current.textContent = fmt(elapsed.current);
  }, []);

  /* The clock: one rAF loop, React only hears about scene changes */
  useEffect(() => {
    paintProgress();
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      elapsed.current += Math.min(100, now - last);
      last = now;
      if (elapsed.current >= JAKEOS_TOTAL_MS) {
        elapsed.current = JAKEOS_TOTAL_MS;
        paintProgress();
        setScene(OUTRO_INDEX);
        setDone(true);
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* private mode */
        }
        return;
      }
      const idx = sceneIndexAt(elapsed.current);
      setScene((cur) => (cur === idx ? cur : idx));
      paintProgress();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, paintProgress]);

  const jump = useCallback(
    (idx: number) => {
      elapsed.current = SCENES[idx].at;
      setScene(idx);
      setDone(false);
      setPlaying(true);
      if (idx === 0) setRun((r) => r + 1);
      paintProgress();
    },
    [paintProgress],
  );

  const skip = useCallback(() => {
    elapsed.current = JAKEOS_TOTAL_MS;
    setScene(OUTRO_INDEX);
    setDone(true);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode */
    }
    paintProgress();
  }, [paintProgress]);

  /* Esc skips while the tour is on screen */
  useEffect(() => {
    if (done || !inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, inView, skip]);

  const id = SCENES[scene].id;
  const st = STAGE[layout];
  const cur = SCENES[scene];
  const cursor = cursorFor(layout, scene);
  const is = (...ids: string[]) => ids.indexOf(id) !== -1;
  let activeRail: (typeof RAIL)[number] | null = null;
  if (scene !== OUTRO_INDEX)
    for (let k = 0; k < RAIL.length; k++) if (scene >= RAIL[k].scene) activeRail = RAIL[k];

  /** Pose → style for a window */
  const win = (w: WinId, z = 1, extra?: CSSProperties): CSSProperties => {
    const [x, y, s, o = 1] = poseFor(layout, scene, w);
    const size =
      w === "menubar"
        ? [st.w, 36]
        : w === "spaces"
          ? [st.w, st.h]
          : (SIZE[w] ?? [100, 100]);
    return {
      width: size[0],
      height: size[1],
      transform: `translate3d(${x}px, ${y}px, 0) scale(${s})`,
      opacity: o,
      zIndex: z,
      pointerEvents: o === 0 ? "none" : undefined,
      ...extra,
    };
  };

  /** Phone screen per scene */
  const phoneScreen = is("appTool")
    ? "splash"
    : is("designOut")
      ? "airdrop"
      : is("appOut")
        ? "cycle"
        : "home";

  const spacesLabels =
    layout === "land"
      ? [
          { n: 1, t: "WEB", x: 258, y: 262 },
          { n: 2, t: "iOS", x: 715, y: 238 },
          { n: 3, t: "DESIGN", x: 1179, y: 238 },
        ]
      : [
          { n: 1, t: "WEB", x: 215, y: 92 },
          { n: 2, t: "iOS", x: 215, y: 322 },
          { n: 3, t: "DESIGN", x: 215, y: 582 },
        ];

  return (
    <section
      ref={rootRef}
      id="jakeos"
      className={styles.root}
      data-paused={!running && !done ? "" : undefined}
      data-layout={layout}
      data-mounted={mounted ? "" : undefined}
      aria-label="JakeOS: an animated tour of Jake Owens' work"
    >
      <h1 className={styles.srOnly}>
        Jake Owens, creative technologist. Websites, iOS apps, and graphic design.
      </h1>

      <div ref={viewportRef} className={styles.viewport}>
        <div
          key={run}
          className={styles.screen}
          data-lid={scene === 0 && !done ? "" : undefined}
          style={{
            width: st.w * scale,
            height: st.h * scale,
          }}
        >
          <div
            className={styles.stage}
            style={{
              width: st.w,
              height: st.h,
              transform: `scale(${scale})`,
            }}
            aria-hidden
          >
            <div className={styles.wallpaper} data-dim={is("boot", "hello", "outro") ? "" : undefined} />

            {/* ── Boot ── */}
            <div className={styles.boot} data-on={is("boot") ? "" : undefined}>
              <span className={styles.quote}>&ldquo;OPERATING SYSTEM&rdquo;</span>
              <div className={styles.bootMark}>
                <img src={SITE_LOGO_HEADER_SRC} alt="" />
                <span>JAKE&nbsp;OS</span>
              </div>
              <div className={styles.bootBar}>
                <span />
              </div>
              <span className={styles.bootMeta}>c/o JAKEOSTUDIO &nbsp;·&nbsp; v26.12</span>
            </div>

            {/* ── Menu bar ── */}
            <div className={`${styles.win} ${styles.menubar}`} style={win("menubar", 40)}>
              <span className={styles.mbLeft}>
                <img src={SITE_LOGO_HEADER_SRC} alt="" className={styles.mbLogo} />
                <b>JakeOS</b>
                {layout === "land" && (
                  <>
                    <span>Studio</span>
                    <span>Work</span>
                    <span>Agents</span>
                    <span>Window</span>
                  </>
                )}
              </span>
              <span className={styles.mbRight}>
                <span className={styles.agentLive}>
                  <i /> Agent
                </span>
                <TbWifi />
                <TbBattery3 />
                <span>{clock}</span>
                <span className={styles.mbAvatar}>
                  <Portrait small />
                </span>
              </span>
            </div>

            {/* ── Chapter chip + caption ── */}
            <div
              className={styles.chapter}
              style={layout === "land" ? { left: 48, top: 64 } : { left: 15, top: 52 }}
            >
              {cur.chapter && (
                <span key={cur.chapter} className={styles.chapterIn}>
                  &ldquo;{cur.chapter}&rdquo;
                </span>
              )}
            </div>
            <div
              className={styles.caption}
              style={layout === "land" ? { left: 48, top: 742 } : { left: 15, top: 812 }}
            >
              {cur.caption && (
                <div key={cur.caption.title} className={styles.captionIn}>
                  <b>{cur.caption.title}</b>
                  <span>{cur.caption.sub}</span>
                </div>
              )}
            </div>

            {/* ── Hello: portrait ── */}
            <div className={`${styles.win} ${styles.photo}`} style={win("photo", 6)}>
              <div className={styles.photoFrame} data-run={is("hello") ? "" : undefined}>
                <div className={styles.photoInner}>
                  <Portrait />
                  <span className={styles.dots} />
                  <span className={styles.scan} />
                </div>
                <span className={styles.crop} data-c="tl" />
                <span className={styles.crop} data-c="tr" />
                <span className={styles.crop} data-c="bl" />
                <span className={styles.crop} data-c="br" />
                <span className={styles.photoTag}>&ldquo;PORTRAIT&rdquo;</span>
                <span className={styles.photoFile}>JO_2026.HEIC</span>
                {SHOW_SLOT_NOTES && !A.headshot && (
                  <span className={styles.slotNote}>headshot slot</span>
                )}
              </div>
            </div>

            {/* ── Hello: assistant bubbles ── */}
            <div className={`${styles.win} ${styles.bubbles}`} style={win("bubbles", 6)}>
              <div data-run={is("hello") ? "" : undefined} className={styles.bubbleStack}>
                <div className={styles.bubble} style={{ "--d": "300ms" } as CSSProperties}>
                  <span className={styles.typing}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.bubbleText}>Hi, I&rsquo;m Jake.</span>
                </div>
                <div className={styles.bubble} style={{ "--d": "1500ms" } as CSSProperties}>
                  <span className={styles.typing}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.bubbleText}>I design, build, and direct.</span>
                </div>
                <div className={styles.chips} style={{ "--d": "2700ms" } as CSSProperties}>
                  {["Design", "Web", "iOS", "Film"].map((c, i) => (
                    <span key={c} style={{ "--i": i } as CSSProperties}>
                      {c}
                    </span>
                  ))}
                </div>
                <div className={styles.nameTag} style={{ "--d": "3200ms" } as CSSProperties}>
                  <b>JAKE OWENS</b>
                  <span>&ldquo;CREATIVE TECHNOLOGIST&rdquo;</span>
                </div>
              </div>
            </div>

            {/* ── 01 Web: agent terminal ── */}
            <div className={`${styles.win}`} style={win("terminal", 10)}>
              <Chrome
                title="claude — 513-home-inspections"
                right={<span className={styles.pill}>Claude Code</span>}
                className={styles.terminal}
              >
                <div className={styles.term} data-run={is("webTool") ? "" : undefined}>
                  {[
                    ["prompt", "❯ build the 513 Home Inspections site"],
                    ["dim", "  ● Reading brand kit and service list"],
                    ["dim", "  ● Plan: booking, 98 town pages, lead inbox"],
                    ["ok", "  ✓ app/page.tsx"],
                    ["ok", "  ✓ app/book/page.tsx"],
                    ["ok", "  ✓ app/[town]/page.tsx  × 98"],
                    ["ok", "  ✓ Preview ready"],
                  ].map(([k, t], i) => (
                    <div
                      key={i}
                      className={styles.line}
                      data-k={k}
                      style={{ "--d": `${250 + i * 300}ms` } as CSSProperties}
                    >
                      {t}
                    </div>
                  ))}
                </div>
              </Chrome>
            </div>

            {/* ── 01 Web: browser outcome ── */}
            <div className={`${styles.win}`} style={win("browser", 12)}>
              <div className={styles.browser} data-run={is("webOut") ? "" : undefined}>
                <div className={styles.tabs}>
                  <span className={styles.lights}>
                    <i />
                    <i />
                    <i />
                  </span>
                  {A.web.tabs.map((t, i) => (
                    <span key={t} className={styles.tab} data-active={i === 0 ? "" : undefined}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className={styles.urlRow}>
                  <span className={styles.url}>
                    <i /> {A.web.url}
                  </span>
                </div>
                <div className={styles.page}>
                  <img src={A.web.hero} alt="" decoding="async" />
                </div>
              </div>
            </div>

            {/* ── 02 iOS: Xcode ── */}
            <div className={`${styles.win}`} style={win("xcode", 10)}>
              <Chrome
                title={
                  <>
                    <span className={styles.run}>▶</span> WingmanPro › iPhone 18 Pro
                  </>
                }
                right={
                  <span className={styles.build} data-run={is("appTool") ? "" : undefined}>
                    <span>Building…</span>
                    <span>Build Succeeded</span>
                  </span>
                }
                className={styles.xcode}
              >
                <div className={styles.xcodeBody}>
                  <div className={styles.navigator}>
                    {[
                      "WingmanApp.swift",
                      "HomeView.swift",
                      "EQProfileView.swift",
                      "CheckInView.swift",
                      "ChatView.swift",
                    ].map((f, i) => (
                      <span key={f} data-active={i === 1 ? "" : undefined}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <pre className={styles.code} data-run={is("appTool") ? "" : undefined}>
                    {[
                      <>
                        <em>struct</em> <u>HomeView</u>: <u>View</u> {"{"}
                      </>,
                      <>
                        {"  "}
                        <em>@State private var</em> insight = <u>Insight</u>.today
                      </>,
                      <>
                        {"  "}
                        <em>var</em> body: <em>some</em> <u>View</u> {"{"}
                      </>,
                      <>
                        {"    "}
                        <u>ScrollView</u> {"{"}
                      </>,
                      <>
                        {"      "}
                        <u>InsightCard</u>(insight)
                      </>,
                      <>
                        {"      "}
                        <u>CheckInCard</u>(questions: <s>4</s>)
                      </>,
                      <>
                        {"      "}
                        <u>EQProfileCard</u>(traits: <s>13</s>)
                      </>,
                      <>{"    }"}</>,
                      <>{"  }"}</>,
                      <>{"}"}</>,
                    ].map((l, i) => (
                      <span
                        key={i}
                        className={styles.codeLine}
                        style={{ "--d": `${120 + i * 110}ms` } as CSSProperties}
                      >
                        <b>{i + 1}</b>
                        {l}
                      </span>
                    ))}
                  </pre>
                </div>
              </Chrome>
            </div>

            {/* ── 02 iOS: simulator ── */}
            <div className={`${styles.win}`} style={win("phone", 14)}>
              <div className={styles.phone} data-screen={phoneScreen}>
                <div className={styles.phoneScreen}>
                  <img src={A.wingman.splash} alt="" className={styles.scrSplash} decoding="async" />
                  {A.wingman.screens.map((s, i) => (
                    <img
                      key={s}
                      src={s}
                      alt=""
                      decoding="async"
                      className={styles.scr}
                      data-first={i === 0 ? "" : undefined}
                      style={{ "--i": i } as CSSProperties}
                    />
                  ))}
                  <div className={styles.scrPoster}>
                    <img src={A.design.hero} alt="" decoding="async" />
                    <div className={styles.airdropSheet}>
                      <b>AirDrop</b>
                      <span>&ldquo;Out of Sync&rdquo; from Jake&rsquo;s MacBook</span>
                      <em>Accepted</em>
                    </div>
                  </div>
                  <span className={styles.island} />
                </div>
                {SHOW_SLOT_NOTES && !A.wingman.current && (
                  <span className={styles.slotNote} data-pos="below">
                    interim screens
                  </span>
                )}
              </div>
            </div>

            {/* ── 03 Design: canvas ── */}
            <div className={`${styles.win}`} style={win("canvas", 10)}>
              <Chrome
                title="posters.psd"
                right={<span className={styles.pill}>Photoshop</span>}
                className={styles.canvasWin}
              >
                <div className={styles.canvas} data-run={is("designTool") ? "" : undefined}>
                  <div className={styles.layers}>
                    {A.design.artboards.map((a, i) => (
                      <span key={a.label} data-active={i === 4 ? "" : undefined}>
                        {a.label}
                      </span>
                    ))}
                  </div>
                  <div className={styles.boards}>
                    {A.design.artboards.map((a, i) => (
                      <figure
                        key={a.label}
                        className={styles.board}
                        data-pick={i === 4 ? "" : undefined}
                        style={{ "--i": i } as CSSProperties}
                      >
                        <figcaption>{a.label}</figcaption>
                        <img src={a.src} alt="" decoding="async" />
                        {i === 4 && <span className={styles.select} />}
                      </figure>
                    ))}
                  </div>
                </div>
              </Chrome>
            </div>

            {/* ── 03 Design: poster outcome ── */}
            <div className={`${styles.win}`} style={win("poster", 13)}>
              <div className={styles.poster} data-run={is("designOut") ? "" : undefined}>
                <img src={A.design.hero} alt="" decoding="async" />
              </div>
            </div>

            {/* ── AirDrop toast ── */}
            <div className={`${styles.win}`} style={win("airdrop", 30)}>
              <div className={styles.toast} data-run={is("designOut") ? "" : undefined}>
                <svg viewBox="0 0 40 40" className={styles.rings} aria-hidden>
                  <circle cx="20" cy="20" r="4" />
                  <circle cx="20" cy="20" r="10" />
                  <circle cx="20" cy="20" r="16" />
                </svg>
                <span className={styles.toastText}>
                  <b>AirDrop</b>
                  <span>Out of Sync.jpg → Jake&rsquo;s iPhone</span>
                </span>
                <svg viewBox="0 0 24 24" className={styles.ring} aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>
            </div>

            {/* ── Spaces (every desktop) ── */}
            <div
              className={`${styles.win} ${styles.spaces}`}
              style={win("spaces", 5)}
              data-run={is("spaces") ? "" : undefined}
            >
              {spacesLabels.map((l) => (
                <span
                  key={l.n}
                  className={styles.spaceLabel}
                  style={{ left: l.x, top: l.y, "--i": l.n } as CSSProperties}
                >
                  Desktop {l.n} <b>&ldquo;{l.t}&rdquo;</b>
                </span>
              ))}
            </div>

            {/* ── Agent prompt bar ── */}
            <div className={`${styles.win}`} style={win("prompt", 35)}>
              <div className={styles.prompt}>
                <span className={styles.promptOrb} data-busy={is("webTool", "appTool") ? "" : undefined} />
                <span className={styles.promptText}>
                  <Typed text={cur.prompt ?? ""} run={running} />
                </span>
                <span className={styles.promptKey}>↵</span>
              </div>
            </div>

            {/* ── Dock ── */}
            <div className={`${styles.win} ${styles.dock}`} style={win("dock", 36)}>
              {DOCK.map((d, i) => (
                <span
                  key={d.label}
                  className={styles.dockItem}
                  data-open={
                    (i === 1 && is("webTool", "webOut")) ||
                    (i === 0 && is("webOut", "spaces")) ||
                    (i === 3 && is("appTool", "appOut")) ||
                    (i === 4 && is("designTool", "designOut", "spaces"))
                      ? ""
                      : undefined
                  }
                >
                  {d.icon}
                  <em>{d.label}</em>
                </span>
              ))}
            </div>

            {/* ── Outro ── */}
            <div className={`${styles.win} ${styles.outroWin}`} style={win("outro", 20)}>
              <div className={styles.outro} data-run={is("outro") ? "" : undefined}>
                <span className={styles.quote}>&ldquo;CREATIVE TECHNOLOGIST&rdquo;</span>
                <h2 className={styles.outroName}>
                  JAKE
                  <br />
                  OWENS
                </h2>
                <p className={styles.outroLine}>Design, web, iOS and film. Built with AI, finished by hand.</p>
                <div className={styles.outroCtas}>
                  <button
                    type="button"
                    tabIndex={is("outro") ? 0 : -1}
                    onClick={() => scrollToId("work-reel")}
                    className={styles.ctaPrimary}
                  >
                    See the work <TbArrowDown />
                  </button>
                  <Link href="/about" tabIndex={is("outro") ? 0 : -1} className={styles.ctaGhost}>
                    About
                  </Link>
                  <button
                    type="button"
                    tabIndex={is("outro") ? 0 : -1}
                    onClick={() => jump(0)}
                    className={styles.ctaGhost}
                  >
                    <TbRotate /> Replay
                  </button>
                </div>
              </div>
            </div>

            {/* ── Agent cursor ── */}
            <div
              className={styles.cursor}
              data-hidden={cursor.hidden ? "" : undefined}
              style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }}
            >
              <svg viewBox="0 0 24 24" className={styles.cursorArrow}>
                <path d="M4 2l15 11-6.6 1.2L16 21l-2.8 1.3-3.6-6.8L4 20z" />
              </svg>
              <span className={styles.cursorTag}>agent</span>
              {cursor.click && <span key={scene} className={styles.ripple} />}
            </div>
          </div>
        </div>
      </div>

      {/* ── HUD: progress, chapters, controls ── */}
      <div className={styles.hud}>
        <span className={styles.hudTime}>
          <span ref={timeRef}>00:00</span> / {fmt(JAKEOS_TOTAL_MS)}
        </span>
        <div className={styles.rail}>
          <span className={styles.railTrack}>
            <span ref={fillRef} className={styles.railFill} />
          </span>
          {RAIL.map((r) => {
            const at = SCENES[r.scene].at / JAKEOS_TOTAL_MS;
            const active = r === activeRail;
            return (
              <button
                key={r.label}
                type="button"
                className={styles.railTick}
                data-active={active ? "" : undefined}
                style={{ left: `${at * 100}%` }}
                onClick={() => jump(r.scene)}
                aria-label={`Jump to ${r.label}`}
              >
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
        <div className={styles.hudBtns}>
          {done ? (
            <button type="button" onClick={() => jump(0)} className={styles.hudBtn}>
              <TbRotate /> {elapsed.current === 0 ? "Play tour" : "Replay"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className={styles.hudIcon}
                aria-label={playing ? "Pause tour" : "Play tour"}
              >
                {playing ? <TbPlayerPauseFilled /> : <TbPlayerPlayFilled />}
              </button>
              <button type="button" onClick={skip} className={styles.hudBtn}>
                Skip <TbPlayerSkipForwardFilled />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
