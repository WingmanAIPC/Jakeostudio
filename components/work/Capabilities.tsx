import React from "react";
import Sparkle from "../studio/Sparkle";
import studio from "../studio/studio.module.css";
import work from "./work.module.css";

/** One line on what Jake does. The old five-card grid is trimmed per the refresh brief. */
export default function Capabilities() {
  return (
    <section className={work.section} aria-labelledby="capabilities-title">
      <div className={studio.wrap}>
        <p className={`${studio.label} ${studio.labelRow}`}>
          <Sparkle />
          <span id="capabilities-title">Capabilities</span>
        </p>
        <p className={work.capLine}>
          Product design, iOS and web development, brand identity, motion, and
          video, from first sketch to live.
        </p>
      </div>
    </section>
  );
}
