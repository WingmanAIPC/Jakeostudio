import React from "react";
import type { GetStaticProps } from "next";
import Image from "next/image";
import Link from "next/link";
import PortraitSlot from "../components/site/PortraitSlot";
import Seo from "../components/site/Seo";
import SitePage from "../components/site/SitePage";
import { Todo, Unconfirmed, willShow } from "../components/site/Todo";
import { ArrowRight, ArrowUpRight, ExternalLink, ui } from "../components/site/ui";
import { posterSrc } from "../lib/archive";
import { publicFileExists } from "../lib/server/publicFile";
import { SHOWCASE_SLIDES } from "../lib/showcase";
import { CONTACT, PORTRAIT } from "../lib/siteConfig";
import { WORK_ENTRIES } from "../lib/workIndex";

/* ───────────────────────── Data ───────────────────────── */

const PROOF = [
  { head: "Wingman", text: "Live on the App Store" },
  { head: "1st of 44,000", text: "Adobe Certified Associate US National Championship, 2021" },
  { head: "BFA, Graphic Design", text: "University of Dayton, 2025" },
];

const CASE_STUDIES = [
  {
    id: "wingman",
    title: "Wingman",
    kind: "iOS app",
    href: "/work/wingman",
    summary:
      "An iOS AI life coach that uses a 13-metric emotional intelligence profile to personalize every chat. Live on the App Store.",
    role: "Solo designer and developer",
    tags: ["Product design", "SwiftUI build", "LLM integration"],
    image: "/optimized/wingman-card.webp",
    imageAlt:
      "Two Wingman onboarding screens: a “What more do you look for in life?” picker with options like Love, Confidence and Purpose, and a list of coaching styles such as The Challenger and The Mirror.",
  },
  {
    id: "biro-labels",
    title: "Biro Sales Inc.",
    kind: "B2B web app",
    href: "/work/biro-labels",
    summary:
      "A B2B label storefront, fulfillment workflows, and admin tools, built solo with AI, with Stripe and QuickBooks handoff.",
    role: "Solo designer and developer",
    tags: ["Storefront", "Admin dashboard", "Stripe payments"],
    image: "/optimized/biro-card.webp",
    imageAlt:
      "Biro Labels storefront home page: “Premium Thermal Labels for Commercial Scales” with Shop All Labels and Sign In to Reorder buttons.",
  },
];

const THIRD_CANDIDATES = ["jsi-cabinetry", "jgmma"].map((id) => SHOWCASE_SLIDES.find((s) => s.id === id)!);

const MORE_WORK_IDS = [
  "cm-chicken",
  "513-inspections",
  "operator-labs",
  "safi",
  "jsi-cabinetry",
  "jgmma",
  "cloverleaf",
];

const MORE_WORK = MORE_WORK_IDS.map((id) => WORK_ENTRIES.find((e) => e.id === id)!).filter(Boolean);

const HOW_I_WORK = [
  "Research and talk to users.",
  "Design in Figma and prototype in code.",
  "Ship and iterate.",
];

const PORTRAIT_TODO =
  "add your photo as public/jake-portrait.jpg (friendly head-and-shoulders, well lit, plain or soft background, 1600 px+ long side). It replaces this placeholder on the next build.";

const ARCHIVE_PEEK = ["out-of-sync", "dark-side", "lando-norris"];

/* ───────────────────────── Page ───────────────────────── */

type Props = { portrait: string | null };

export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { portrait: publicFileExists(PORTRAIT.home) ? PORTRAIT.home : null },
});

