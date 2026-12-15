import React from "react";
import home from "./home.module.css";

/*
 * Two bands crossing between the desktop and the work: the process in big type on
 * electric blue, and the kinds of work on a strip of frosted glass sliding the
 * other way. Decorative: the same words appear as real text further down.
 */

const WORDS = ["Sketch", "Design", "Direct the agents", "Build", "Ship"];
const TAGS = ["Product design", "iOS apps", "Web apps", "Dashboards", "Brand", "Motion", "Posters"];

function Star() {
  return (
    <svg viewBox="0 0 24 24" className={home.bandStar} aria-hidden>
      <path
        d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"
        fill="currentColor"
      />
    </svg>
  );
}

function Track({ items, kind }: { items: string[]; kind: "word" | "tag" }) {
  // Two identical halves: the track slides by exactly one half, then starts over.
  const half = (copy: number) => (
    <span className={home.bandGroup} key={copy}>
      {[...items, ...items].map((w, i) => (
        <span key={i} className={kind === "word" ? home.bandWord : home.bandTag}>
          {w}
          <Star />
        </span>
      ))}
    </span>
  );
  return <span className={home.bandTrack}>{[half(0), half(1)]}</span>;
}

export default function Ribbon() {
  return (
    <div className={home.ribbon} aria-hidden>
      <div className={home.band} data-tone="blue">
        <Track items={WORDS} kind="word" />
      </div>
      <div className={home.band} data-tone="glass">
        <Track items={TAGS} kind="tag" />
      </div>
    </div>
  );
}
