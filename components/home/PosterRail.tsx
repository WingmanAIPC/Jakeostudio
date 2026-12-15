import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ARCHIVE_POSTERS, posterSrc, type ArchivePoster } from "../../lib/archive";
import PosterLightbox from "../site/PosterLightbox";
import { ArrowRight, ui } from "../site/ui";
import Marquee from "../studio/Marquee";
import SectionHead from "./SectionHead";
import home from "./home.module.css";

/*
 * Posters in two slow rows moving in opposite directions (they pause on hover).
 * With a mouse, resting on a poster for a couple of seconds lifts it into a
 * spotlight while the page behind it softly blurs; a thin bar fills along the
 * poster while you wait, so the preview never jumps out unasked. Moving away
 * sets it back down. Clicking (or tapping) opens the full-size viewer.
 */

const ROWS = [ARCHIVE_POSTERS.filter((_, i) => i % 2 === 0), ARCHIVE_POSTERS.filter((_, i) => i % 2 === 1)];

/** Resting time before the spotlight opens. The fill bar in home.module.css runs this long. */
const DWELL = 2200;
/** Keyboard focus is already a deliberate choice, so it waits less */
const DWELL_KEYS = 900;
/** Length of the closing transition in home.module.css */
const CLOSE_MS = 520;

type Peek = { poster: ArchivePoster; tile: HTMLElement };

export default function PosterRail() {
  const [peek, setPeek] = useState<Peek | null>(null);
  const [closing, setClosing] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const openTimer = useRef<number>();
  const closeTimer = useRef<number>();
  const peekRef = useRef<Peek | null>(null);
  peekRef.current = peek;

  useEffect(() => {
    setMounted(true);
    return () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  /** Start waiting on a poster; the spotlight opens if the pointer stays. */
  const arm = useCallback((poster: ArchivePoster, tile: HTMLElement, wait: number) => {
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => {
      window.clearTimeout(closeTimer.current);
      setClosing(false);
      setPeek({ poster, tile });
    }, wait);
  }, []);

  /** Stop waiting, and set an open spotlight back down. */
  const disarm = useCallback(() => {
    window.clearTimeout(openTimer.current);
    if (!peekRef.current) return;
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setPeek(null);
      setClosing(false);
    }, CLOSE_MS);
  }, []);

  const dismiss = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    setPeek(null);
    setClosing(false);
  }, []);

  // The spotlight belongs to the resting pointer: scrolling sets it down.
  useEffect(() => {
    if (!peek || closing) return;
    window.addEventListener("scroll", disarm, { passive: true });
    return () => window.removeEventListener("scroll", disarm);
  }, [peek, closing, disarm]);

  const tiles = (row: ArchivePoster[], duplicate: boolean) =>
    // Each group holds its row twice so the strip is always wider than the screen.
    [0, 1].flatMap((copy) =>
      row.map((p) => {
        const inert = duplicate || copy === 1;
        return (
          <button
            key={`${p.slug}-${copy}`}
            type="button"
            className={home.railTile}
            style={{ aspectRatio: `${p.width} / ${p.height}` }}
            tabIndex={inert ? -1 : undefined}
            aria-hidden={inert || undefined}
            aria-label={`View ${p.title}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && arm(p, e.currentTarget, DWELL)}
            onPointerLeave={(e) => e.pointerType === "mouse" && disarm()}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && arm(p, e.currentTarget, DWELL_KEYS)}
            onBlur={disarm}
            onClick={() => {
              dismiss();
              setOpen(ARCHIVE_POSTERS.indexOf(p));
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={posterSrc(p.slug, 480)}
              alt=""
              width={480}
              height={Math.round((480 * p.height) / p.width)}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </button>
        );
      }),
    );

  return (
    <section id="posters" aria-labelledby="posters-title" className={`${home.section} ${home.posters}`}>
      <div className={ui.page}>
        <SectionHead n="03" kicker="Beyond product" title="Graphic Design & Digital Artwork" id="posters-title">
          <Link href="/archive" className={home.pill}>
            The full archive <ArrowRight className="h-4 w-4" />
          </Link>
        </SectionHead>
      </div>

      <div className={home.rail}>
        {ROWS.map((row, r) => (
          <Marquee
            key={r}
            seconds={r === 0 ? 150 : 170}
            reverse={r === 1}
            pausable
            className={home.railRow}
            label={r === 0 ? "Posters, row one" : "Posters, row two"}
          >
            {(duplicate) => tiles(row, duplicate)}
          </Marquee>
        ))}
      </div>

      {mounted && peek ? <Spotlight peek={peek} closing={closing} /> : null}
      {open !== null ? (
        <PosterLightbox posters={ARCHIVE_POSTERS} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </section>
  );
}

type Box = { left: number; top: number; width: number; height: number };

/** The transform that puts the spotlight figure exactly over its tile. */
function overTile(tile: HTMLElement, box: Box) {
  const r = tile.getBoundingClientRect();
  return `translate(${r.left - box.left}px, ${r.top - box.top}px) scale(${r.width / box.width}, ${r.height / box.height})`;
}

const stillMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The large preview. Decorative: the buttons underneath carry the names. */
function Spotlight({ peek, closing }: { peek: Peek; closing: boolean }) {
  const figRef = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const box = useMemo(() => fit(peek.poster), [peek]);

  // Opening: start exactly over the tile, then rise to the middle as the blur fades in.
  useLayoutEffect(() => {
    const el = figRef.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = stillMotion() ? "" : overTile(peek.tile, box);
    el.getBoundingClientRect();
    el.style.transition = "";
    setOn(false);
    const id = requestAnimationFrame(() => {
      el.style.transform = "";
      setOn(true);
    });
    return () => cancelAnimationFrame(id);
  }, [peek, box]);

  // Closing: settle back into the tile while the blur lifts.
  useLayoutEffect(() => {
    const el = figRef.current;
    if (!closing || !el) return;
    if (!stillMotion()) el.style.transform = overTile(peek.tile, box);
    setOn(false);
  }, [closing, peek, box]);

  const { poster } = peek;
  return createPortal(
    <div className={home.spot} data-on={on ? "" : undefined} data-closing={closing ? "" : undefined} aria-hidden>
      <div className={home.spotBackdrop} />
      <figure
        ref={figRef}
        className={home.spotFigure}
        style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
      >
        {/* eslint-disable @next/next/no-img-element */}
        <img src={posterSrc(poster.slug, 480)} alt="" className={home.spotLow} />
        <img
          key={poster.slug}
          src={posterSrc(poster.slug, 1400)}
          alt=""
          className={home.spotHigh}
          data-loaded={loaded === poster.slug ? "" : undefined}
          onLoad={() => setLoaded(poster.slug)}
        />
        {/* eslint-enable @next/next/no-img-element */}
        <figcaption className={home.spotCaption}>
          {poster.title}
          <span>Click to open</span>
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}

/** Largest box for the poster that leaves room for the caption. */
function fit(p: ArchivePoster): Box {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ratio = p.width / p.height;
  let height = Math.min(vh * 0.74, 920);
  let width = height * ratio;
  const maxW = Math.min(vw * 0.64, 1100);
  if (width > maxW) {
    width = maxW;
    height = width / ratio;
  }
  return { width, height, left: (vw - width) / 2, top: (vh - height) / 2 - 18 };
}
