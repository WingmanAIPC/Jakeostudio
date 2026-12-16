import React from "react";
import { willShow } from "../site/Todo";
import { ui } from "../site/ui";
import { AppIcon, type AppKey } from "./jakeos/data";
import SectionHead from "./SectionHead";
import home from "./home.module.css";

/*
 * Jake's process in his own words (Dec 2026): sketch in Procreate, build assets
 * in the Adobe Suite or find references online, then direct AI agents to build
 * apps, tools and websites, hands-on in Xcode and Grok Build (formerly Cursor).
 * The tool icons are the same brand-colour icons as the JakeOS dock.
 */

type Tool = { id: AppKey; label: string };

const tool = (id: AppKey, label: string): Tool => ({ id, label });

const STEPS: { title: string; line: string; tools: Tool[] }[] = [
  { title: "Sketch", line: "I sketch ideas in Procreate.", tools: [tool("procreate", "Procreate")] },
  {
    title: "Design",
    line: "Assets in the Adobe Suite, or references found online to emulate.",
    tools: [tool("ps", "Photoshop"), tool("ai", "Illustrator"), tool("ae", "After Effects"), tool("figma", "Figma")],
  },
  {
    title: "Direct",
    line: "AI agents build apps, tools and websites, several at once. I direct them.",
    tools: [tool("claude", "Claude"), tool("grokbot", "Grok Bot"), tool("grokbuild", "Grok Build")],
  },
  { title: "Build", line: "Hands-on in Xcode and Grok Build.", tools: [tool("xcode", "Xcode"), tool("grokbuild", "Grok Build")] },
  {
    title: "Ship",
    line: "Sites deploy on Vercel. Wingman is live on the App Store.",
    tools: [tool("vercel", "Vercel"), tool("appstore", "App Store")],
  },
];

export default function HowIWork() {
  if (!willShow("howIWork")) return null;
  return (
    <section aria-labelledby="how-title" className={home.section}>
      <div className={ui.page}>
        <SectionHead n="04" kicker="Process" title="How I work" id="how-title" />
        <ol className={home.steps}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={home.step}>
              <ul className={home.stepTools} aria-label="Tools">
                {s.tools.map((t) => (
                  <li key={t.id} className={home.tool} title={t.label}>
                    <AppIcon app={t.id} />
                    <span className="sr-only">{t.label}</span>
                  </li>
                ))}
              </ul>
              <p className={home.stepN}>{String(i + 1).padStart(2, "0")}</p>
              <h3 className={home.stepTitle}>{s.title}</h3>
              <p className={home.stepLine}>{s.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
