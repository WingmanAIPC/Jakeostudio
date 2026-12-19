import React from "react";
import { TbArrowLeft, TbArrowRight, TbLock, TbPlus, TbReload, TbX } from "react-icons/tb";
import home from "./home.module.css";

/*
 * Line-drawn device frames: a browser window and a phone traced in thin light
 * strokes on glass, so the work inside them carries all the colour.
 * Purely decorative wrappers; the card around them names the project.
 */

export function LineBrowser({
  tab,
  url,
  children,
  className = "",
}: {
  tab: string;
  url: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${home.lb} ${className}`.trim()}>
      <div className={home.lbTabs}>
        <span className={home.lbDots}>
          <i />
          <i />
          <i />
        </span>
        <span className={home.lbTab}>
          <span className={home.lbFav} />
          <span className={home.lbTabName}>{tab}</span>
          <TbX className={home.lbX} />
        </span>
        <TbPlus className={home.lbPlus} />
      </div>
      <div className={home.lbBar}>
        <TbArrowLeft />
        <TbArrowRight />
        <TbReload />
        <span className={home.lbUrl}>
          <TbLock />
          {url}
        </span>
      </div>
      <div className={home.lbBody}>{children}</div>
    </div>
  );
}

export function LinePhone({
  children,
  className = "",
  ar,
}: {
  children: React.ReactNode;
  className?: string;
  /** The recording's shape (width / height): the screen takes it, so nothing is cropped */
  ar?: number;
}) {
  return (
    <div className={`${home.lp} ${className}`.trim()}>
      <div className={home.lpScreen} style={ar ? { aspectRatio: String(ar) } : undefined}>
        {children}
        <span className={home.lpIsland} />
      </div>
    </div>
  );
}
