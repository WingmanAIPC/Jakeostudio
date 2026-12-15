import React from "react";
import home from "./home.module.css";

/** Numbered kicker, a large title and an optional link on the right. */
export default function SectionHead({
  n,
  kicker,
  title,
  id,
  children,
}: {
  n: string;
  kicker: string;
  title: React.ReactNode;
  id: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={home.head}>
      <div>
        <p className={home.kicker}>
          <span className={home.kickerN}>{n}</span>
          {kicker}
        </p>
        <h2 id={id} className={home.title}>
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
