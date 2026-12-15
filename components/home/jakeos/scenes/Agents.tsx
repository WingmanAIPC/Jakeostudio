import React from "react";
import { TbAt, TbPlus } from "react-icons/tb";
import { clipFor } from "../../../../lib/media";
import { BlobGlyph } from "../data";
import { at, path, prog, SceneVideo, Status, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 4, Agents: Jake's Grok Bot team. He hands them a job, OPBOT splits
 * it, the research, writing and build agents report back, and BUILDA BOY
 * drives a real browser to test the Biro Labels checkout (computer use).
 */

const T = { computer: 6500, back: 11300, end: 12800 };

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

type Msg = { at: number; from: string | "you"; text: string; chips?: string[] };
const THREAD: Msg[] = [
  { at: 300, from: "you", text: "Biro Labels: refresh the product pages. Research, copy, then test checkout on the preview." },
  { at: 1500, from: "op", text: "Splitting it up.", chips: ["RESEARCH RANDY · references", "Writer Ron · copy", "BUILDA BOY · build + test"] },
  { at: 3000, from: "rr", text: "Reference board is ready: clean product grids, label sizes up front." },
  { at: 4300, from: "wr", text: "Product copy drafted. Ready for your review." },
  { at: 5600, from: "bb", text: "Preview is deployed. Testing checkout in the browser now." },
  { at: 10900, from: "bb", text: "Checkout works end to end in Stripe test mode. ✅" },
];

/** Who is busy at time t (status dot in the sidebar) */
function busy(id: string, t: number) {
  if (id === "op") return t > 1200 && t < 2600;
  if (id === "rr") return t > 1800 && t < 3000;
  if (id === "wr") return t > 1800 && t < 4300;
  if (id === "bb") return t > 1800 && t < 10900;
  return false;
}

/** BUILDA BOY's cursor on the test page: [ms, x%, y%] */
const BOT_PATH: [number, number, number][] = [
  [6700, 72, 66],
  [7400, 24, 68],
  [8300, 58, 10],
  [9300, 86, 10],
  [10300, 46, 58],
  [11200, 60, 74],
];
const BOT_CLICKS = [7400, 8300, 9300, 10300];

const TEST: { at: number; done: number; text: string }[] = [
  { at: 6600, done: 7300, text: "Open the preview" },
  { at: 7400, done: 8200, text: "Search: scale labels" },
  { at: 8300, done: 9200, text: "Add to cart" },
  { at: 9300, done: 10400, text: "Checkout · Stripe test mode" },
];

function Avatar({ a, size = 26 }: { a: Agent; size?: number }) {
  return (
    <span className={s.gbAvatar} style={{ "--c": a.color, width: size, height: size } as React.CSSProperties}>
      <BlobGlyph eyes="#0b0b1a" />
    </span>
  );
}

function Agents({ t, playing, reels }: SceneProps) {
  const focus = t < T.computer || t >= T.back ? 0 : 1;
  const shown = THREAD.filter((m) => t >= m.at);
  const typing = (t > 4600 && t < 5600) || (t > 9800 && t < 10900);
  const bot = path(BOT_PATH, t);
  const clickAt = BOT_CLICKS.find((c) => t >= c && t < c + 450);

  return (
    <>
      <Win title="Grok Bot · OpLabs team" focus={focus === 0} style={at(0, 0, 50, 100)}>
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
            <strong># biro-labels</strong>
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
                <Avatar a={agent(t > 9000 ? "bb" : "bb")} size={22} />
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
        style={at(47, 12, 53, 76)}
        os="gb-computer"
        browser
        bar={
          <span className={s.gbCompBar}>
            <Avatar a={agent("bb")} size={18} />
            <span>BUILDA BOY · Bot’s computer</span>
            <b>Live</b>
          </span>
        }
      >
        <div className={s.gbComp}>
          <div className={s.gbScreen}>
            {t < T.computer - 400 ? (
              <span className={s.gbIdleScreen}>
                <BlobGlyph eyes="#0d0d11" />
                Waiting for a task
              </span>
            ) : (
              <SceneVideo clip={clipFor("biro-labels", reels)} playing={playing && t >= T.computer - 300} zoom={reels["biro-labels"] ? 1 : 1.16} />
            )}
            <span
              hidden={t < T.computer}
              className={s.botCursor}
              style={{ left: `${bot.x}%`, top: `${bot.y}%` }}
              data-click={clickAt !== undefined ? "" : undefined}
            >
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M5 3.2v15.9l4.3-4.1 2.9 6.4 2.7-1.2-2.9-6.3 6-.4z" fill="#fbbf24" stroke="#1a1204" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
              <b>BUILDA BOY</b>
              {clickAt !== undefined ? <i key={clickAt} /> : null}
            </span>
          </div>
          <ol className={s.gbLog}>
            {TEST.map((x) => (
              <li key={x.text} data-on={t >= x.at ? "" : undefined}>
                {t >= x.at ? <Status t={t} doneAt={x.done} /> : <span className={s.gbIdle} />}
                <span>{x.text}</span>
              </li>
            ))}
          </ol>
          <span className={s.gbProgress} style={{ transform: `scaleX(${prog(t, 6600, 10400)})` }} />
        </div>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 1100, to: "gb-thread" },
    { at: T.computer + 200, to: "gb-computer" },
  ],
  apps: [[0, "Grok Bot"]],
  Comp: Agents,
};

export default scene;
