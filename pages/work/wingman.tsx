import React from "react";
import Image from "next/image";
import {
  CaseStudyPage,
  ChipList,
  CsSection,
  Figure,
  Flow,
  LoopingClip,
  Point,
  Prose,
  ScreenRow,
  Still,
  Todo,
  UnderTheHood,
  ui,
  ExternalLink,
  ArrowUpRight,
} from "../../components/case-study/CaseStudy";
import { Unconfirmed } from "../../components/site/Todo";
import YouTubeEmbed from "../../components/site/YouTubeEmbed";
import { APP_STORE_URL } from "../../lib/siteConfig";

/* ───────────────────────── EQ profile ───────────────────────── */

const EQ_METRICS = [
  {
    name: "COMM_DIRECTNESS",
    description: "How directly you communicate",
    range: "Direct ↔ Indirect",
  },
  {
    name: "COMM_EMPATHY",
    description: "How much you lead with emotional understanding",
    range: "Analytical ↔ Empathetic",
  },
  {
    name: "EMO_INTENSITY",
    description: "How strongly you feel emotions",
    range: "Reserved ↔ Intense",
  },
  {
    name: "EMO_REGULATION",
    description: "How you manage emotional reactions",
    range: "Reactive ↔ Regulated",
  },
  {
    name: "REASSURANCE_NEED",
    description: "How much outside validation you need",
    range: "Self-assured ↔ Reassurance-seeking",
  },
  {
    name: "COMM_DETAIL_LEVEL",
    description: "Detail or big picture",
    range: "Big picture ↔ Detail-oriented",
  },
  {
    name: "THINKING_SYSTEMATIC",
    description: "Structured or intuitive reasoning",
    range: "Intuitive ↔ Systematic",
  },
  {
    name: "CONFLICT_AVOIDANCE",
    description: "Whether you avoid or engage conflict",
    range: "Engages ↔ Avoids",
  },
  {
    name: "CONFLICT_DIRECTNESS",
    description: "How directly you address conflict",
    range: "Indirect ↔ Confrontational",
  },
  {
    name: "THINKING_ABSTRACTION",
    description: "Concrete or abstract thinking",
    range: "Concrete ↔ Abstract",
  },
  {
    name: "THINKING_VALUE_ORIENTATION",
    description: "Logic-driven or values-driven decisions",
    range: "Logic ↔ Values",
  },
  {
    name: "SOCIAL_ENERGY",
    description: "Where you get your energy",
    range: "Introverted ↔ Extroverted",
  },
  {
    name: "CONFLICT_COLLABORATION",
    description: "Solving problems alone or together",
    range: "Independent ↔ Collaborative",
  },
];

/** Sample profile shape (values from the original page's sample radar). */
const SAMPLE_VALUES = [
  0.28, 0.49, 0.2, 0.29, 0.28, -0.04, -0.35, 0.24, 0.49, 0.7, 0.23, -0.25, 0.63,
];

function RadarDiagram() {
  const cx = 150;
  const cy = 150;
  const maxR = 120;
  const n = EQ_METRICS.length;
  const pt = (i: number, r: number) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const data = SAMPLE_VALUES.map((v, i) => pt(i, ((v + 1) / 2) * maxR));
  return (
    <svg
      viewBox="0 0 300 300"
      className="mx-auto w-full max-w-[320px]"
      aria-hidden
    >
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon
          key={r}
          points={Array.from({ length: n }, (_, i) =>
            pt(i, r * maxR).join(","),
          ).join(" ")}
          fill="none"
          style={{ stroke: "var(--line)" }}
        />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pt(i, maxR);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            style={{ stroke: "var(--line)" }}
          />
        );
      })}
      <path
        d={
          data.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ") + " Z"
        }
        style={{
          fill: "rgb(var(--accent-rgb) / 0.14)",
          stroke: "var(--accent)",
        }}
        strokeWidth={1.5}
      />
      {data.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3} style={{ fill: "var(--accent)" }} />
      ))}
    </svg>
  );
}

/* ───────────────────────── Screens ───────────────────────── */

