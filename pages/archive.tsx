import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import Seo from "../components/site/Seo";
import SitePage from "../components/site/SitePage";
import YouTubeEmbed from "../components/site/YouTubeEmbed";
import { ui } from "../components/site/ui";
import { ARCHIVE_POSTERS, ARCHIVE_VIDEOS, posterSrc, type ArchivePoster } from "../lib/archive";
import { SHOWCASE_SLIDES } from "../lib/showcase";

/** The 9-slide reel (formerly the home hero). Loaded only after the visitor presses play. */
const ShowcaseHero = dynamic(() => import("../components/showcase/ShowcaseHero"), { ssr: false });

export default function Archive() {
  return (
    <>
      <Seo
        title="Archive: posters, motion, and film | Jake Owens"
        description="Poster design, motion, and film by Jake Owens, plus the project reel."
        path="/archive"
      />
      <SitePage>
        <header className={`${ui.page} pb-12 pt-8 md:pb-16 md:pt-14`}>
          <p className={ui.label}>Archive</p>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[56px]">
            Posters, motion, and film
          </h1>
          <p className="mt-5 max-w-prose text-[17px] leading-[1.6] text-muted md:text-[18px]">
            Graphic design and video work that sits alongside my product work. Select a poster to see it larger.
          </p>
          <nav aria-label="On this page" className="mt-7">
            <ul className="flex flex-wrap gap-2">
              {[
                ["Posters", "#posters"],
                ["Film", "#film"],
                ["Reel", "#reel"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} className={`${ui.btnSecondary} min-h-[44px]`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <Posters />
        <Films />
        <Reel />
      </SitePage>
    </>
  );
}

/* ───────────────────────── Posters ───────────────────────── */

function Posters() {
  const [open, setOpen] = useState<ArchivePoster | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section id="posters" aria-labelledby="posters-title" className="scroll-mt-24 border-t border-line">
      <div className={`${ui.page} ${ui.section}`}>
        <h2 id="posters-title" className={ui.h2}>
          Posters and graphic design
        </h2>
        <ul className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {ARCHIVE_POSTERS.map((p) => (
            <li key={p.slug} className="mb-8 break-inside-avoid">
              <figure>
                <button
                  type="button"
                  onClick={() => setOpen(p)}
                  className="block w-full overflow-hidden rounded-site bg-ink/[0.05] text-left"
                  aria-label={`View larger: ${p.title}`}
                >
                  <Image
                    src={posterSrc(p.slug, 800)}
                    alt={p.alt}
                    width={p.width}
                    height={p.height}
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
                    className="h-auto w-full transition-transform duration-500 ease-out hover:scale-[1.015] motion-reduce:transition-none motion-reduce:hover:scale-100"
                  />
                </button>
                <figcaption className="mt-3 text-[15px] font-medium">{p.title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      {open ? <Lightbox poster={open} onClose={close} /> : null}
    </section>
  );
}

function Lightbox({ poster, onClose }: { poster: ArchivePoster; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Keep focus inside the dialog: the close button is its only control.
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={poster.title}
      data-theme="dark"
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4 bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/70 text-2xl leading-none text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399]"
        aria-label="Close"
      >
        &times;
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={posterSrc(poster.slug, 1400)}
        alt={poster.alt}
        className="max-h-[min(84dvh,84vh)] w-auto max-w-[min(100%,95vw)] object-contain"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="text-[15px] text-white/80">{poster.title}</p>
    </div>
  );
}

/* ───────────────────────── Film ───────────────────────── */

function Films() {
  return (
    <section id="film" aria-labelledby="film-title" className="scroll-mt-24 border-t border-line">
      <div className={`${ui.page} ${ui.section}`}>
        <h2 id="film-title" className={ui.h2}>
          Film and video
        </h2>
        <p className="mt-3 max-w-prose text-[16px] text-muted">Videos load from YouTube only when you press play.</p>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {ARCHIVE_VIDEOS.map((v) => (
            <li key={v.id}>
              <YouTubeEmbed videoId={v.id} title={v.title} />
              <div className="mt-3 flex flex-col gap-1">
                <h3 className="text-[16px] font-semibold">{v.title}</h3>
                <p className="text-[15px] text-muted">{v.notes}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-12 border-t border-line pt-6 text-[16px]">
          <span className="text-muted">Customer testimonial films and motion design for a B2B SaaS platform: </span>
          <Link href="/work/cloverleaf" className={ui.textLink}>
            Cloverleaf case study
          </Link>
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── Reel ───────────────────────── */

const REEL_THUMBS = SHOWCASE_SLIDES.filter((s) => s.thumb.startsWith("/")).slice(0, 6);

function Reel() {
  const [playing, setPlaying] = useState(false);

  return (
    <section id="reel" aria-labelledby="reel-title" className="scroll-mt-24 border-t border-line">
      <div className={`${ui.page} pt-16 md:pt-28`}>
        <h2 id="reel-title" className={ui.h2}>
          Reel
        </h2>
        <p className="mt-3 max-w-prose text-[16px] text-muted">
          A nine-project showreel with clips from each build. It starts muted, and only when you press play.
        </p>
      </div>

      <div className="mt-10 pb-16 md:pb-28" data-theme="dark">
        {playing ? (
          <ShowcaseHero started />
        ) : (
          <div className={ui.page}>
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group relative block aspect-video w-full overflow-hidden rounded-site bg-black text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#34d399]"
            >
              <span className="absolute inset-0 grid grid-cols-3 grid-rows-2 opacity-60 transition-opacity group-hover:opacity-75" aria-hidden>
                {REEL_THUMBS.map((s) => (
                  <Image key={s.id} src={s.thumb} alt="" width={640} height={360} sizes="33vw" className="h-full w-full object-cover" />
                ))}
              </span>
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black">
                  <svg className="ml-1 h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M8 5v14l11-7L8 5z" />
                  </svg>
                </span>
                <span className="text-[17px] font-semibold">Play the reel</span>
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
