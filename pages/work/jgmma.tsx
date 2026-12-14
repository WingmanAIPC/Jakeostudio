import React from "react";
import { TbKarate } from "react-icons/tb";
import {
  CaseStudyPage,
  ChipList,
  CsSection,
  ExternalLink,
  Figure,
  LoopingClip,
  Point,
  Prose,
  Todo,
  ui,
} from "../../components/case-study/CaseStudy";
import { IS_PRODUCTION } from "../../lib/siteConfig";

/*
 * Facts only (lib/workIndex.ts, lib/showcase.ts). Everything else is a preview-only
 * TODO for Jake; production drops those rows and sections instead of showing blanks.
 */
const draft = (node: React.ReactNode) => (IS_PRODUCTION ? undefined : node);

export default function Jgmma() {
  return (
    <CaseStudyPage
      seo={{
        title: "JGMMA case study | Jake Owens",
        description:
          "Brand, website, and member platform for Jorge Gurgel Mixed Martial Arts in West Chester, Ohio, with a gamified member app and an owner dashboard.",
        path: "/work/jgmma",
      }}
      title="JGMMA"
      summary="Brand, website, and member platform for Jorge Gurgel Mixed Martial Arts, with an owner dashboard for check-ins, members, and orders."
      icon={
        <span
          className="grid h-20 w-20 place-items-center rounded-[22px] bg-[#e8282e] text-white md:h-24 md:w-24"
          aria-hidden
        >
          <TbKarate className="h-10 w-10 md:h-12 md:w-12" />
        </span>
      }
      glance={[
        { label: "Client", value: "Jorge Gurgel Mixed Martial Arts" },
        { label: "Location", value: "West Chester, OH" },
        { label: "Year", value: "2026" },
        {
          label: "Live",
          value: (
            <ExternalLink href="https://jgmma-web.vercel.app" className={ui.textLink}>
              jgmma-web.vercel.app
            </ExternalLink>
          ),
        },
      ]}
      tldr={{
        problem: draft(<Todo>what the gym needed before this project, in one or two sentences.</Todo>),
        did: "Brand identity, a website, a gamified member app that gives XP for every check-in, and an owner dashboard for check-ins, members, and orders.",
        outcome: draft(<Todo>what changed for the gym and its members (real results only).</Todo>),
      }}
      hero={
        <Figure title="Project reel" detail="Brand, website, member app, and dashboard">
          <div className="overflow-hidden rounded-site border border-line bg-black">
            <LoopingClip
              sources={[{ src: "/showcase/jgmma-720.mp4", type: "video/mp4" }]}
              poster="/optimized/clips/jgmma.webp"
              label="JGMMA project reel"
              width={1280}
              height={720}
            />
          </div>
        </Figure>
      }
      next={{ title: "Wingman", href: "/work/wingman" }}
    >
      <CsSection id="scope" title="What I made">
        <div className="space-y-10">
          <ChipList label="Scope" items={["Brand identity", "Website", "Member app", "Owner dashboard"]} />
          <Point title="XP for every check-in">
            <p>Members level up a fight card each time they show up.</p>
          </Point>
          <Point title="An owner dashboard">
            <p>Check-ins, members, and orders for the gym&rsquo;s owner.</p>
          </Point>
          <Todo>
            add 3 to 4 stills (brand marks, website home, member app, dashboard) and I&rsquo;ll place them here.
          </Todo>
        </div>
      </CsSection>

      <CsSection id="problem" title="Problem" previewOnly>
        <Prose>
          <Todo>the gym&rsquo;s situation before: how members checked in, how orders and memberships were tracked.</Todo>
        </Prose>
      </CsSection>

      <CsSection id="process" title="Process" previewOnly>
        <Prose>
          <Todo>brand exploration, how the XP and fight-card system works, and 2 to 3 design decisions.</Todo>
        </Prose>
      </CsSection>

      <CsSection id="role" title="Role, timeline, tools" previewOnly>
        <Prose>
          <Todo>your role (solo or with a team), the timeline, and the stack.</Todo>
        </Prose>
      </CsSection>

      <CsSection id="outcome" title="Outcome" previewOnly>
        <Prose>
          <Todo>launch status and any real results or client feedback.</Todo>
        </Prose>
      </CsSection>
    </CaseStudyPage>
  );
}
