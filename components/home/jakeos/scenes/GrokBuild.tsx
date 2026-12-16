import React from "react";
import { SiTypescript } from "react-icons/si";
import {
  TbChevronDown,
  TbChevronRight,
  TbFiles,
  TbGitBranch,
  TbHammer,
  TbPuzzle,
  TbSearch,
  TbSettings,
  TbWorld,
} from "react-icons/tb";
import { at, Code, Page, prog, SceneVideo, Status, typed, Win } from "./kit";
import { SITES } from "./sites";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 6, Grok Build (formerly Cursor): hands-on with the Biro Labels
 * storefront. The agent adds the Stripe-to-QuickBooks handoff to the checkout
 * webhook, Jake accepts it, and Chrome walks through the live store: brands,
 * a product, its gallery and related labels.
 */

const T = { edit: 2400, accept: 5600, chrome: 6400, end: 6400 + 16800 };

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

const STEPS: { at: number; done: number; text: string }[] = [
  { at: 1500, done: 2200, text: "Read lib/quickbooks.ts" },
  { at: 2300, done: 4700, text: "Edit app/api/webhooks/stripe/route.ts" },
  { at: 4800, done: 5400, text: "Run npm run typecheck" },
];

const FILES: { name: string; depth: number; folder?: boolean; on?: boolean }[] = [
  { name: "app", depth: 0, folder: true },
  { name: "api/webhooks/stripe", depth: 1, folder: true },
  { name: "route.ts", depth: 2, on: true },
  { name: "shop", depth: 1, folder: true },
  { name: "lib", depth: 0, folder: true },
  { name: "quickbooks.ts", depth: 1 },
  { name: "stripe.ts", depth: 1 },
  { name: "supabase.ts", depth: 1 },
  { name: "components", depth: 0, folder: true },
];

function GrokBuild({ t, playing }: SceneProps) {
  const focus = t < T.chrome ? 0 : 1;
  const added = Math.floor(prog(t, T.edit, 4700) * ADDED.length);
  const lines = [...BEFORE, ...ADDED.slice(0, added), ...AFTER];
  const marks = new Set(Array.from({ length: added }, (_, i) => BEFORE.length + i));
  const accepted = t >= T.accept;
  const ask = typed(ASK, t, 200, 90);

  return (
    <>
      <Win title="route.ts — biro-labels · Grok Build" focus={focus === 0} style={at(0, 0, 64, 100)}>
        <div className={s.cuActivity}>
          <TbFiles data-on="" />
          <TbSearch />
          <TbGitBranch />
          <TbPuzzle />
          <TbSettings />
        </div>
        <aside className={s.cuFiles}>
          <p>Biro-labels</p>
          {FILES.map((f) => (
            <span key={f.name} style={{ paddingLeft: 8 + f.depth * 11 }} data-on={f.on ? "" : undefined}>
              {f.folder ? f.name === "shop" || f.name === "components" ? <TbChevronRight /> : <TbChevronDown /> : <SiTypescript className={s.cuTs} />}
              {f.name}
            </span>
          ))}
        </aside>
        <div className={s.cuEditor}>
          <div className={s.cuTabs}>
            <span data-on="">
              <SiTypescript className={s.cuTs} /> route.ts
            </span>
            <span>quickbooks.ts</span>
          </div>
          <Code lines={lines} lang="ts" added={accepted ? undefined : marks} caret={false} />
        </div>
        <div className={s.cuAgent} data-os="cu-agent">
          <p className={s.cuAgentHead}>
            <TbHammer className={s.cuGlyph} /> Grok Build
          </p>
          <p className={s.cuAsk}>{ask}</p>
          {t >= 1400 ? (
            <ul className={s.cuSteps}>
              {STEPS.filter((x) => t >= x.at).map((x) => (
                <li key={x.text}>
                  <Status t={t} doneAt={x.done} />
                  <span>{x.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {t >= 4900 ? (
            <div className={s.cuReview}>
              <span>
                route.ts <b>+{ADDED.length - 1}</b>
              </span>
              <span className={s.cuBtns}>
                <i>Reject</i>
                <b data-os="cu-accept" data-on={accepted ? "" : undefined}>
                  {accepted ? "Accepted" : "Accept"}
                </b>
              </span>
            </div>
          ) : null}
        </div>
      </Win>

      <Win
        focus={focus === 1}
        show={t >= T.chrome - 600}
        style={at(22, 3, 78, 92)}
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
          {t >= T.chrome - 400 ? <SceneVideo clip={SITES.biro} playing={playing} /> : null}
        </Page>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 1000, to: "cu-agent" },
    { at: T.accept - 500, to: "cu-accept", click: true },
    { at: T.chrome + 900, to: "cu-page" },
  ],
  apps: [
    [0, "Grok Build"],
    [T.chrome, "Google Chrome"],
  ],
  Comp: GrokBuild,
};

export default scene;