export default function Home({ portrait }: Props) {
  return (
    <>
      <Seo
        title="Jake Owens: Product Designer who builds"
        description="Product designer in Cincinnati. I design and build apps and web products, from first sketch to live."
        path="/"
      />
      <SitePage>
        <Hero portrait={portrait} />
        <SelectedWork />
        <MoreWork />
        <HowIWork />
        <BeyondProduct />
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

          <Unconfirmed
            flag="openToWork"
            className="mt-5"
            note="OK to show this line publicly? (CONFIRMED.openToWork in lib/siteConfig.ts)"
          >
            <p className="flex items-center gap-2.5 text-[15px] font-medium">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              Open to remote or hybrid product design roles.
            </p>
          </Unconfirmed>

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

          <ul className="mt-9 grid gap-x-6 gap-y-3 border-t border-line pt-5 md:mt-12 md:grid-cols-3">
            {PROOF.map((p) => (
              <li key={p.head} className="text-[15px] leading-snug">
                <span className="font-semibold text-ink">{p.head}</span>
                <span className="text-muted"> · {p.text}</span>
              </li>
            ))}
          </ul>

          {!portrait ? <Todo className="mt-6 text-[12px] md:hidden">{PORTRAIT_TODO}</Todo> : null}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 2. Selected work ───────────────────────── */

function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-24 border-t border-line">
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

        <ol className="mt-10 space-y-14 md:mt-14 md:space-y-20">
          {CASE_STUDIES.map((cs, n) => (
            <li key={cs.id}>
              <article className="group grid items-center gap-6 md:grid-cols-12 md:gap-10">
                <Link
                  href={cs.href}
                  tabIndex={-1}
                  aria-hidden
                  className="block overflow-hidden rounded-site bg-ink/[0.05] md:col-span-7"
                >
                  <Image
                    src={cs.image}
                    alt={cs.imageAlt}
                    width={1600}
                    height={900}
                    sizes="(min-width: 1200px) 680px, (min-width: 768px) 58vw, 100vw"
                    className="aspect-video h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </Link>
                <div className="md:col-span-5">
                  <p className={ui.label}>
                    {String(n + 1).padStart(2, "0")} <span aria-hidden>·</span> {cs.kind}
                  </p>
                  <h3 className="mt-3 text-[26px] font-semibold tracking-[-0.02em] md:text-[30px]">{cs.title}</h3>
                  <p className="mt-3 text-[17px] leading-[1.6] text-muted">{cs.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Role and focus">
                    <li className="inline-flex items-center rounded-full bg-ink px-3 py-1 text-[13px] font-medium text-canvas">
                      {cs.role}
                    </li>
                    {cs.tags.map((t) => (
                      <li key={t} className={ui.chip}>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link href={cs.href} className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold text-accent">
                    Read the case study<span className="sr-only"> about {cs.title}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ol>

        <Todo className="mt-14">
          pick the third case study, <strong>JSI Cabinetry</strong> or <strong>JGMMA</strong>, and send problem /
          process / outcome notes plus 3 to 4 screens. Card copy is ready from the current site:
          {THIRD_CANDIDATES.map((s) => (
            <span key={s.id} className="mt-2 block">
              • {s.title}: {s.subtitle}
            </span>
          ))}
          Until then only two case studies ship; this slot never appears in production.
        </Todo>
      </div>
    </section>
  );
}

/* ───────────────────────── 3. More work (index table) ───────────────────────── */

function MoreWork() {
  return (
    <section aria-labelledby="more-title" className="border-t border-line">
      <div className={`${ui.page} ${ui.section}`}>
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

        <table className="mt-10 w-full border-collapse text-left text-[15px] md:text-[16px]">
          <caption className="sr-only">More projects</caption>
          <thead className="hidden md:table-header-group">
            <tr className={`${ui.label} border-b border-line-strong`}>
              <th scope="col" className="w-[22%] py-3 pr-4 font-medium">Project</th>
              <th scope="col" className="py-3 pr-4 font-medium">What</th>
              <th scope="col" className="w-[20%] py-3 pr-4 font-medium">Type</th>
              <th scope="col" className="w-[14%] py-3 text-right font-medium">Link</th>
            </tr>
          </thead>
          <tbody>
            {MORE_WORK.map((e) => {
              const cta = e.cta[0];
              const internal = cta && !cta.external;
              const linkLabel = internal ? "Case study" : cta?.icon === "play" ? "Watch" : "Visit site";
              return (
                <tr key={e.id} className="border-b border-line align-top">
                  <th scope="row" className="py-4 pr-4 font-semibold md:py-5">
                    {e.title}
                    <span className="mt-1 block font-normal text-muted md:hidden">{e.summary}</span>
                  </th>
                  <td className="hidden py-5 pr-6 text-muted md:table-cell">{e.summary}</td>
                  <td className="hidden py-5 pr-4 text-muted md:table-cell">{e.categories.join(" · ")}</td>
                  <td className="whitespace-nowrap py-4 text-right md:py-5">
                    {cta ? (
                      internal ? (
                        <Link href={cta.href} className="inline-flex min-h-[44px] items-center gap-1.5 font-medium md:min-h-0">
                          {linkLabel}
                          <span className="sr-only">: {e.title}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <ExternalLink href={cta.href} className="inline-flex min-h-[44px] items-center gap-1.5 font-medium md:min-h-0">
                          {linkLabel}
                          <span className="sr-only">: {e.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </ExternalLink>
                      )
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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

/* ───────────────────────── 5. Beyond product ───────────────────────── */

function BeyondProduct() {
  return (
    <section aria-labelledby="beyond-title" className="border-t border-line">
      <div className={`${ui.page} py-12 md:py-16`}>
        <Link
          href="/archive"
          className="group flex flex-col gap-6 rounded-site md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className={ui.label}>Beyond product</p>
            <h2 id="beyond-title" className="mt-3 text-[24px] font-semibold tracking-[-0.02em] md:text-[30px]">
              Posters, motion, and film
            </h2>
            <span className="mt-2 inline-flex items-center gap-2 text-[16px] font-medium text-accent">
              See the archive <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
          <div className="flex gap-3" aria-hidden>
            {ARCHIVE_PEEK.map((slug) => (
              <Image
                key={slug}
                src={posterSrc(slug, 800)}
                alt=""
                width={120}
                height={160}
                sizes="120px"
                className="h-[120px] w-[90px] rounded-[10px] object-cover md:h-[160px] md:w-[120px]"
              />
            ))}
          </div>
        </Link>
      </div>
    </section>
  );
}
