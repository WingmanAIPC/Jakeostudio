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

/*
 * Written from Jake's own description (Dec 19). Anything he hasn't covered stays a
 * preview-only TODO; production drops those sections instead of showing blanks.
 */

export default function Jgmma() {
  return (
    <CaseStudyPage
      seo={{
        title: "JGMMA case study | Jake Owens",
        description:
          "Website, business dashboards, and member app for JGMMA, a jiu jitsu studio in West Chester, Ohio, unified in one place and connected to Stripe.",
        path: "/work/jgmma",
      }}
      title="JGMMA"
      summary="Website, business dashboards, and member app for a jiu jitsu studio, with its operations unified in one place."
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
        problem: "A jiu jitsu studio running on WooCommerce, with its business operations scattered across separate tools.",
        did: "A new website, a business operations dashboard for the owners, a separate one for employees, and a member app with training tracking and a leaderboard.",
        outcome: "The owners manage the business from one dashboard, connected to Stripe, with every subscription migrated over securely.",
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
          <ChipList
            label="Scope"
            items={["Website", "Owner dashboard", "Employee dashboard", "Member app", "Stripe and subscription migration"]}
          />
          <Point title="A website with a better experience">
            <p>A much more updated and improved experience than the old WooCommerce site.</p>
          </Point>
          <Point title="One dashboard for the owners, one for employees">
            <p>
              The owner dashboard is tailored to how the business runs and unifies its tools in one place. Employees get a
              separate dashboard of their own.
            </p>
          </Point>
          <Point title="A member app">
            <p>Members track their training and time at the gym, and see themselves on a leaderboard.</p>
          </Point>
          <div className="grid gap-6 md:grid-cols-2">
            <Figure title="Website" detail="Walkthrough, muted">
              <div className="overflow-hidden rounded-site border border-line bg-black">
                <LoopingClip
                  sources={[{ src: "/jakeos/slots/jgmma-site.mp4", type: "video/mp4" }]}
                  poster="/jakeos/slots/jgmma-site.jpg"
                  label="JGMMA website walkthrough"
                  width={1280}
                  height={800}
                />
              </div>
            </Figure>
            <Figure title="Owner dashboard" detail="Walkthrough, muted">
              <div className="overflow-hidden rounded-site border border-line bg-black">
                <LoopingClip
                  sources={[{ src: "/jakeos/slots/jgmma-dashboard.mp4", type: "video/mp4" }]}
                  poster="/jakeos/slots/jgmma-dashboard.jpg"
                  label="JGMMA business dashboard walkthrough"
                  width={1280}
                  height={800}
                />
              </div>
            </Figure>
          </div>
        </div>
      </CsSection>

      <CsSection id="problem" title="Problem">
        <Prose>
          <p>
            JGMMA is a jiu jitsu studio that ran on WooCommerce, and a lot of its business operations were scattered
            across separate places.
          </p>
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

      <CsSection id="outcome" title="Outcome">
        <Prose>
          <p>
            The dashboard brings the studio&rsquo;s tools into one place to manage the business. It&rsquo;s connected
            to Stripe, and I migrated all of the subscriptions over to the new business dashboard securely.
          </p>
          <Todo>launch status and any client feedback, if you want them here.</Todo>
        </Prose>
      </CsSection>
    </CaseStudyPage>
  );
}