/** Current build (Dec 2026), exported from the simulator. */
const SCREENS = [
  {
    src: "/optimized/wingman-v2-home.webp",
    alt: "Wingman home screen: “Good Evening”, a Today's Insight card reading “Trust your intuition while staying open to others' perspectives”, a Daily Check-in card with 4 quick questions, an EQ profile card for The Visionary, and a bar chart of this week's moods.",
    caption: "Home: today's insight, a four-question check-in, your EQ type, and the week's moods.",
  },
  {
    src: "/optimized/wingman-v2-eq-profile.webp",
    alt: "Your EQ screen: a purple character above the type name The Visionary, “You see the big picture and where things could go”, buttons for Meet the types and Compare with friends, and a list of superpowers such as Very big-picture and Strongly outspoken.",
    caption: "Your EQ: the profile becomes a type, with the strengths behind it.",
  },
  {
    src: "/optimized/wingman-v2-chat.webp",
    alt: "Chat about connecting with coworkers: Wingman suggests a few low-pressure ways in, and a note below the reply reads “Remembered: Wants to feel closer to their coworkers”.",
    caption: "Chat: advice shaped by your profile, and Wingman remembers what matters.",
  },
  {
    src: "/optimized/wingman-v2-chat-reply.webp",
    alt: "The same chat continues: after “That second one feels hard for me”, Wingman offers smaller steps, with suggested replies such as “What would I even say?” and “Help me plan Monday” above the message box.",
    caption: "Follow-ups: smaller steps when something feels hard, and replies to tap.",
  },
].map((s) => ({ ...s, width: 720, height: 1565 }));

/** Check-in frames from an earlier build. */
const CHECKIN_SCREENS = [
  {
    src: "/optimized/wingman-screen-home.webp",
    alt: "Wingman home screen: “Good Evening, Jake”, a row of five mood faces, the Wingman button, and an EQ profile card showing Communication Directness +2.9 on a small radar.",
    caption: "Home: rate your mood, tap Wingman to chat, see your EQ profile.",
  },
  {
    src: "/optimized/wingman-screen-checkin.webp",
    alt: "Daily check-in question: “I get energy from new ideas, possibilities, and ‘what if’ scenarios”, with five colored answer dots from red to green.",
    caption: "Check-in: one statement at a time, answered on a 1 to 5 scale.",
  },
  {
    src: "/optimized/wingman-screen-checkin-done.webp",
    alt: "Green confirmation screen: “Check In Completed. Your Wingman is Now Updated”, with a Continue button.",
    caption: "Done: the profile updates right away.",
  },
  {
    src: "/optimized/wingman-screen-insight.webp",
    alt: "Home screen with a daily insight card that reads “You have a unique way of seeing what others might miss”, above the Wingman button and EQ profile.",
    caption: "Daily insight: immediate value, then an easy path into chat.",
  },
].map((s) => ({ ...s, width: 324, height: 640 }));

/* ───────────────────────── Page ───────────────────────── */

