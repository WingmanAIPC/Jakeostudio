import React from "react";
import { SiClaude, SiVercel } from "react-icons/si";
import { TbArrowUp, TbFileCode, TbGitBranch, TbPencil, TbPlus, TbSparkles, TbTerminal2 } from "react-icons/tb";
import { clipFor } from "../../../../lib/media";
import { at, Page, prog, SceneVideo, Status, Tabs, typed, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 3, Claude: Jake directs, Claude Code writes. Three subagents build
 * the JGMMA owner dashboard in parallel, the build passes, a preview deploys
 * to Vercel and opens in Chrome.
 */

const T = { chrome: 7900, end: 12600 };

const ASK = "Add the owner dashboard to jgmma-web: check-ins, members and orders. Then ship a preview.";
const PLAN = "On it. I’ll split this across three subagents, one per panel, then build and deploy a preview.";

type Step = { at: number; done: number; icon: React.ReactNode; verb: string; what: string; sub?: boolean };
const STEPS: Step[] = [
  { at: 2900, done: 3400, icon: <TbFileCode />, verb: "Read", what: "app/(owner)/layout.tsx" },
  { at: 3300, done: 5300, icon: <TbSparkles />, verb: "Task", what: "Check-ins chart", sub: true },
  { at: 3500, done: 5700, icon: <TbSparkles />, verb: "Task", what: "Members table", sub: true },
  { at: 3700, done: 6100, icon: <TbSparkles />, verb: "Task", what: "Orders feed", sub: true },
  { at: 6200, done: 6800, icon: <TbTerminal2 />, verb: "Bash", what: "npm run build" },
  { at: 6900, done: 7600, icon: <TbTerminal2 />, verb: "Bash", what: "vercel deploy" },
];

const SESSIONS = [
  { repo: "jgmma-web", what: "Owner dashboard" },
  { repo: "biro-labels", what: "Checkout polish" },
  { repo: "wingman-ios", what: "Check-in flow" },
  { repo: "jakeostudio", what: "Home page" },
];

function Claude({ t, playing, reels }: SceneProps) {
  const focus = t < T.chrome ? 0 : 1;
  const working = t < 7600;
  const plan = typed(PLAN, t, 1500, 70);
  const loading = prog(t, 7300, 8300);

  return (
    <>
      <Win
        focus={focus === 0}
        style={at(0, 0, 66, 100)}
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
            <span className={s.clRepo}>jgmma-web</span>
            <span className={s.clBranch}>
              <TbGitBranch /> owner-dashboard
            </span>
          </div>

          <div className={s.clThread} data-os="cl-thread">
            <div className={s.clAsk} data-show={t >= 300 ? "" : undefined}>
              {ASK}
            </div>

            {t >= 1400 ? (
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
                  {t >= 6100 ? <p className={s.clNote}>Finished 3 subagents</p> : null}
                  {t >= 7600 ? (
                    <span className={s.clPreview} data-os="cl-preview">
                      <SiVercel />
                      <span>
                        <strong>Preview ready</strong>
                        jgmma-web.vercel.app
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
        show={t >= 7200}
        style={at(38, 15, 62, 72)}
        os="cl-page"
        browser
        bar={<Tabs tabs={[{ label: "JGMMA", icon: <SiVercel /> }, { label: "Vercel · Deployments" }]} />}
      >
        <Page url="jgmma-web.vercel.app" loading={loading}>
          <SceneVideo clip={clipFor("jgmma", reels)} playing={playing && t >= T.chrome - 300} zoom={reels.jgmma ? 1 : 1.4} />
        </Page>
      </Win>
    </>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 1000, to: "cl-thread" },
    { at: 7650, to: "cl-preview", click: true },
    { at: T.chrome + 900, to: "cl-page" },
  ],
  apps: [
    [0, "Claude"],
    [T.chrome, "Google Chrome"],
  ],
  Comp: Claude,
};

export default scene;
