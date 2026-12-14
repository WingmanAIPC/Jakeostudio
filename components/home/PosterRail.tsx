import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ARCHIVE_POSTERS, posterSrc, type ArchivePoster } from "../../lib/archive";
import PosterLightbox from "../site/PosterLightbox";
import { ArrowRight, ui } from "../site/ui";
import Marquee from "../studio/Marquee";
import home from "./home.module.css";

/*
 * Posters in two slow rows moving in opposite directions. With a mouse, resting
 * on a poster lifts it into a large spotlight in the middle of the screen;
 * clicking (or tapping) opens the full-size viewer. Rows pause on hover/focus.
 */

const ROWS = [ARCHIVE_POSTERS.filter((_, i) => i % 2 === 0), ARCHIVE_POSTERS.filter((_, i) => i % 2 === 1)];

type Peek = { poster: ArchivePoster; rect: DOMRect };

export default function PosterRail() {
  const [peek, setPeek] = useState<Peek | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const timer = useRef<number>();

  useEffect(() => {
    setMounted(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  const show = useCallback((poster: ArchivePoster, el: HTMLElement, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPeek({ poster, rect: el.getBoundingClientRect() }), delay);
  }, []);

  const hide = useCallback((delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPeek(null), delay);
  }, []);

  // The spotlight is a hover affordance: scrolling or opening the viewer ends it.
  useEffect(() => {
    if (!peek) return;
    const off = () => setPeek(null);
    window.addEventListener("scroll", off, { passive: true });
    return () => window.removeEventListener("scroll", off);
  }, [peek]);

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
            onPointerEnter={(e) => e.pointerType === "mouse" && show(p, e.currentTarget, peek ? 40 : 160)}
            onPointerLeave={(e) => e.pointerType === "mouse" && hide(120)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(p, e.currentTarget, 0)}
            onBlur={() => hide(0)}
            onClick={() => {
              setPeek(null);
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
    <section aria-labelledby="posters-title" className="overflow-hidden">
      <div className={`${ui.page} pt-16 md:pt-28`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={ui.label}>Beyond product</p>
            <h2 id="posters-title" className={`${ui.h2} mt-3`}>
              Posters and graphic design
            </h2>
            <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.6] text-muted">
              Rest on any poster to see it up close. Click to flip through them full size.
            </p>
          </div>
          <Link href="/archive" className={`${ui.textLink} inline-flex items-center gap-2 text-[15px]`}>
            The full archive <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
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

      {mounted ? <Spotlight peek={peek} /> : null}
      {open !== null ? (
        <PosterLightbox posters={ARCHIVE_POSTERS} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </section>
  );
}

/** The large hover preview. Decorative: the buttons underneath carry the names. */
function Spotlight({ peek }: { peek: Peek | null }) {
  const figRef = useRef<HTMLElement>(null);
  const shownRef = useRef(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const [last, setLast] = useState<Peek | null>(peek);

  useEffect(() => {
    if (peek) setLast(peek);
  }, [peek]);

  const current = peek ?? last;
  const box = current ? fit(current.poster) : null;

  // First appearance grows out of the hovered tile; later swaps glide in place.
  useLayoutEffect(() => {
    const el = figRef.current;
    if (!peek || !el || !box) {
      if (!peek) shownRef.current = false;
      return;
    }
    if (shownRef.current) return;
    shownRef.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = peek.rect;
    el.style.transition = "none";
    el.style.transform = `translate(${r.left - box.left}px, ${r.top - box.top}px) scale(${r.width / box.width}, ${r.height / box.height})`;
    el.getBoundingClientRect();
    el.style.transition = "";
    el.style.transform = "";
  }, [peek, box]);

  if (!current || !box) return null;
  const { poster } = current;

  return createPortal(
    <div className={home.spot} data-on={peek ? "" : undefined} aria-hidden>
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
function fit(p: ArchivePoster) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ratio = p.width / p.height;
  let height = Math.min(vh * 0.72, 900);
  let width = height * ratio;
  const maxW = Math.min(vw * 0.64, 1100);
  if (width > maxW) {
    width = maxW;
    height = width / ratio;
  }
  return { width, height, left: (vw - width) / 2, top: (vh - height) / 2 - 18 };
}