export default function Wingman() {
  return (
    <CaseStudyPage
      seo={{
        title: "Wingman case study | Jake Owens",
        description:
          "Wingman is an iOS AI life coach built around a 13-metric emotional intelligence profile. Designed and built solo by Jake Owens. Live on the App Store.",
        path: "/work/wingman",
      }}
      title="Wingman"
      summary="iOS AI life coach that learns how you think."
      icon={
        <Image
          src="/optimized/wingman-icon.webp"
          alt="Wingman app icon"
          width={96}
          height={95}
          className="h-20 w-20 md:h-24 md:w-24"
          priority
        />
      }
      glance={[
        { label: "Role", value: "Solo designer & developer" },
        { label: "Timeline", value: "2024 to present (ongoing)" },
        { label: "Platform", value: "iOS (SwiftUI)" },
        {
          label: "Tools",
          value:
            "SwiftUI, Xcode, Figma, OpenRouter, Supabase, Cursor, Claude Code",
        },
        {
          label: "Live",
          value: (
            <ExternalLink href={APP_STORE_URL} className={ui.textLink}>
              App Store
            </ExternalLink>
          ),
        },
      ]}
      tldr={{
        problem:
          "Generic AI chat knows nothing about you, so its advice often doesn't land.",
        did: "I designed and built a native iOS app around a 13-metric emotional intelligence profile. A short daily check-in updates it, and every chat uses it.",
        outcome: (
          <>
            Live on the App Store and still in active development.
            <Todo className="mt-3 text-[12px]">
              add 1 to 2 real numbers (downloads, ratings, active testers,
              retention) or a user quote. Only numbers you can back up.
            </Todo>
          </>
        ),
      }}
      hero={
        <Figure title="Onboarding" detail="From the Wingman launch commercial">
          <Still
            src="/optimized/wingman-card.webp"
            alt="Two Wingman onboarding screens: a “What more do you look for in life?” picker with options like Love, Confidence and Purpose, and a list of coaching styles such as The Challenger and The Mirror."
            width={1600}
            height={900}
            sizes="(min-width: 1200px) 1136px, 100vw"
            priority
          />
        </Figure>
      }
      next={{ title: "Biro Sales Inc.", href: "/work/biro-labels" }}
    >
      {/* 1 ── Problem */}
      <CsSection id="problem" title="Problem">
        <Prose>
          <p>
            The smartest AI models know nothing about you. Every chat starts
            fresh, or is shaped by memory you can&rsquo;t see. Without knowing
            who you are, they miss the nuance that makes advice land.
          </p>
          <p>
            Wingman started from a personal realization. AI as a coach or
            thinking partner is powerful, but only when it understands your
            emotional patterns and how you communicate.
          </p>
        </Prose>
        <h3 className={`${ui.label} mt-10`}>What Wingman replaces</h3>
        <div className="mt-4">
          <ChipList
            label="What Wingman replaces"
            items={[
              "Generic AI chat with no user context",
              "Impersonal, scripted therapy apps",
              "Journaling apps with no intelligent feedback",
              "Several AI subscriptions for different jobs",
            ]}
          />
        </div>
        <Unconfirmed
          flag="wingmanResearchStat"
          className="mt-10 max-w-prose"
          note="add a link or citation for the 68% figure (the source of the chart), or delete this block. Flip CONFIRMED.wingmanResearchStat once it has a source."
        >
          <Figure
            title="68% of ChatGPT usage falls under practical guidance"
            detail="Source: [citation needed]"
          >
            <Still
              src="/optimized/openai-chart.webp"
              alt="Bar chart of ChatGPT usage categories: practical guidance, writing, seeking information, and other."
              width={633}
              height={315}
              sizes="720px"
            />
          </Figure>
          <p className="mt-4 text-[17px] leading-[1.65]">
            That is the kind of help where personal context matters most, and
            where Wingman focuses.
          </p>
        </Unconfirmed>
      </CsSection>

      {/* 2 ── Who it's for / goals (needs Jacob's input) */}
      <CsSection id="goals" title="Who it's for and goals" previewOnly>
        <Todo>
          one line on the target user (the old page implied a new grad dealing
          with uncertainty but never defined users), plus 2 to 3 goals, for
          example “a check-in that takes under a minute” or “advice that feels
          personal”.
        </Todo>
      </CsSection>

      {/* 3 ── Process */}
      <CsSection id="process" title="Process">
        <div className="space-y-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
            <Point title="A daily check-in people will actually do">
              <p>
                Each day starts with a 1 to 5 mood rating and a few short
                statements, also answered 1 to 5. Every answer nudges the
                profile a little, so it improves over time instead of resetting
                each chat.
              </p>
              <p>
                The bar was low friction: a few taps to log how you feel, an
                immediate daily insight, then an obvious path into a
                conversation.
              </p>
            </Point>
            <div className="grid w-full max-w-[360px] grid-cols-2 gap-3">
              {CHECKIN_SCREENS.slice(1, 3).map((s) => (
                <div
                  key={s.src}
                  className="overflow-hidden rounded-[18px] border border-line-strong bg-black"
                >
                  <Image
                    src={s.src}
                    alt={s.alt}
                    width={324}
                    height={640}
                    sizes="170px"
                    className="h-auto w-full"
                  />
                </div>
              ))}
            </div>
          </div>

          <Point title="The profile is the product">
            <p>
              The EQ profile loads into the AI&rsquo;s instructions at the start
              of every chat. Different profiles get meaningfully different
              replies: in tone, depth, structure, and the kind of support
              offered.
            </p>
            <blockquote className="border-l-2 border-accent pl-4 text-[18px] font-medium leading-snug">
              The &ldquo;UI&rdquo; of an AI product isn&rsquo;t only screens.
              It&rsquo;s the prompt architecture that shapes every interaction.
            </blockquote>
          </Point>

          <Point title="Closed context, on purpose">
            <p>
              Web search is off. News and search-engine noise can skew answers,
              so keeping the model in a closed context keeps replies steadier
              and closer to your profile.
            </p>
          </Point>

          <Point title="Native iOS">
            <p>
              Built in SwiftUI for the personal feel of having your coach on
              your own phone.
            </p>
          </Point>

          <Todo>
            add 1 to 3 real design artifacts: early sketches or Figma frames, an
            option you rejected and why, and anything you changed after testing
            with real people.
          </Todo>
        </div>
      </CsSection>

      {/* 4 ── Solution */}
      <CsSection id="solution" title="Solution">
        <Prose>
          <p>
            The current build turns the profile into something you can see:
            check in, read today&rsquo;s insight, meet your EQ type, then talk
            it through with Wingman.
          </p>
        </Prose>
        <div className="mt-8">
          <ScreenRow screens={SCREENS} />
          <p className="mt-4 text-[14px] text-muted">
            Screens from the current build.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-[minmax(0,260px)_1fr] md:items-start">
          <div className="mx-auto w-full max-w-[240px] md:max-w-none">
            <Figure title="Walkthrough" detail="Muted, 12 s">
              <div className="overflow-hidden rounded-[22px] border border-line-strong">
                <LoopingClip
                  label="Wingman app walkthrough: launch screen, home, EQ type, and a chat with follow-ups"
                  poster="/optimized/wingman-v2-walkthrough-poster.webp"
                  width={886}
                  height={1920}
                  sources={[
                    {
                      src: "/reels/wingman.mp4",
                      type: "video/mp4",
                    },
                  ]}
                />
              </div>
            </Figure>
          </div>
          <div className="max-w-prose">
            <h3 className="text-[19px] font-semibold">
              What the walkthrough shows
            </h3>
            <p className="mt-2 text-[16px] leading-[1.65] text-muted">
              Text description, since the recording has no sound.
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-[17px] leading-[1.6]">
              <li>The app opens on the Wingman mark.</li>
              <li>
                Home shows today&rsquo;s insight, a four-question daily
                check-in, the EQ type card, and this week&rsquo;s moods.
              </li>
              <li>
                Your EQ shows the type, The Visionary, and the superpowers
                behind it.
              </li>
              <li>
                A chat about connecting with coworkers, where Wingman remembers
                the goal and offers smaller steps when one feels hard.
              </li>
            </ol>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-start">
          <Figure title="The EQ profile" detail="Sample shape">
            <div className="rounded-site border border-line p-4">
              <RadarDiagram />
            </div>
            <p className="mt-3 text-[15px] leading-snug text-muted">
              13 sliders from -1 to +1 describing how you communicate and handle
              emotions. Your shape shifts with each check-in.
            </p>
          </Figure>
          <div>
            <h3 className="text-[19px] font-semibold">
              What the 13 sliders measure
            </h3>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {EQ_METRICS.map((m) => (
                <li
                  key={m.name}
                  className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="text-[16px]">{m.description}</span>
                  <span className="text-[14px] text-muted">{m.range}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Figure
          className="mt-14"
          title="Launch commercial"
          detail="YouTube · loads when you press play"
        >
          <YouTubeEmbed videoId="Ag7EAF_djj4" title="Wingman commercial" />
        </Figure>
        <Todo className="mt-4">
          captions file (or a short transcript) for the commercial, if you have
          one.
        </Todo>
      </CsSection>

      {/* 5 ── Outcome */}
      <CsSection id="outcome" title="Outcome">
        <Prose>
          <p>
            <strong>
              Wingman is live on the App Store and in active development.
            </strong>{" "}
            I presented the launch commercial in class, and it drew visible
            reactions.
          </p>
        </Prose>
        <Unconfirmed
          flag="wingmanOutcomeLine"
          className="mt-6 max-w-prose"
          note="approve this wording (it replaces “The best mental health tool for a 23-year-old new grad…”) or send a real user quote."
        >
          <p className="text-[17px] leading-[1.65]">
            Conversations feel more personal, and the daily check-in builds a
            habit of reflection that generic AI chat does not.
          </p>
        </Unconfirmed>
        <div className="mt-6 max-w-prose space-y-4">
          <Todo>
            write the current status: what the latest update added and when it
            shipped (replaces the old “New update coming May 2026” line).
          </Todo>
          <Todo>
            confirm the exact App Store title and subtitle so this page matches
            the listing.
          </Todo>
        </div>
        <ExternalLink
          href={APP_STORE_URL}
          className="mt-8 inline-flex min-h-[52px] items-center gap-3 rounded-site bg-ink px-5 text-canvas transition-colors hover:bg-ink/85"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
          >
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
          </svg>
          <span className="text-[15px] font-semibold">
            Get Wingman on the App Store
          </span>
          <ArrowUpRight />
        </ExternalLink>
      </CsSection>

      {/* 6 ── Learned */}
      <CsSection id="learned" title="What I learned">
        <div className="space-y-10">
          <Point title="Build to learn">
            <p>
              I learned SwiftUI by building Wingman. I started with
              Xcode&rsquo;s beta AI features, then moved to Cursor and Claude
              Code working side by side.
            </p>
            <p>
              I treat AI tools like a team I direct. That lets one person design
              the UX, build native screens, run the backend, and iterate
              quickly.
            </p>
          </Point>
          <Point title="An honest reflection">
            <p>
              Wingman was built to be a breakout product. I formed a business
              around it, entered pitch competitions, and approached investors.
              It didn&rsquo;t take off.
            </p>
            <p>
              Fundraising pitches and speaking to crowds were new to me, and a
              deeply personal tool is hard to market. The journey was still
              worth it: networking, failing at pitches, and the people I met
              along the way. Wingman is still the first place I go when
              I&rsquo;m stuck in my own head.
            </p>
          </Point>
          <Todo>
            add 1 to 2 design lessons, for example what you would test with
            users next.
          </Todo>
        </div>
      </CsSection>

      {/* 7 ── Under the hood */}
      <UnderTheHood>
        <div>
          <h3 className="text-[19px] font-semibold">
            The 13-metric EQ framework
          </h3>
          <Prose className="mt-3">
            <p>
              The framework condenses several open-source emotional intelligence
              frameworks based on{" "}
              <ExternalLink
                href="https://openpsychometrics.org/"
                className={ui.textLink}
              >
                openpsychometrics.org
              </ExternalLink>
              . It scores 13 dimensions from -1.0 to +1.0, with a baseline of 0.
            </p>
            <p>
              Daily check-in questions use a Likert scale with calibrated
              weights. Each question shifts specific metrics, so the profile is
              fine-tuned the more someone uses the app.
            </p>
            <p>
              When a chat starts, the full profile loads into the system prompt
              with personalization settings (name, age, sex, personality type).
              The model reads the metrics as user-specific emotional context.
            </p>
          </Prose>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
              <caption className="sr-only">
                EQ metrics with their internal names
              </caption>
              <thead>
                <tr className={`${ui.label} border-b border-line-strong`}>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    #
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Internal name
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Measures
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Range
                  </th>
                </tr>
              </thead>
              <tbody>
                {EQ_METRICS.map((m, i) => (
                  <tr key={m.name} className="border-b border-line">
                    <td className="py-2 pr-4 font-mono text-[13px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td className="py-2 pr-4 font-mono text-[13px]">
                      {m.name}
                    </td>
                    <td className="py-2 pr-4">{m.description}</td>
                    <td className="py-2 text-muted">{m.range}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-[19px] font-semibold">System overview</h3>
          <div className="mt-4">
            <Flow
              label="System overview. Chat: iOS app (SwiftUI) to OpenRouter (API gateway) to Kimi K2.5 (LLM provider). Profile: daily check-in (Likert questions) to EQ engine (13-metric calculation) to system prompt (profile injection)."
              rows={[
                [
                  { label: "iOS app", sub: "SwiftUI" },
                  { label: "OpenRouter", sub: "API gateway" },
                  { label: "Kimi K2.5", sub: "LLM provider" },
                ],
                [
                  { label: "Daily check-in", sub: "Likert questions" },
                  { label: "EQ engine", sub: "13-metric calc" },
                  { label: "System prompt", sub: "Profile injection" },
                ],
              ]}
            />
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          <Point title="Model choice: OpenRouter">
            <p>
              OpenRouter gives one API for switching models as the landscape
              changes. The current model is Kimi K2.5, chosen for scoring
              highest on emotional intelligence benchmarks while staying in the
              top 10 for general intelligence. Earlier versions used Kimi K2
              (before image support) and GPT 5.2 for multimodal.
            </p>
          </Point>
          <Point title="Cloud over local LLMs">
            <p>
              Local models worked for prototyping, but cloud services were the
              clear path for a public iOS release. The product is a prompt
              service: token cost scales with use, and the cloud keeps quality
              consistent across devices.
            </p>
          </Point>
          <Point title="Building solo with AI tools">
            <p>
              Python from AP Computer Science Principles (scored a 5) was the
              foundation. Block-coding concepts from high school carried over
              into structuring work for AI coding tools.
            </p>
          </Point>
          <Point title="Stack">
            <p>
              SwiftUI, Xcode, OpenRouter API, Kimi K2.5, Figma, Supabase,
              Docker, Cursor, Claude Code.
            </p>
          </Point>
        </div>
      </UnderTheHood>
    </CaseStudyPage>
  );
}
