import React from "react";
import { SiTypescript } from "react-icons/si";
import { TbChevronDown, TbChevronRight, TbFiles, TbGitBranch, TbPuzzle, TbSearch, TbSettings } from "react-icons/tb";
import { clipFor } from "../../../../lib/media";
import { CursorGlyph } from "../data";
import { at, Code, Page, prog, SceneVideo, Status, Tabs, typed, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 6, Cursor: hands-on with the Biro Labels storefront. Cursor's agent
 * adds the Stripe-to-QuickBooks handoff to the checkout webhook, Jake reviews
 * and accepts it, and the live store opens in Chrome.
 */

const T = { edit: 3000, accept: 7000, chrome: 7900, end: 12600 };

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
  { at: 1900, done: 2600, text: "Read lib/quickbooks.ts" },
  { at: 2700, done: 6000, text: "Edit app/api/webhooks/stripe/route.ts" },
  { at: 6100, done: 6800, text: "Run npm run typecheck" },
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

function Cursor({ t, playing, reels }: SceneProps) {
  const focus = t < T.chrome ? 0 : 1;
  const added = Math.floor(prog(t, T.edit, 6000) * ADDED.length);
  const lines = [...BEFORE, ...ADDED.slice(0, added), ...AFTER];
  const marks = new Set(Array.from({ length: added }, (_, i) => BEFORE.length + i));
  const accepted = t >= T.accept;
  const ask = typed(ASK, t, 300, 80);

  return (
    <>
      <Win title="route.ts — biro-labels" focus={focus === 0} style={at(0, 0, 68, 100)}>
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
            <CursorGlyph className={s.cuGlyph} /> Agent
          </p>
          <p className={s.cuAsk}>{ask}</p>
          {t >= 1800 ? (
            <ul className={s.cuSteps}>
              {STEPS.filter((x) => t >= x.at).map((x) => (
                <li key={x.text}>
                  <Status t={t} doneAt={x.done} />
                  <span>{x.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {t >= 6200 ? (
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
        show={t >= 7300}
        style={at(40, 15, 60, 72)}
        os="cu-page"
        browser
        bar={<Tabs tabs={[{ label: "Biro Labels" }, { label: "Stripe · Payments" }]} />}
      >
        <Page url="birolabels.com" loading={prog(t, 7400, 8400)}>
          <SceneVideo clip={clipFor("biro-labels", reels)} playing={playing && t >= T.chrome - 300} zoom={reels["biro-labels"] ? 1 : 1.16} />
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
    { at: T.chrome + 600, to: "cu-page" },
  ],
  apps: [
    [0, "Cursor"],
    [T.chrome, "Google Chrome"],
  ],
  Comp: Cursor,
};

export default scene;
