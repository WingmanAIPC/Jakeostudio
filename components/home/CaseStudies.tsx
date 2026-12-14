import React from "react";
import Link from "next/link";
import { clipFor, type ReelSlot } from "../../lib/media";
import InViewVideo from "../media/InViewVideo";
import { BrowserFrame, FilmFrame, PhoneFrame } from "../media/Frames";
import { ArrowRight, ui } from "../site/ui";
import home from "./home.module.css";

type Frame = "phone" | "browser" | "film";

const CASES: {
  id: ReelSlot;
  title: string;
  kind: string;
  href: string;
  summary: string;
  frame: Frame;
  url?: string;
  tint: string;
  dark?: boolean;
}[] = [
  {
    id: "wingman",
    title: "Wingman",
    kind: "iOS app",
    href: "/work/wingman",
    summary: "An AI life coach that personalizes every chat with a 13-metric emotional intelligence profile.",
    frame: "phone",
    tint: "#34d399",
  },
  {
    id: "biro-labels",
    title: "Biro Sales Inc.",
    kind: "B2B web app",
    href: "/work/biro-labels",
    summary: "A B2B label storefront with fulfillment workflows and admin tools, wired to Stripe and QuickBooks.",
    frame: "browser",
    url: "birolabels.com",
    tint: "#60a5fa",
  },
  {
    id: "jgmma",
    title: "JGMMA",
    kind: "Brand, web and member app",
    href: "/work/jgmma",
    summary: "Brand, website, and a gamified member app for Jorge Gurgel Mixed Martial Arts, with an owner dashboard.",
    frame: "film",
    url: "jgmma-web.vercel.app",
    tint: "#e8282e",
    dark: true,
  },
];

export default function CaseStudies({ reels }: { reels: Partial<Record<ReelSlot, boolean>> }) {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-24">
      <div className={`${ui.page} ${ui.section}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={ui.label}>Selected work</p>
            <h2 id="work-title" className={`${ui.h2} mt-3`}>
              Case studies
            </h2>
          </div>
          <Link href="/work" className={`${ui.textLink} text-[15px]`}>
            All projects
          </Link>
        </div>

        <ol className="mt-10 grid gap-x-6 gap-y-14 md:mt-14 md:grid-cols-3">
          {CASES.map((cs, n) => {
            const clip = clipFor(cs.id, reels);
            // A recorded walkthrough of a web product always reads as a browser window.
            const frame: Frame = reels[cs.id] && cs.frame === "film" ? "browser" : cs.frame;
            const video = (
              <InViewVideo src={clip.src} poster={clip.poster} width={clip.width} height={clip.height} />
            );
            return (
              <li key={cs.id}>
                <article className={home.case} data-play-root>
                  <div
                    className={home.casePanel}
                    data-frame={frame}
                    data-dark={cs.dark ? "" : undefined}
                    style={{ "--tint": cs.tint } as React.CSSProperties}
                    aria-hidden
                  >
                    <div className={home.caseMedia}>
                      {frame === "phone" ? (
                        <PhoneFrame>{video}</PhoneFrame>
                      ) : frame === "browser" ? (
                        <BrowserFrame url={cs.url}>{video}</BrowserFrame>
                      ) : (
                        <FilmFrame>{video}</FilmFrame>
                      )}
                    </div>
                  </div>
                  <p className={`${ui.label} mt-5`}>
                    {String(n + 1).padStart(2, "0")} <span aria-hidden>·</span> {cs.kind}
                  </p>
                  <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em]">
                    <Link href={cs.href} className={home.caseLink}>
                      {cs.title}
                      <span className="sr-only"> case study</span>
                    </Link>
                  </h3>
                  <p className="mt-2 text-[15.5px] leading-[1.55] text-muted">{cs.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-[15px] font-semibold text-accent" aria-hidden>
                    Read the case study <ArrowRight className={`h-4 w-4 ${home.caseArrow}`} />
                  </span>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
