import React from "react";
import type { GetStaticProps } from "next";
import CaseStudies from "../components/home/CaseStudies";
import JakeOS from "../components/home/JakeOS";
import PosterRail from "../components/home/PosterRail";
import ProjectWall from "../components/home/ProjectWall";
import ProofRow from "../components/home/ProofRow";
import PortraitSlot from "../components/site/PortraitSlot";
import Seo from "../components/site/Seo";
import SitePage from "../components/site/SitePage";
import { Todo, Unconfirmed, willShow } from "../components/site/Todo";
import { ArrowRight, ArrowUpRight, ExternalLink, ui } from "../components/site/ui";
import { REEL_SLOTS, reelFiles, type ReelSlot } from "../lib/media";
import { publicFileExists } from "../lib/server/publicFile";
import { CONTACT, PORTRAIT } from "../lib/siteConfig";

/* ───────────────────────── Data ───────────────────────── */

const HOW_I_WORK = [
  "Research and talk to users.",
  "Design in Figma and prototype in code.",
  "Ship and iterate.",
];

const PORTRAIT_TODO =
  "add your photo as public/jake-portrait.webp (4:5, head-and-shoulders, well lit, transparent or plain background, 1500 px+ tall). It replaces this placeholder on the next build.";

/* ───────────────────────── Page ───────────────────────── */

type Props = { portrait: string | null; reels: Partial<Record<ReelSlot, boolean>> };

export const getStaticProps: GetStaticProps<Props> = async () => {
  const reels: Partial<Record<ReelSlot, boolean>> = {};
  for (const id of REEL_SLOTS) {
    const f = reelFiles(id);
    if (publicFileExists(f.src) && publicFileExists(f.poster)) reels[id] = true;
  }
  return { props: { portrait: publicFileExists(PORTRAIT.home) ? PORTRAIT.home : null, reels } };
};

export default function Home({ portrait, reels }: Props) {
  return (
    <>
      <Seo
        title="Jake Owens: Product Designer who builds"
        description="Product designer in Cincinnati. I design and build apps and web products, from first sketch to live."
        path="/"
      />
      <SitePage>
        <Hero portrait={portrait} />
        <JakeOS reels={reels} portrait={portrait} />
        <CaseStudies reels={reels} />
        <ProjectWall />
        <PosterRail />
        <HowIWork />
        <div className="h-16 md:h-24" aria-hidden />
      </SitePage>
    </>
  );
}

/* ───────────────────────── 1. Hero ───────────────────────── */

function Hero({ portrait }: { portrait: string | null }) {
  return (
    <section aria-labelledby="hero-title" className={`${ui.page} pb-14 pt-6 md:pb-20 md:pt-12`}>
      <div className="grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-5 md:grid-cols-12 md:items-start md:gap-x-8 md:gap-y-0">
        <div className="col-start-1 row-start-1 w-[88px] md:col-span-4 md:col-start-9 md:row-span-2 md:w-full md:max-w-[360px] md:justify-self-end">
          <PortraitSlot src={portrait} priority sizes="(min-width: 768px) 360px, 88px" />
          {!portrait ? (
            <Todo className="mt-3 hidden text-[12px] md:block">{PORTRAIT_TODO}</Todo>
          ) : null}
        </div>

        <p className={`${ui.label} col-start-2 row-start-1 leading-relaxed md:col-span-7 md:col-start-1 md:row-start-1`}>
          <span className="block md:inline">Product Designer</span>
          <span className="hidden md:inline" aria-hidden>
            {" "}·{" "}
          </span>
          <span className="block md:inline">Cincinnati, OH</span>
        </p>

        <div className="col-span-2 row-start-2 md:col-span-8 md:col-start-1 md:row-start-2 md:pt-5">
          <h1
            id="hero-title"
            className="max-w-[17ch] text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[56px]"
          >
            Hi, I&rsquo;m Jake. I design and build software people enjoy using.
          </h1>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.6] text-muted md:text-[18px]">
            I&rsquo;m a product designer in Cincinnati who also ships working apps. I take an idea from
            first sketch to a live product, from Figma to code.
          </p>

          <p className="mt-5 flex items-center gap-2.5 text-[15px] font-medium">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
            Open to remote or hybrid product design roles.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#work" className={ui.btnPrimary}>
              See my work <ArrowRight />
            </a>
            <ExternalLink href={CONTACT.resume} className={ui.btnSecondary} note="PDF, opens in a new tab">
              Resume (PDF) <ArrowUpRight />
            </ExternalLink>
          </div>

          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
            <a href={CONTACT.mailto} className={ui.textLink}>
              {CONTACT.email}
            </a>
            <ExternalLink href={CONTACT.linkedin} className={ui.textLink}>
              LinkedIn
            </ExternalLink>
          </p>

          <ProofRow className="mt-9 md:mt-12" />

          {!portrait ? <Todo className="mt-6 text-[12px] md:hidden">{PORTRAIT_TODO}</Todo> : null}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. How I work (needs sign-off) ───────────────────────── */

function HowIWork() {
  if (!willShow("howIWork")) return null;
  return (
    <section aria-labelledby="how-title" className="border-t border-line">
      <div className={`${ui.page} py-16 md:py-24`}>
        <h2 id="how-title" className={ui.label}>
          How I work
        </h2>
        <Unconfirmed
          flag="howIWork"
          className="mt-6"
          note="do these three steps match how you really work? Confirm or send your own (CONFIRMED.howIWork in lib/siteConfig.ts)."
        >
          <ol className="grid gap-6 md:grid-cols-3">
            {HOW_I_WORK.map((step, n) => (
              <li key={step} className="flex gap-4 text-[18px] font-medium leading-snug md:text-[20px]">
                <span className="pt-1 font-mono text-[13px] text-muted">{String(n + 1).padStart(2, "0")}</span>
                {step}
              </li>
            ))}
          </ol>
        </Unconfirmed>
      </div>
    </section>
  );
}
