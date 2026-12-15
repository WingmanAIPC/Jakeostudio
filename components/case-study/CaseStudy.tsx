import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Seo from "../site/Seo";
import SitePage from "../site/SitePage";
import { Todo } from "../site/Todo";
import { ArrowRight, ArrowUpRight, ExternalLink, ui } from "../site/ui";
import { IS_PRODUCTION } from "../../lib/siteConfig";

/**
 * Case-study template:
 *   Title + one-line summary · at-a-glance strip · TL;DR
 *   1 Problem · 2 Goals · 3 Process · 4 Solution · 5 Outcome · 6 Next / learned
 *   7 Under the hood (collapsed, for engineers)
 * Body copy stays ≤ 720 px wide at 17 px; media can use the full content column.
 */

export type Glance = { label: string; value: React.ReactNode };

const TLDR_COLS: Record<number, string> = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

export function CaseStudyPage({
  seo,
  title,
  summary,
  icon,
  glance,
  tldr,
  hero,
  children,
  next,
}: {
  seo: { title: string; description: string; path: string };
  title: string;
  /** Max ~25 words */
  summary: string;
  icon?: React.ReactNode;
  glance: Glance[];
  /** A row left undefined is dropped (e.g. a preview-only TODO in production). */
  tldr: { problem?: React.ReactNode; did: React.ReactNode; outcome?: React.ReactNode };
  hero?: React.ReactNode;
  children: React.ReactNode;
  next?: { title: string; href: string };
}) {
  const tldrRows = (
    [
      ["The problem", tldr.problem],
      ["What I did", tldr.did],
      ["The outcome", tldr.outcome],
    ] as const
  ).filter(([, v]) => v !== undefined && v !== null);
  return (
    <>
      <Seo {...seo} type="article" />
      <SitePage>
        <article>
          <header className={`${ui.page} pt-6 md:pt-12`}>
            <Link href="/work" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-muted hover:text-ink">
              <ArrowRight className="h-4 w-4 rotate-180" /> All work
            </Link>
            <div className="mt-4 flex items-start gap-5">
              {icon ? <div className="hidden shrink-0 sm:block">{icon}</div> : null}
              <div>
                <h1 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[56px]">{title}</h1>
                <p className="mt-3 max-w-[36ch] text-[19px] leading-[1.45] text-muted md:text-[22px]">{summary}</p>
              </div>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 md:mt-10 md:flex md:flex-wrap md:gap-x-10">
              {glance.map((g) => (
                <div key={g.label} className={g.label === "Tools" ? "col-span-2 md:max-w-[26rem]" : ""}>
                  <dt className={ui.label}>{g.label}</dt>
                  <dd className="mt-1.5 text-[15px] font-medium leading-snug">{g.value}</dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="tldr-title" className="mt-8 rounded-site border border-line bg-surface p-6 md:mt-10 md:p-8">
              <h2 id="tldr-title" className={ui.label}>
                TL;DR
              </h2>
              <dl className={`mt-4 grid gap-5 md:gap-8 ${TLDR_COLS[tldrRows.length]}`}>
                {tldrRows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[15px] font-semibold">{k}</dt>
                    <dd className="mt-1.5 text-[16px] leading-[1.6] text-muted">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {hero ? <div className="mt-10 md:mt-14">{hero}</div> : null}
          </header>

          <div className={`${ui.page} cs-body mt-6 md:mt-10`}>{children}</div>

          {next ? (
            <nav aria-label="Next case study" className={`${ui.page} pb-6`}>
              <Link
                href={next.href}
                className="group flex items-center justify-between gap-4 rounded-site border border-line p-6 transition-colors hover:bg-ink/[0.03] md:p-8"
              >
                <span>
                  <span className={ui.label}>Next case study</span>
                  <span className="mt-2 block text-[24px] font-semibold tracking-[-0.02em] md:text-[30px]">{next.title}</span>
                </span>
                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
              </Link>
            </nav>
          ) : null}
        </article>
      </SitePage>
    </>
  );
}

/** A numbered section. `previewOnly` sections (TODO-only content) vanish in production and don't take a number. */
export function CsSection({
  id,
  title,
  children,
  previewOnly = false,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  previewOnly?: boolean;
}) {
  if (previewOnly && IS_PRODUCTION) return null;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-unconfirmed={previewOnly ? "" : undefined}
      className="cs-section grid scroll-mt-24 gap-6 border-t border-line py-14 md:grid-cols-12 md:gap-8 md:py-24"
    >
      <div className="md:col-span-3">
        <h2 id={`${id}-title`} className="md:sticky md:top-28">
          <span className={`${ui.label} cs-num block`} aria-hidden />
          <span className="mt-2 block text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[26px]">{title}</span>
        </h2>
      </div>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </section>
  );
}

/** Body copy column: 17 px, ≤ 720 px. */
export function Prose({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`max-w-prose space-y-5 text-[17px] leading-[1.65] text-ink/90 [&_strong]:font-semibold [&_strong]:text-ink ${className}`}>
      {children}
    </div>
  );
}

/** A short titled point inside a section (e.g. one design decision). */
export function Point({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-prose">
      <h3 className="text-[19px] font-semibold tracking-[-0.01em]">{title}</h3>
      <div className="mt-2 space-y-4 text-[17px] leading-[1.65] text-ink/90">{children}</div>
    </div>
  );
}

/** Media with an Apex-style caption row: title left, detail right. */
export function Figure({
  children,
  title,
  detail,
  className = "",
}: {
  children: React.ReactNode;
  title: React.ReactNode;
  detail?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      {children}
      <figcaption className="mt-3 flex flex-col gap-1 text-[15px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <span className="font-medium">{title}</span>
        {detail ? <span className="text-muted sm:text-right">{detail}</span> : null}
      </figcaption>
    </figure>
  );
}

/** A still image in a rounded frame, sized by next/image. */
export function Still({
  src,
  alt,
  width,
  height,
  sizes = "(min-width: 1200px) 860px, (min-width: 768px) 72vw, 100vw",
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-site border border-line bg-ink/[0.04] ${className}`}>
      <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className="h-auto w-full" />
    </div>
  );
}

/** Phone screens side by side, each with its own caption. */
export function ScreenRow({
  screens,
}: {
  screens: { src: string; alt: string; caption: string; width: number; height: number }[];
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-6">
      {screens.map((s) => (
        <li key={s.src}>
          <figure>
            <div className="overflow-hidden rounded-[22px] border border-line-strong bg-black">
              <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(min-width: 768px) 200px, 45vw" className="h-auto w-full" />
            </div>
            <figcaption className="mt-3 text-[15px] leading-snug text-muted">{s.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/** Two-row flow diagram built from theme tokens. */
export function Flow({ rows, label }: { rows: { label: string; sub?: string }[][]; label: string }) {
  return (
    <div role="img" aria-label={label} className="space-y-4 overflow-x-auto rounded-site border border-line p-5 md:p-6">
      {rows.map((row, r) => (
        <div key={r} className="flex min-w-max items-center gap-2.5">
          {row.map((node, i) => (
            <React.Fragment key={node.label}>
              {i > 0 ? <ArrowRight className="h-4 w-4 shrink-0 text-muted" /> : null}
              <span className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-center">
                <span className="block text-[15px] font-medium">{node.label}</span>
                {node.sub ? <span className="block text-[13px] text-muted">{node.sub}</span> : null}
              </span>
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Technical details, closed by default. Designers can skip it; engineers can open it. */
export function UnderTheHood({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="hood-title"
      className="cs-section grid gap-6 border-t border-line py-14 md:grid-cols-12 md:gap-8 md:py-20"
    >
      <div className="md:col-span-3">
        <h2 id="hood-title">
          <span className={`${ui.label} cs-num block`} aria-hidden />
          <span className="mt-2 block text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[26px]">
            Under the hood
          </span>
        </h2>
      </div>
      <details className="cs-details min-w-0 md:col-span-9">
        <summary className="inline-flex min-h-[48px] cursor-pointer items-center gap-3 rounded-full border border-line-strong px-5 text-[15px] font-medium transition-colors hover:bg-ink/[0.05]">
          Technical details for engineers
          <svg className="cs-chevron h-4 w-4 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="mt-10 space-y-12">{children}</div>
      </details>
    </section>
  );
}

/** Muted, looping clip: plays only while on screen, never with reduced motion. Has native controls. */
export function LoopingClip({
  sources,
  poster,
  label,
  width,
  height,
  className = "",
}: {
  sources: { src: string; type: string }[];
  poster: string;
  label: string;
  width: number;
  height: number;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={`block h-auto w-full bg-black ${className}`}
      width={width}
      height={height}
      poster={poster}
      preload="none"
      muted
      loop
      playsInline
      controls
      aria-label={label}
    >
      {sources.map((s) => (
        <source key={s.src} src={s.src} type={s.type} />
      ))}
    </video>
  );
}

/** "What it replaced" style list as quiet chips. */
export function ChipList({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {items.map((t) => (
        <li key={t} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[15px]">
          {t}
        </li>
      ))}
    </ul>
  );
}

export { Todo, ExternalLink, ArrowUpRight, ui };
