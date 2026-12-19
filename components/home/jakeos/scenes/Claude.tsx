import React from "react";
import { SiClaude, SiVercel } from "react-icons/si";
import {
  TbArrowUp,
  TbGitBranch,
  TbLayoutDashboard,
  TbPencil,
  TbPlus,
  TbSparkles,
  TbTerminal2,
  TbWorld,
} from "react-icons/tb";
import type { Slots } from "../../../../lib/jakeosSlots";
import { at, Page, prog, SceneVideo, Status, typed, Win } from "./kit";
import { clients } from "./sites";
import type { SceneDef, SceneFactory, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 4, Claude Code: Jake directs, Claude writes. One subagent per client
 * ships a preview, then Chrome walks through them: each client's site, and
 * where there is one, its dashboard opening over it a moment later, both
 * playing at the same time, so you see the front end and the business side
 * as a pair. Every frame takes the shape of its
 * recording. Clients and recordings come from sites.ts and the drop-in slots.
 */

const ASK = "Ship fresh previews of the client sites and their dashboards, then open them in Chrome.";
const PLAN = "On it. One subagent per client, then a Vercel preview for each.";

/** How long Chrome stays on a site alone, and on a site with its dashboard */
const SOLO = 7400;
const PAIR = 15000;
/** When the dashboard opens over the site, into a paired client: both then play together */
const DASH_AT = 1500;
const CHROME = 6600;

const SESSIONS = [
  { repo: "client-sites", what: "Preview every client" },
  { repo: "wingman-ios", what: "EQ profile polish" },
  { repo: "biro-labels", what: "Admin dashboard" },
  { repo: "jakeostudio", what: "JakeOS home" },
];

type Step = { at: number; done: number; icon: React.ReactNode; verb: string; what: string; sub?: boolean };

function build(slots: Slots): SceneDef {
  const list = clients(slots);
  const starts: number[] = [];
  let acc = CHROME;
  for (const c of list) {
    starts.push(acc);
    acc += c.dash ? PAIR : SOLO;
  }
  const end = acc + 300;
  const steps: Step[] = [
    ...list.map((c, i) => ({
      at: 2400 + i * 180,
      done: 4300 + i * 260,
      icon: <TbSparkles />,
      verb: "Task",
      what: c.key + (c.dash ? " + dashboard" : ""),
      sub: true,
    })),
    { at: 5300, done: 6000, icon: <TbTerminal2 />, verb: "Bash", what: `vercel deploy ×${list.length}` },
  ];
  const tabAt = (t: number) => {
    let k = 0;
    for (let i = 0; i < starts.length; i++) if (t >= starts[i]) k = i;
    return k;
  };

  function Claude({ t, playing, live }: SceneProps) {
    const focus = t < CHROME ? 0 : 1;
    const working = t < 6000;
    const plan = typed(PLAN, t, 1300, 60);
    const tab = t < CHROME ? 0 : tabAt(t);
    const cur = list[tab];
    const local = t - starts[tab];
    const loading = prog(t, starts[tab] - 200, starts[tab] + 500);
    const dashOn = !!cur.dash && t >= CHROME && local >= DASH_AT;
    const paired = !!cur.dash && t >= CHROME;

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
                      {steps
                        .filter((x) => t >= x.at)
                        .map((x) => (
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
                          <strong>{list.length} previews ready</strong>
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

        {/* The client's site */}
        <Win
          focus={focus === 1 && !dashOn}
          show={t >= CHROME - 500}
          style={paired ? at(22, 2, 62, 70) : at(28, 6, 72, 88)}
          align={paired ? [0, 0] : [1, 0.5]}
          ar={cur.site!.width / cur.site!.height}
          os="cl-page"
          browser
          bar={
            <span className={s.tabs}>
              {list.map((x, i) => (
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
            {t >= CHROME - 400 ? <SceneVideo key={cur.key} clip={cur.site!} playing={playing} live={live} /> : null}
          </Page>
        </Win>

        {/* Its dashboard, the business side */}
        {cur.dash ? (
          <Win
            key={`dash-${cur.key}`}
            focus={dashOn}
            show={dashOn}
            style={at(40, 26, 60, 74)}
            align={[1, 1]}
            ar={cur.dash.width / cur.dash.height}
            os="cl-dash"
            browser
            bar={
              <span className={s.tabs}>
                <span className={s.tab} data-on="">
                  <span className={s.tabIcon}>
                    <TbLayoutDashboard />
                  </span>
                  <span className={s.tabLabel}>{cur.label} · Dashboard</span>
                </span>
              </span>
            }
          >
            <Page url={cur.dashUrl} loading={prog(local, DASH_AT - 200, DASH_AT + 500)}>
              {dashOn ? <SceneVideo clip={cur.dash} playing={playing} live={live} /> : null}
            </Page>
          </Win>
        ) : null}
      </>
    );
  }

  return {
    duration: end,
    cues: [
      { at: 900, to: "cl-thread" },
      { at: 6050, to: "cl-preview", click: true },
      ...list.slice(1).map((_, k) => ({ at: starts[k + 1] - 650, to: `cl-tab-${k + 1}`, click: true })),
      ...list.flatMap((c, i) => (c.dash ? [{ at: starts[i] + DASH_AT + 500, to: "cl-dash" }] : [])),
    ].sort((a, b) => a.at - b.at),
    apps: [
      [0, "Claude"],
      [CHROME, "Google Chrome"],
    ],
    Comp: Claude,
  };
}

const scene: SceneFactory = build;

export default scene;
