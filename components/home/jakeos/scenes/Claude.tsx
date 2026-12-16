import React from "react";
import { SiClaude, SiVercel } from "react-icons/si";
import { TbArrowUp, TbGitBranch, TbPencil, TbPlus, TbSparkles, TbTerminal2, TbWorld } from "react-icons/tb";
import { at, Page, prog, SceneVideo, Status, typed, Win } from "./kit";
import { SITES } from "./sites";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 4, Claude Code: Jake directs, Claude writes. Four subagents ship a
 * preview of each client site, then Chrome flips through them: CM Chicken,
 * JGMMA, Safi Remodel and JSI Cabinetry, each a real recording of the live site.
 */

const T = { chrome: 6600, per: 3200, end: 6600 + 3200 * 4 + 400 };

const ASK = "Ship fresh previews of the client sites and open them in Chrome.";
const PLAN = "On it. One subagent per site, then a Vercel preview for each.";

const TABS = [
  { key: "chicken", label: "CM Chicken", url: "cm-chicken-eta.vercel.app" },
  { key: "jgmma", label: "JGMMA", url: "jgmma-web.vercel.app" },
  { key: "safi", label: "Safi Remodel", url: "safi-remodel.vercel.app" },
  { key: "jsi", label: "JSI Cabinetry", url: "jsi-cabinetry.vercel.app" },
] as const;

type Step = { at: number; done: number; icon: React.ReactNode; verb: string; what: string; sub?: boolean };
const STEPS: Step[] = [
  { at: 2400, done: 4300, icon: <TbSparkles />, verb: "Task", what: "cm-chicken", sub: true },
  { at: 2600, done: 4600, icon: <TbSparkles />, verb: "Task", what: "jgmma-web", sub: true },
  { at: 2800, done: 4900, icon: <TbSparkles />, verb: "Task", what: "safi-remodel", sub: true },
  { at: 3000, done: 5200, icon: <TbSparkles />, verb: "Task", what: "jsi-cabinetry", sub: true },
  { at: 5300, done: 6000, icon: <TbTerminal2 />, verb: "Bash", what: "vercel deploy ×4" },
];

const SESSIONS = [
  { repo: "client-sites", what: "Preview all four sites" },
  { repo: "wingman-ios", what: "EQ profile polish" },
  { repo: "biro-labels", what: "Product pages" },
  { repo: "jakeostudio", what: "JakeOS home" },
];

function Claude({ t, playing }: SceneProps) {
  const focus = t < T.chrome ? 0 : 1;
  const working = t < 6000;
  const plan = typed(PLAN, t, 1300, 60);
  const tab = t < T.chrome ? 0 : Math.min(TABS.length - 1, Math.floor((t - T.chrome) / T.per));
  const tabStart = T.chrome + tab * T.per;
  const loading = prog(t, tabStart - 200, tabStart + 500);
  const cur = TABS[tab];

  return (
    <>
      <Win
        focus={focus === 0}
        style={at(0, 0, 56, 100)}
        bar={
          <span className={s.clBar}>
            <span className={s.clSeg}>
              <span>Chat</span>
              <b>Code</b>
            </span>
          </span>
        }
      >
        <aside className={s.clSide}>
          <span className={s.clNew}>
            <TbPlus /> New session
          </span>
          <p>Sessions</p>
          {SESSIONS.map((x, i) => (
            <span key={x.repo} className={s.clSession} data-on={i === 0 ? "" : undefined}>
              <strong>{x.what}</strong>
              <span>
                {i === 0 && working ? <i className={s.clPulse} /> : null}
                {x.repo}
              </span>
            </span>
          ))}
        </aside>

        <div className={s.clMain}>
          <div className={s.clHead}>
            <span className={s.clRepo}>client-sites</span>
            <span className={s.clBranch}>
              <TbGitBranch /> previews
            </span>
          </div>

          <div className={s.clThread} data-os="cl-thread">
            <div className={s.clAsk} data-show={t >= 300 ? "" : undefined}>
              {ASK}
            </div>

            {t >= 1200 ? (
              <div className={s.clReply}>
                <span className={s.clLogo}>
                  <SiClaude />
                </span>
                <div>
                  <p>{plan}</p>
                  <ul className={s.clSteps}>
                    {STEPS.filter((x) => t >= x.at).map((x) => (
                      <li key={x.what} data-sub={x.sub ? "" : undefined}>
                        <span className={s.clStepIcon}>{x.icon}</span>
                        <b>{x.verb}</b>
                        <code>{x.what}</code>
                        <Status t={t} doneAt={x.done} />
                      </li>
                    ))}
                  </ul>
                  {t >= 6000 ? (
                    <span className={s.clPreview} data-os="cl-preview">
                      <SiVercel />
                      <span>
                        <strong>4 previews ready</strong>
                        Opening them in Chrome
                      </span>
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className={s.clComposer}>
            <span>Reply to Claude…</span>
            <span className={s.clModel}>
              <TbPencil /> Opus
            </span>
            <span className={s.clSend}>
              <TbArrowUp />
            </span>
          </div>
        </div>
      </Win>

      <Win
        focus={focus === 1}
        show={t >= T.chrome - 500}
        style={at(30, 9, 70, 82)}
        os="cl-page"
        browser
        bar={
          <span className={s.tabs}>
            {TABS.map((x, i) => (
              <span key={x.key} className={s.tab} data-on={i === tab ? "" : undefined} data-os={`cl-tab-${i}`}>
                <span className={s.tabIcon}>
                  <TbWorld />
                </span>
                <span className={s.tabLabel}>{x.label}</span>
              </span>
            ))}
          </span>
        }
      >
        <Page url={cur.url} loading={loading}>
          {t >= T.chrome - 400 ? <SceneVideo key={cur.key} clip={SITES[cur.key]} playing={playing} /> : null}
        </Page>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 900, to: "cl-thread" },
    { at: 6050, to: "cl-preview", click: true },
    ...[1, 2, 3].map((i) => ({ at: T.chrome + i * T.per - 650, to: `cl-tab-${i}`, click: true })),
  ],
  apps: [
    [0, "Claude"],
    [T.chrome, "Google Chrome"],
  ],
  Comp: Claude,
};

export default scene;
