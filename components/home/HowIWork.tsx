import React from "react";
import { SiAppstore, SiVercel } from "react-icons/si";
import { willShow } from "../site/Todo";
import { ui } from "../site/ui";
import { DOCK } from "./jakeos/data";
import SectionHead from "./SectionHead";
import home from "./home.module.css";

/*
 * Jake's process in his own words (Dec 2026): sketch in Procreate, build assets
 * in the Adobe Suite or find references online, then direct AI agents to build
 * apps, tools and websites, hands-on in Xcode and Cursor where needed.
 * The tool icons are the same glass icons as the JakeOS dock.
 */

type Tool = { id: string; label: string; glyph: React.ReactNode };

function dock(id: string): Tool {
  const item = DOCK.find((d) => d.id === id);
  if (!item) throw new Error(`No dock icon "${id}"`);
  return { id, label: item.label, glyph: item.glyph };
}

const STEPS: { title: string; line: string; tools: Tool[] }[] = [
  { title: "Sketch", line: "I sketch ideas in Procreate.", tools: [dock("procreate")] },
  {
    title: "Design",
    line: "Assets in the Adobe Suite, or references found online to emulate.",
    tools: [dock("photoshop"), dock("illustrator"), dock("aftereffects"), dock("figma")],
  },
  {
    title: "Direct",
    line: "AI agents build apps, tools and websites, several at once. I direct them.",
    tools: [dock("claude"), dock("grokbot"), dock("grokbuild")],
  },
  { title: "Build", line: "Hands-on in Xcode and Cursor.", tools: [dock("xcode"), dock("cursor")] },
  {
    title: "Ship",
    line: "Sites deploy on Vercel. Wingman is live on the App Store.",
    tools: [
      { id: "vercel", label: "Vercel", glyph: <SiVercel /> },
      { id: "appstore", label: "App Store", glyph: <SiAppstore /> },
    ],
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
                    <span aria-hidden>{t.glyph}</span>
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
