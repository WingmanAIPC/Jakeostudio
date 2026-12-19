import React from "react";
import { SiTypescript } from "react-icons/si";
import {
  TbAlertTriangle,
  TbArrowBackUp,
  TbArrowLeft,
  TbArrowRight,
  TbArrowUpRight,
  TbBolt,
  TbCheck,
  TbChevronDown,
  TbChevronRight,
  TbCircleCheck,
  TbCircleX,
  TbCopy,
  TbDots,
  TbFiles,
  TbGitBranch,
  TbGitFork,
  TbInfinity,
  TbLayoutDashboard,
  TbLayoutSidebar,
  TbLayoutSidebarRight,
  TbMessage,
  TbMicrophone,
  TbPaperclip,
  TbPlus,
  TbPuzzle,
  TbSearch,
  TbSettings,
  TbFilter,
  TbWand,
  TbWaveSine,
  TbWorld,
  TbX,
} from "react-icons/tb";
import type { Slots } from "../../../../lib/jakeosSlots";
import { slotClip } from "../../../../lib/jakeosSlots";
import { at, Code, Page, prog, SceneVideo, Status, typed, Win } from "./kit";
import { SITES } from "./sites";
import type { SceneDef, SceneFactory, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 6, Grok Build: drawn after the layout Jake actually works in. Agents
 * sidebar on the left, the agent's conversation, the editor, and the file tree
 * with git colours on the right, with the status bar along the bottom.
 * The agent adds the Stripe-to-QuickBooks handoff to the Biro Labels checkout
 * webhook, Jake accepts it, and Chrome opens the store, then (once its
 * recording is dropped in) the admin dashboard Biro's staff run it from.
 */

const T = { edit: 2600, accept: 6400, chrome: 7400 };
const STORE = 1500;
const DASH = 18500; // store + admin on screen for 20 s together

const BEFORE = [
  'import { stripe } from "@/lib/stripe";',
  'import { supabase } from "@/lib/supabase";',
  'import { sendToQuickBooks } from "@/lib/quickbooks";',
  "",
  "export async function POST(req: Request) {",
  "  const event = stripe.webhooks.constructEvent(",
  "    await req.text(),",
  '    req.headers.get("stripe-signature")!,',
  "    process.env.STRIPE_WEBHOOK_SECRET!,",
  "  );",
  "",
];
const ADDED = [
  '  if (event.type === "checkout.session.completed") {',
  "    const session = event.data.object;",
  "    const { data: order } = await supabase",
  '      .from("orders")',
  '      .update({ status: "paid" })',
  '      .eq("stripe_session_id", session.id)',
  "      .select()",
  "      .single();",
  "    await sendToQuickBooks(order);",
  "  }",
  "",
];
const AFTER = ["  return Response.json({ received: true });", "}"];

const ASK = "When a Stripe checkout completes, mark the order paid and hand it to QuickBooks.";
const SAY = "Done. Paid orders now go straight to QuickBooks, and the typecheck passes.";

const STEPS: { at: number; done: number; text: string }[] = [
  { at: 1600, done: 2300, text: "Read lib/quickbooks.ts" },
  { at: 2400, done: 5200, text: "Edit app/api/webhooks/stripe/route.ts" },
  { at: 5300, done: 5900, text: "Run npm run typecheck" },
];

/* The file tree, git colours as in Grok Build: M modified (orange), U untracked (green) */
const FILES: { name: string; depth: number; folder?: boolean; open?: boolean; git?: "M" | "U"; on?: boolean }[] = [
  { name: ".claude", depth: 0, folder: true },
  { name: "app", depth: 0, folder: true, open: true, git: "M" },
  { name: "admin", depth: 1, folder: true },
  { name: "api/webhooks/stripe", depth: 1, folder: true, open: true, git: "M" },
  { name: "route.ts", depth: 2, git: "M", on: true },
  { name: "shop", depth: 1, folder: true },
  { name: "components", depth: 0, folder: true },
  { name: "lib", depth: 0, folder: true, open: true },
  { name: "quickbooks.ts", depth: 1 },
  { name: "stripe.ts", depth: 1 },
  { name: "supabase.ts", depth: 1 },
  { name: "supabase", depth: 0, folder: true },
  { name: "middleware.ts", depth: 0 },
  { name: "next.config.ts", depth: 0 },
  { name: "package.json", depth: 0 },
  { name: "README.md", depth: 0 },
];

function build(slots: Slots): SceneDef {
  const dash = slotClip("biro-dashboard", slots);
  // A newer store recording (with its hero video playing) replaces the old one when dropped in.
  const store = slotClip("biro-site", slots) ?? SITES.biro;
  const dashAt = T.chrome + STORE;
  // Without the dashboard recording, the store plays alone a little longer.
  const end = dash ? dashAt + DASH + 300 : T.chrome + 9300;

  function GrokBuild({ t, playing, live }: SceneProps) {
    const focus = t < T.chrome ? 0 : 1;
    const added = Math.floor(prog(t, T.edit, 5200) * ADDED.length);
    const lines = [...BEFORE, ...ADDED.slice(0, added), ...AFTER];
    const marks = new Set(Array.from({ length: added }, (_, i) => BEFORE.length + i));
    const accepted = t >= T.accept;
    const ask = typed(ASK, t, 200, 90);
    const showDash = !!dash && t >= dashAt;
    const lnCol = accepted ? "Ln 20, Col 4" : `Ln ${BEFORE.length + Math.max(1, added)}, Col 5`;

    return (
      <>
        <Win
          focus={focus === 0}
          style={at(0, 0, 100, 100)}
          className={s.gkWin}
          bar={
            <span className={s.gkBar}>
              <TbMessage className={s.gkDim} />
              <span className={s.gkNav}>
                <TbArrowLeft />
                <TbArrowRight className={s.gkDim} />
              </span>
              <span className={s.gkSearch}>
                <TbSearch /> biro-labels
              </span>
              <span className={s.gkBarRight}>
                <TbLayoutSidebar className={s.gkDim} />
                <TbLayoutSidebarRight className={s.gkDim} />
                <TbSettings className={s.gkDim} />
                <b className={s.gkAgentsBtn}>
                  Agents Window <TbArrowUpRight />
                </b>
              </span>
            </span>
          }
        >
          <div className={s.gkShell}>
            <div className={s.gkCols}>
              {/* Agents sidebar */}
              <aside className={s.gkSide}>
                <TbLayoutSidebar className={s.gkDim} />
                <span className={s.gkSideItem}>
                  <TbFilter /> New Agent
                </span>
                <span className={s.gkSideItem}>
                  <TbSearch /> Search
                </span>
                <span className={s.gkSideItem}>
                  <TbBolt /> Automations
                </span>
                <span className={s.gkSideItem}>
                  <TbPuzzle /> Customize
                </span>
                <p>Today</p>
                <span className={s.gkSession} data-on="">
                  <i data-busy={!accepted ? "" : undefined} />
                  <span>Mark Stripe orders paid</span>
                  <em>now</em>
                </span>
                <span className={s.gkSession}>
                  <i />
                  <span>Admin product editor</span>
                  <em>2d</em>
                </span>
                <span className={s.gkSession}>
                  <i />
                  <span>Catalog import from Woo</span>
                  <em>5d</em>
                </span>
                <span className={s.gkMe}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} />
                  Jacob Owens
                </span>
              </aside>

              {/* The agent */}
              <section className={s.gkAgent} data-os="cu-agent">
                <div className={s.gkTabs}>
                  <span>
                    <TbMessage /> New Agent
                  </span>
                  <span data-on="">
                    <TbMessage /> When a Stripe checkout… <TbX />
                  </span>
                  <TbPlus className={s.gkDim} />
                  <TbDots className={s.gkDim} />
                </div>
                <div className={s.gkThread}>
                  <div className={s.gkAsk}>
                    {ask}
                    <TbArrowBackUp className={s.gkDim} />
                  </div>
                  {t >= 1400 ? (
                    <div className={s.gkTodos}>
                      {t >= 5900 ? <TbCircleCheck /> : <Status t={t} doneAt={5900} />}
                      {STEPS.filter((x) => t >= x.done).length} of {STEPS.length} To-dos Completed
                    </div>
                  ) : null}
                  {t >= 1600 ? (
                    <ul className={s.cuSteps}>
                      {STEPS.filter((x) => t >= x.at).map((x) => (
                        <li key={x.text}>
                          <Status t={t} doneAt={x.done} />
                          <span>{x.text}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {t >= 5900 ? <p className={s.gkSay}>{typed(SAY, t, 5900, 110)}</p> : null}
                  {t >= 6000 ? <p className={s.gkMuted}>Finished 2 background tasks</p> : null}
                  {t >= 6000 ? (
                    <span className={s.gkActions}>
                      <TbCopy />
                      <TbGitFork />
                      <TbArrowBackUp />
                    </span>
                  ) : null}
                </div>
                {t >= 5300 ? (
                  <div className={s.gkReview}>
                    <TbChevronRight /> 1 File
                    <b data-os="cu-accept" data-on={accepted ? "" : undefined}>
                      {accepted ? (
                        <>
                          <TbCheck /> Accepted
                        </>
                      ) : (
                        "Review"
                      )}
                    </b>
                  </div>
                ) : null}
                <div className={s.gkComposer}>
                  <span className={s.gkPlaceholder}>Plan, Build, / for skills, @ for context</span>
                  <span className={s.gkComposerBar}>
                    <span className={s.gkPill}>
                      <TbInfinity /> Agent <TbChevronDown />
                    </span>
                    <span className={s.gkModel}>
                      Grok 4.7 Extra High <TbChevronDown />
                    </span>
                    <span className={s.gkComposerIcons}>
                      <TbPaperclip />
                      <TbMicrophone />
                      <b>
                        <TbWaveSine />
                      </b>
                    </span>
                  </span>
                </div>
              </section>

              {/* The editor */}
              <section className={s.gkEditor}>
                <div className={s.gkEdTabs}>
                  <span data-on="">
                    <SiTypescript className={s.cuTs} /> <em>route.ts</em> <b>M</b> <TbX />
                  </span>
                  <span className={s.gkEdTools}>
                    <TbWand />
                    <TbLayoutSidebarRight />
                    <TbDots />
                  </span>
                </div>
                <p className={s.gkCrumbs}>
                  biro-labels <TbChevronRight /> app <TbChevronRight /> api <TbChevronRight /> webhooks{" "}
                  <TbChevronRight /> stripe <TbChevronRight /> <SiTypescript className={s.cuTs} /> route.ts
                </p>
                <Code lines={lines} lang="ts" added={accepted ? undefined : marks} caret={false} className={s.gkCode} />
              </section>

              {/* Explorer */}
              <aside className={s.gkTree}>
                <div className={s.gkTreeIcons}>
                  <TbFiles data-on="" />
                  <TbSearch />
                  <TbGitBranch />
                  <TbPuzzle />
                  <TbChevronDown />
                </div>
                <p>
                  <TbChevronDown /> BIRO-LABELS
                </p>
                {FILES.map((f) => (
                  <span
                    key={f.name}
                    style={{ paddingLeft: `${0.7 + f.depth * 0.95}em` }}
                    data-on={f.on ? "" : undefined}
                    data-git={f.git}
                  >
                    {f.folder ? f.open ? <TbChevronDown /> : <TbChevronRight /> : <SiTypescript className={s.cuTs} />}
                    <span>{f.name}</span>
                    {f.git && !f.folder ? <b>{f.git}</b> : f.git ? <i /> : null}
                  </span>
                ))}
                <p className={s.gkFold}>
                  <TbChevronRight /> OUTLINE
                </p>
                <p className={s.gkFold}>
                  <TbChevronRight /> TIMELINE
                </p>
              </aside>
            </div>

            {/* Status bar */}
            <div className={s.gkStatus}>
              <span>
                <TbGitBranch /> stripe-quickbooks*
              </span>
              <span>biro-labels</span>
              <span>
                <TbCircleX /> 0 <TbAlertTriangle /> 0
              </span>
              <span className={s.gkGrow} />
              <span>Grok Build Tab</span>
              <span>{lnCol}</span>
              <span>Spaces: 2</span>
              <span>UTF-8</span>
              <span>TypeScript</span>
            </div>
          </div>
        </Win>

        {/* Chrome: the store, then the admin dashboard beside it */}
        <Win
          focus={focus === 1 && !showDash}
          show={t >= T.chrome - 600}
          style={dash && showDash ? at(10, 2, 62, 70) : at(16, 3, 84, 92)}
          align={dash && showDash ? [0, 0] : [0.5, 0.5]}
          ar={store.width / store.height}
          os="cu-page"
          browser
          bar={
            <span className={s.tabs}>
              <span className={s.tab} data-on="">
                <span className={s.tabIcon}>
                  <TbWorld />
                </span>
                <span className={s.tabLabel}>Biro Labels</span>
              </span>
              <span className={s.tab}>
                <span className={s.tabLabel}>Stripe · Payments</span>
              </span>
            </span>
          }
        >
          <Page url="birolabels.com" loading={prog(t, T.chrome - 500, T.chrome + 300)}>
            {t >= T.chrome - 400 ? <SceneVideo clip={store} playing={playing} live={live} /> : null}
          </Page>
        </Win>

        {dash ? (
          <Win
            focus={showDash}
            show={showDash}
            style={at(36, 24, 64, 76)}
            align={[1, 1]}
            ar={dash.width / dash.height}
            os="cu-dash"
            browser
            bar={
              <span className={s.tabs}>
                <span className={s.tab} data-on="">
                  <span className={s.tabIcon}>
                    <TbLayoutDashboard />
                  </span>
                  <span className={s.tabLabel}>Biro Labels · Admin</span>
                </span>
              </span>
            }
          >
            <Page url="birolabels.com/admin" loading={prog(t, dashAt - 200, dashAt + 500)}>
              {showDash ? <SceneVideo clip={dash} playing={playing} live={live} /> : null}
            </Page>
          </Win>
        ) : null}
      </>
    );
  }

  return {
    duration: end,
    cues: [
      { at: 1000, to: "cu-agent" },
      { at: T.accept - 500, to: "cu-accept", click: true },
      { at: T.chrome + 900, to: "cu-page" },
      ...(dash ? [{ at: dashAt + 700, to: "cu-dash" }] : []),
    ],
    apps: [
      [0, "Grok Build"],
      [T.chrome, "Google Chrome"],
    ],
    Comp: GrokBuild,
  };
}

const scene: SceneFactory = build;

export default scene;
