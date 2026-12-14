import React, { useCallback, useState } from "react";
import Link from "next/link";
import { TbArrowUpRight, TbPlayerPlayFilled } from "react-icons/tb";
import { CLIPS } from "../../lib/media";
import { CLOVERLEAF_THUMB_VIDEO_IDS } from "../../lib/work";
import { WORK_ENTRIES, type WorkEntry } from "../../lib/workIndex";
import InViewVideo from "../media/InViewVideo";
import ReelViewer from "../media/ReelViewer";
import { ArrowRight, ExternalLink, ui } from "../site/ui";
import home from "./home.module.css";

/*
 * "More projects" as a wall of moving work: each tile loops a short muted cut
 * of the project reel (on hover with a mouse, in view on touch screens) and
 * opens the full reel with sound. Copy comes from lib/workIndex.ts.
 */

const ORDER = ["cm-chicken", "513-inspections", "operator-labs", "safi", "jsi-cabinetry", "cloverleaf"];
const PROJECTS = ORDER.map((id) => WORK_ENTRIES.find((e) => e.id === id)).filter(Boolean) as WorkEntry[];

function fileReel(e: WorkEntry) {
  const clip = e.clips.find((c) => c.kind === "file");
  return clip && clip.kind === "file" ? clip : null;
}

export default function ProjectWall() {
  const [open, setOpen] = useState<WorkEntry | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const reel = open ? fileReel(open) : null;

  return (
    <section aria-labelledby="more-title">
      <div className={`${ui.page} ${ui.section} pt-4 md:pt-6`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={ui.label}>More work</p>
            <h2 id="more-title" className={`${ui.h2} mt-3`}>
              More projects
            </h2>
          </div>
          <Link href="/work" className={`${ui.textLink} text-[15px]`}>
            See all projects
          </Link>
        </div>

        <ul className={home.wall}>
          {PROJECTS.map((e, n) => {
            const clip = CLIPS[e.id];
            const isCloverleaf = e.id === "cloverleaf";
            return (
              <li key={e.id} className={home.wallItem} data-wide={n % 4 === 0 || n % 4 === 3 ? "" : undefined}>
                <article className={home.tile} data-play-root>
                  {isCloverleaf ? (
                    <div className={home.tileMosaic} aria-hidden>
                      {CLOVERLEAF_THUMB_VIDEO_IDS.slice(0, 4).map((id) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={id} src={`https://img.youtube.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" />
                      ))}
                    </div>
                  ) : (
                    <InViewVideo
                      src={clip.src}
                      poster={clip.poster}
                      width={clip.width}
                      height={clip.height}
                      className={home.tileVideo}
                    />
                  )}
                  <div className={home.tileShade} aria-hidden />
                  <div className={home.tileMeta}>
                    <p className={home.tileSector}>
                      <span className={home.tileDot} style={{ background: e.accent }} aria-hidden />
                      {e.sector}
                    </p>
                    <h3 className="mt-1.5 text-[20px] font-semibold leading-tight tracking-[-0.01em] text-white md:text-[22px]">
                      {isCloverleaf ? (
                        <Link href="/work/cloverleaf" className={home.tileAction}>
                          {e.title}
                          <span className="sr-only">: customer testimonial case study</span>
                        </Link>
                      ) : (
                        <button type="button" className={home.tileAction} onClick={() => setOpen(e)}>
                          {e.title}
                          <span className="sr-only">: play the project reel</span>
                        </button>
                      )}
                    </h3>
                    <p className={home.tileSummary}>{e.summary}</p>
                  </div>
                  <span className={home.tileBadge} aria-hidden>
                    {isCloverleaf ? (
                      <>
                        Case study <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        <TbPlayerPlayFilled className="h-3 w-3" /> Watch
                      </>
                    )}
                  </span>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      {open && reel ? (
        <ReelViewer title={open.title} src={reel.src} srcSmall={reel.srcSmall} poster={reel.poster} onClose={close}>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-10">
            <div className="max-w-[640px]">
              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-white/60">
                {open.sector} · {open.year}
              </p>
              <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] md:text-[28px]">{open.title}</h2>
              <p className="mt-2 text-[16px] leading-[1.6] text-white/75">{open.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Scope">
                {open.scope.map((s) => (
                  <li key={s.label} className="rounded-full border border-white/20 px-3 py-1 text-[13px] text-white/80">
                    {s.label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {open.cta.map((c) =>
                c.external ? (
                  <ExternalLink
                    key={c.href}
                    href={c.href}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-black transition-colors hover:bg-white/85"
                  >
                    {c.label} <TbArrowUpRight className="h-4 w-4" aria-hidden />
                  </ExternalLink>
                ) : (
                  <Link
                    key={c.href}
                    href={c.href}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-black"
                  >
                    {c.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                ),
              )}
            </div>
          </div>
        </ReelViewer>
      ) : null}
    </section>
  );
}
