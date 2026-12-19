import React from "react";
import Link from "next/link";
import { clipFor, type ReelSlot } from "../../lib/media";
import InViewVideo from "../media/InViewVideo";
import { ArrowRight, ArrowUpRight, ui } from "../site/ui";
import { LineBrowser, LinePhone } from "./LineFrames";
import SectionHead from "./SectionHead";
import home from "./home.module.css";

/*
 * Three case studies as glass cards. Each plays its project video inside a
 * line-drawn phone or browser (on hover with a mouse, in view on touch screens).
 * Wide screens: Wingman stands tall on the left, the two web products stack right.
 */

type Case = {
  id: ReelSlot;
  title: string;
  kind: string;
  href: string;
  summary: string;
  frame: "phone" | "browser";
  tab?: string;
  url?: string;
  tint: string;
  live?: string;
};

const CASES: Case[] = [
  {
    id: "wingman",
    title: "Wingman",
    kind: "iOS app",
    href: "/work/wingman",
    summary: "An AI life coach that personalizes every chat with a 13-metric emotional intelligence profile.",
    frame: "phone",
    tint: "#34d399",
    live: "Live on the App Store",
  },
  {
    id: "biro-labels",
    title: "Biro Sales Inc.",
    kind: "B2B web app",
    href: "/work/biro-labels",
    summary: "A B2B label storefront with fulfillment workflows and admin tools, wired to Stripe and QuickBooks.",
    frame: "browser",
    tab: "Biro Labels",
    url: "birolabels.com",
    tint: "#60a5fa",
  },
  {
    id: "jgmma",
    title: "JGMMA",
    kind: "Brand, web and member app",
    href: "/work/jgmma",
    summary: "Brand, website, and a gamified member app for Jorge Gurgel Mixed Martial Arts, with an owner dashboard.",
    frame: "browser",
    tab: "JGMMA",
    url: "jgmma-web.vercel.app",
    tint: "#ef4444",
  },
];

export default function CaseStudies({ reels }: { reels: Partial<Record<ReelSlot, boolean>> }) {
  return (
    <section id="work" aria-labelledby="work-title" className={home.section}>
      <div className={ui.page}>
        <SectionHead n="01" kicker="Selected work" title="Case studies" id="work-title">
          <Link href="/work" className={home.pill}>
            All projects <ArrowRight className="h-4 w-4" />
          </Link>
        </SectionHead>

        <ol className={home.cases}>
          {CASES.map((cs) => {
            const clip = clipFor(cs.id, reels);
            const video = (
              <InViewVideo src={clip.src} poster={clip.poster} width={clip.width} height={clip.height} />
            );
            return (
              <li key={cs.id} className={home.caseItem} data-layout={cs.frame}>
                <article
                  className={home.case}
                  data-play-root
                  style={{ "--tint": cs.tint } as React.CSSProperties}
                >
                  <div className={home.caseText}>
                    <p className={home.caseKind}>
                      {cs.kind}
                      {cs.live ? <span className={home.caseLive}>{cs.live}</span> : null}
                    </p>
                    <h3 className={home.caseTitle}>
                      <Link href={cs.href} className={home.caseLink}>
                        {cs.title}
                        <span className="sr-only"> case study</span>
                      </Link>
                    </h3>
                    <p className={home.caseSummary}>{cs.summary}</p>
                    <span className={home.caseGo} aria-hidden>
                      Case study <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className={home.caseStage} aria-hidden>
                    {cs.frame === "phone" ? (
                      <LinePhone ar={clip.width / clip.height}>{video}</LinePhone>
                    ) : (
                      <LineBrowser tab={cs.tab ?? cs.title} url={cs.url ?? ""}>
                        {video}
                      </LineBrowser>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
