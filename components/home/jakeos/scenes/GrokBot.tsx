import React from "react";
import { TbAt, TbLayoutDashboard, TbPlus, TbWorld } from "react-icons/tb";
import { slotClip, type Slots } from "../../../../lib/jakeosSlots";
import { BlobGlyph } from "../data";
import { at, Page, prog, SceneVideo, Win } from "./kit";
import { SITES } from "./sites";
import type { SceneDef, SceneFactory, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 5, Grok Bot: Jake's agent team runs the Operator Labs launch. OPBOT
 * splits the job, the agents report back and operatorlabs.dev opens in
 * Chrome. With the admin hub recording dropped in (slot operator-dashboard),
 * the hub opens beside the site: the front end and the business side.
 */

const T = { site: 6400, dash: 7900 };
/** Site and hub play together this long */
const DASH = 25000; // the hub walkthrough runs 25 s
/** Without a hub recording, the site plays alone this long */
const SOLO = 10400;

type Agent = { id: string; name: string; role: string; color: string };
const AGENTS: Agent[] = [
  { id: "op", name: "OPBOT", role: "Chief of OpLabs", color: "#a78bfa" },
  { id: "jo", name: "JAKEOSTUDIO", role: "Creative Director", color: "#34d399" },
  { id: "bb", name: "BUILDA BOY", role: "Builds & deploys", color: "#fbbf24" },
  { id: "rr", name: "RESEARCH RANDY", role: "Media research", color: "#60a5fa" },
  { id: "wr", name: "Writer Ron", role: "Lead Writer", color: "#f472b6" },
  { id: "hg", name: "Higgy", role: "Multimedia Generator", color: "#22d3ee" },
];
const agent = (id: string) => AGENTS.find((a) => a.id === id)!;

type Msg = { at: number; from: string; text: string; chips?: string[] };
const THREAD: Msg[] = [
  { at: 300, from: "you", text: "Operator Labs launch: ship the new site and the admin hub behind it." },
  { at: 1500, from: "op", text: "Splitting it up.", chips: ["BUILDA BOY · site", "Writer Ron · copy", "Higgy · admin hub"] },
  { at: 3000, from: "wr", text: "Homepage and pricing copy are in." },
  { at: 4400, from: "bb", text: "operatorlabs.dev is live. Opening it for you." },
  { at: 5600, from: "hg", text: "The admin hub is ready too: leads, jobs and invoices in one place." },
];

function busy(id: string, t: number) {
  if (id === "op") return t > 1100 && t < 2400;
  if (id === "wr") return t > 1800 && t < 3000;
  if (id === "bb") return t > 1800 && t < 4400;
  if (id === "hg") return t > 1800 && t < 5600;
  return false;
}

function Avatar({ a, size = 26 }: { a: Agent; size?: number }) {
  return (
    <span className={s.gbAvatar} style={{ "--c": a.color, width: size, height: size } as React.CSSProperties}>
      <BlobGlyph eyes="#0b0b0b" />
    </span>
  );
}

function build(slots: Slots): SceneDef {
  const hub = slotClip("operator-dashboard", slots);
  const end = hub ? T.dash + DASH : T.site + SOLO;

function GrokBot({ t, playing, live }: SceneProps) {
  const showHub = !!hub && t >= T.dash;
  const focus = t < T.site ? 0 : showHub ? 2 : 1;
  const shown = THREAD.filter((m) => t >= m.at);
  const typing = (t > 3300 && t < 4400) || (t > 4700 && t < 5600);

  return (
    <>
      <Win title="Grok Bot · OpLabs team" focus={focus === 0} style={at(0, 0, 48, 100)}>
        <aside className={s.gbSide}>
          <p>
            Agents <span>{AGENTS.length}</span>
          </p>
          {AGENTS.map((a) => (
            <span key={a.id} className={s.gbAgent}>
              <Avatar a={a} />
              <span>
                <strong>{a.name}</strong>
                <span>{a.role}</span>
              </span>
              <i data-busy={busy(a.id, t) ? "" : undefined} />
            </span>
          ))}
        </aside>

        <div className={s.gbMain}>
          <div className={s.gbHead}>
            <strong># operator-labs</strong>
            <span className={s.gbStack}>
              {AGENTS.slice(0, 4).map((a) => (
                <Avatar key={a.id} a={a} size={20} />
              ))}
            </span>
          </div>
          <div className={s.gbThread} data-os="gb-thread">
            {shown.map((m) => {
              const a = m.from === "you" ? null : agent(m.from);
              return (
                <div key={m.at} className={s.gbMsg} data-you={a ? undefined : ""}>
                  {a ? (
                    <Avatar a={a} size={30} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={s.gbMe} src="/optimized/jo-mark.webp" alt="" width={200} height={249} />
                  )}
                  <div>
                    <p className={s.gbWho}>
                      <strong style={a ? { color: a.color } : undefined}>{a ? a.name : "Jake"}</strong>
                      {a ? <span>{a.role}</span> : null}
                    </p>
                    <p>{m.text}</p>
                    {m.chips ? (
                      <span className={s.gbChips}>
                        {m.chips.map((c) => (
                          <span key={c}>{c}</span>
                        ))}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
            {typing ? (
              <div className={s.gbTyping}>
                <Avatar a={agent(t > 4600 ? "hg" : "bb")} size={22} />
                <span>
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            ) : null}
          </div>
          <div className={s.gbComposer}>
            <TbPlus />
            <span>Message the team…</span>
            <TbAt />
          </div>
        </div>
      </Win>

      <Win
        focus={focus === 1}
        show={t >= T.site - 500}
        style={showHub ? at(22, 2, 62, 70) : at(30, 3, 70, 82)}
        align={showHub ? [0, 0] : [1, 0]}
        ar={SITES.operator.width / SITES.operator.height}
        os="gb-site"
        browser
        bar={
          <span className={s.tabs}>
            <span className={s.tab} data-on="">
              <span className={s.tabIcon}>
                <TbWorld />
              </span>
              <span className={s.tabLabel}>Operator Labs</span>
            </span>
          </span>
        }
      >
        <Page url="operatorlabs.dev" loading={prog(t, T.site - 300, T.site + 500)}>
          {t >= T.site - 400 ? <SceneVideo clip={SITES.operator} playing={playing} live={live} /> : null}
        </Page>
      </Win>

      {hub ? (
        <Win
          focus={focus === 2}
          show={showHub}
          style={at(38, 26, 62, 74)}
          align={[1, 1]}
          ar={hub.width / hub.height}
          os="gb-film"
          browser
          bar={
            <span className={s.tabs}>
              <span className={s.tab} data-on="">
                <span className={s.tabIcon}>
                  <TbLayoutDashboard />
                </span>
                <span className={s.tabLabel}>Operator Labs · Admin hub</span>
              </span>
            </span>
          }
        >
          <Page url="operatorlabs.dev/admin" loading={prog(t, T.dash - 200, T.dash + 500)}>
            {showHub ? <SceneVideo clip={hub} playing={playing} live={live} /> : null}
          </Page>
        </Win>
      ) : null}
    </>
  );
}

  return {
    duration: end,
    cues: [
      { at: 1000, to: "gb-thread" },
      { at: T.site + 800, to: "gb-site" },
      ...(hub ? [{ at: T.dash + 700, to: "gb-film" }] : []),
    ],
    apps: [
      [0, "Grok Bot"],
      [T.site, "Google Chrome"],
    ],
    Comp: GrokBot,
  };
}

const scene: SceneFactory = build;

export default scene;
