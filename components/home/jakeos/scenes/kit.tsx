import React, { useEffect, useRef } from "react";
import { TbCheck, TbLock, TbPlus, TbRefresh } from "react-icons/tb";
import type { Clip } from "../../../../lib/media";
import s from "./scenes.module.css";

/* Shared pieces for the JakeOS scenes: windows, a browser, status marks, code. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0→1 as t goes from a to b */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** The part of `text` typed by time t, starting at `start`, at `cps` characters per second */
export const typed = (text: string, t: number, start: number, cps = 40) =>
  text.slice(0, clamp(Math.floor(((t - start) / 1000) * cps), 0, text.length));
export const typingDone = (text: string, start: number, cps = 40) => start + (text.length / cps) * 1000;

export function appAt(apps: [number, string][], t: number) {
  let name = apps[0][1];
  for (const [at, n] of apps) if (t >= at) name = n;
  return name;
}

/** Window position on wide desktops, as percentages of the desktop. Small screens show the focused window full size. */
export const at = (x: number, y: number, w: number, h: number) =>
  ({ "--x": `${x}%`, "--y": `${y}%`, "--w": `${w}%`, "--h": `${h}%` }) as React.CSSProperties;

export function Win({
  title,
  bar,
  focus,
  show = true,
  className = "",
  style,
  device,
  browser,
  os,
  children,
}: {
  title?: React.ReactNode;
  /** Replaces the plain title in the title bar */
  bar?: React.ReactNode;
  focus?: boolean;
  show?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** An iPad or iPhone instead of a Mac window */
  device?: "ipad" | "phone";
  /** Holds a web page: on small screens it keeps a 16:9 page instead of filling the screen */
  browser?: boolean;
  /** Cursor target name */
  os?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${s.win} ${className}`}
      data-focus={focus ? "" : undefined}
      data-show={show || focus ? "" : undefined}
      data-device={device}
      data-browser={browser ? "" : undefined}
      data-os={os}
      style={style}
    >
      {device ? (
        <div className={s.screenIn}>
          {children}
          {device === "phone" ? <span className={s.island} /> : null}
        </div>
      ) : (
        <>
          <div className={s.bar}>
            <span className={s.lights}>
              <i />
              <i />
              <i />
            </span>
            {bar ?? <span className={s.barTitle}>{title}</span>}
          </div>
          <div className={s.body}>{children}</div>
        </>
      )}
    </div>
  );
}

/** A muted loop that plays only while its desktop is on screen (never with reduced motion or Save-Data). */
export function SceneVideo({
  clip,
  playing,
  zoom = 1,
  className = "",
}: {
  clip: Clip;
  playing: boolean;
  /** Scale up to crop the frame some recordings carry */
  zoom?: number;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const ok = playing && !conn?.saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ok) v.play().catch(() => {});
    else v.pause();
  }, [playing]);
  return (
    <video
      ref={ref}
      className={`${s.video} ${className}`}
      style={zoom !== 1 ? { transform: `scale(${zoom})` } : undefined}
      src={clip.src}
      poster={clip.poster}
      width={clip.width}
      height={clip.height}
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-hidden
      tabIndex={-1}
    />
  );
}

/** Ease in and out (for hand-made motion paths) */
export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/** Position along keyframes [ms, x%, y%] at time t */
export function path(keys: [number, number, number][], t: number) {
  if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] };
  for (let i = 1; i < keys.length; i++) {
    const [b, bx, by] = keys[i];
    if (t <= b) {
      const [a, ax, ay] = keys[i - 1];
      const k = ease((t - a) / (b - a));
      return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last[1], y: last[2] };
}

/** Browser tabs, drawn in the title bar next to the traffic lights (pass as `bar`). */
export function Tabs({ tabs }: { tabs: { label: string; icon?: React.ReactNode }[] }) {
  return (
    <span className={s.tabs}>
      {tabs.map((t, i) => (
        <span key={t.label} className={s.tab} data-on={i === 0 ? "" : undefined}>
          {t.icon ? <span className={s.tabIcon}>{t.icon}</span> : null}
          <span className={s.tabLabel}>{t.label}</span>
        </span>
      ))}
      <TbPlus className={s.tabPlus} />
    </span>
  );
}

/** Address bar and page area of a browser window. */
export function Page({
  url,
  loading = 1,
  children,
}: {
  url: string;
  /** 0–1: progress line under the address bar while the page loads */
  loading?: number;
  children: React.ReactNode;
}) {
  return (
    <div className={s.browser}>
      <div className={s.omni}>
        <TbRefresh className={s.omniIcon} />
        <span className={s.omniUrl}>
          <TbLock />
          {url}
        </span>
        {loading < 1 ? <span className={s.load} style={{ transform: `scaleX(${Math.max(0.04, loading)})` }} /> : null}
      </div>
      <div className={s.page}>{children}</div>
    </div>
  );
}

export function Spinner() {
  return <span className={s.spin} />;
}

export function Done() {
  return (
    <span className={s.done}>
      <TbCheck />
    </span>
  );
}

/** Spinner until `doneAt`, then a check. */
export function Status({ t, doneAt }: { t: number; doneAt: number }) {
  return t >= doneAt ? <Done /> : <Spinner />;
}

/* ───────────────────────── Code ───────────────────────── */

const KEYWORDS = {
  swift: new Set([
    "struct", "var", "let", "func", "private", "some", "import", "return", "if", "else", "true", "false",
    "static", "in", "self", "await", "async", "try", "nil", "guard", "case", "enum",
  ]),
  ts: new Set([
    "import", "from", "export", "async", "function", "const", "let", "await", "if", "return", "new", "true",
    "false", "type", "default", "else", "null",
  ]),
};

function tokens(line: string, lang: "swift" | "ts") {
  const out: React.ReactNode[] = [];
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"?)|(\b\d+(?:\.\d+)?\b)|(@?[A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\s])/g;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(line))) {
    const [all, comment, str, num, word] = m;
    let cls: string | undefined;
    if (comment) cls = s.tkC;
    else if (str) cls = s.tkS;
    else if (num) cls = s.tkN;
    else if (word) {
      if (word.startsWith("@")) cls = s.tkA;
      else if (KEYWORDS[lang].has(word)) cls = s.tkK;
      else if (/^[A-Z]/.test(word)) cls = s.tkT;
      else if (line[re.lastIndex] === "(") cls = s.tkF;
      else if (line[m.index - 1] === ".") cls = s.tkP;
    }
    out.push(
      cls ? (
        <span key={k++} className={cls}>
          {all}
        </span>
      ) : (
        all
      ),
    );
  }
  return out;
}

/**
 * Code with line numbers. `shown` characters are visible (typing), with a caret at
 * the end. `added` marks lines as a fresh diff (green gutter).
 */
export function Code({
  lines,
  lang,
  shown = Infinity,
  added,
  caret = true,
  className = "",
}: {
  lines: string[];
  lang: "swift" | "ts";
  shown?: number;
  added?: Set<number>;
  caret?: boolean;
  className?: string;
}) {
  let left = shown;
  let caretLine = -1;
  const rendered = lines.map((line, i) => {
    if (left <= 0) return null;
    const part = line.slice(0, left);
    left -= line.length + 1;
    if (left <= 0) caretLine = i;
    return part;
  });
  return (
    <div className={`${s.code} ${className}`}>
      {lines.map((line, i) => {
        const part = rendered[i];
        // Lines not reached yet do not exist yet (typing into a new file).
        if (part === null) return null;
        return (
          <div key={i} className={s.codeLine} data-added={added?.has(i) && part !== null ? "" : undefined}>
            <span className={s.ln}>{i + 1}</span>
            <span className={s.lc}>
              {part ? tokens(part, lang) : null}
              {caret && i === caretLine && shown !== Infinity ? <span className={s.caret} /> : null}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Characters in `lines` (with newlines), for timing a typing run */
export const codeLength = (lines: string[]) => lines.reduce((n, l) => n + l.length + 1, 0);
