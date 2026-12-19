import React from "react";
import { TbAt, TbPlayerPlayFilled, TbPlus, TbWorld } from "react-icons/tb";
import { BlobGlyph } from "../data";
import { at, Page, prog, SceneVideo, Win } from "./kit";
import { FILMS, SITES } from "./sites";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 5, Grok Bot: Jake's agent team runs the Operator Labs launch. OPBOT
 * splits the job, the agents report back, the new operatorlabs.dev opens in
 * Chrome, and the brand film plays as the design showcase.
 */

const T = { site: 6400, film: 16800, end: 26000 };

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
  { at: 300, from: "you", text: "Operator Labs launch: ship the new site and cut a brand film for the showcase." },
  { at: 1500, from: "op", text: "Splitting it up.", chips: ["BUILDA BOY · site", "Writer Ron · copy", "Higgy · brand film"] },
  { at: 3000, from: "wr", text: "Homepage and pricing copy are in." },
  { at: 4400, from: "bb", text: "operatorlabs.dev is live. Opening it for you." },
  { at: 15400, from: "hg", text: "Brand film is cut and ready for the showcase." },
];

function busy(id: string, t: number) {
  if (id === "op") return t > 1100 && t < 2400;
  if (id === "wr") return t > 1800 && t < 3000;
  if (id === "bb") return t > 1800 && t < 4400;
  if (id === "hg") return t > 1800 && t < 15400;
  return false;
}

function Avatar({ a, size = 26 }: { a: Agent; size?: number }) {
  return (
    <span className={s.gbAvatar} style={{ "--c": a.color, width: size, height: size } as React.CSSProperties}>
      <BlobGlyph eyes="#0b0b0b" />
    </span>
  );
}

function GrokBot({ t, playing, live }: SceneProps) {
  const focus = t < T.site ? 0 : t < T.film ? 1 : 2;
  const shown = THREAD.filter((m) => t >= m.at);
  const typing = (t > 3300 && t < 4400) || (t > 14400 && t < 15400);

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
                <Avatar a={agent(t > 9000 ? "hg" : "bb")} size={22} />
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
        style={at(30, 3, 70, 82)}
        align={[1, 0]}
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

      <Win
        focus={focus === 2}
        show={t >= T.film - 500}
        style={at(42, 28, 58, 72)}
        align={[1, 1]}
        ar={FILMS.operator.width / FILMS.operator.height}
        os="gb-film"
        bar={
          <span className={s.gbCompBar}>
            <TbPlayerPlayFilled />
            <span>Operator Labs · brand film</span>
            <b>Showcase</b>
          </span>
        }
      >
        <div className={`${s.filmBody} ${s.media}`}>
          {t >= T.film - 400 ? <SceneVideo clip={FILMS.operator} playing={playing} live={live} /> : null}
        </div>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 1000, to: "gb-thread" },
    { at: T.site + 800, to: "gb-site" },
    { at: T.film + 600, to: "gb-film" },
  ],
  apps: [
    [0, "Grok Bot"],
    [T.site, "Google Chrome"],
    [T.film, "QuickTime Player"],
  ],
  Comp: GrokBot,
};

export default scene;
