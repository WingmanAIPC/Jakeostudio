import React from "react";
import {
  TbBookmark,
  TbChevronDown,
  TbHighlight,
  TbLayoutGrid,
  TbMessage2,
  TbMinus,
  TbPencil,
  TbPlus,
  TbSearch,
  TbSignature,
  TbTextRecognition,
  TbX,
} from "react-icons/tb";
import { at, prog, Win } from "./kit";
import type { SceneDef, SceneProps } from "./types";
import s from "./scenes.module.css";

/*
 * Desktop 8, Resume: Jake's resume open in Acrobat. The cursor picks the
 * highlighter and marks his Adobe title, then reads down the page to the
 * footer. The page is the resume he ships (public/jakeos/resume); it fits the
 * window's width and scrolls, so it reads at full size on any screen.
 */

const T = { mark: 1800, marked: 3200, scroll: 4000, bottom: 15000, end: 17500 };

/* The page, 1700 × 2200; the highlight sits on "Adobe U.S. National Champion." (percent of the page) */
const MARK = { x: 6.4, y: 27.6, w: 23.6, h: 1.9 };

function Resume({ t }: SceneProps) {
  const p = prog(t, T.scroll, T.bottom);
  const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const mark = prog(t, T.mark, T.marked);

  return (
    <Win
      focus
      style={at(4, 0, 92, 100)}
      className={s.acWin}
      os="ac-win"
      bar={
        <span className={s.acBar}>
          <span className={s.acTab}>Home</span>
          <span className={s.acTab} data-on="">
            Resume.pdf <TbX />
          </span>
          <span className={s.acSearch}>
            <TbSearch /> Find text or tools
          </span>
          <b className={s.acShare} data-os="ac-share">
            Share
          </b>
        </span>
      }
    >
      <div className={s.acShell}>
        <div className={s.acTools}>
          <span data-on="">All tools</span>
          <span>Edit</span>
          <span>Convert</span>
          <span>E-Sign</span>
        </div>
        <div className={s.acMain}>
          <aside className={s.acRail}>
            <TbLayoutGrid />
            <TbMessage2 />
            <TbHighlight data-os="ac-hl" data-on={t >= T.mark - 300 && t < T.scroll ? "" : undefined} />
            <TbPencil />
            <TbTextRecognition />
            <TbSignature />
          </aside>
          <aside className={s.acThumbs}>
            <span data-on="">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/jakeos/resume/resume-thumb.webp" alt="" width={120} height={155} loading="lazy" />
              <i>1</i>
            </span>
            <TbBookmark className={s.acDim} />
          </aside>
          <div className={s.acView} data-os="ac-page">
            <div className={s.acPage} style={{ "--p": eased } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/jakeos/resume/resume-760.webp"
                srcSet="/jakeos/resume/resume-760.webp 760w, /jakeos/resume/resume-1400.webp 1400w"
                sizes="(min-width: 1024px) 760px, 90vw"
                alt=""
                width={1400}
                height={1812}
                loading="lazy"
                decoding="async"
              />
              <span
                className={s.acMark}
                style={{
                  left: `${MARK.x}%`,
                  top: `${MARK.y}%`,
                  width: `${MARK.w}%`,
                  height: `${MARK.h}%`,
                  transform: `scaleX(${mark})`,
                }}
              />
            </div>
            <span className={s.acZoom}>
              <TbMinus /> {t < T.scroll ? "100%" : "Fit width"} <TbPlus />
            </span>
            <span className={s.acCount}>
              1 / 1 <TbChevronDown />
            </span>
          </div>
        </div>
      </div>
    </Win>
  );
}

const scene: SceneDef = {
  duration: T.end,
  cues: [
    { at: 700, to: "ac-page" },
    { at: T.mark - 500, to: "ac-hl", click: true },
    { at: T.marked - 200, to: "ac-page" },
    { at: T.bottom + 900, to: "ac-share" },
  ],
  apps: [[0, "Acrobat"]],
  Comp: Resume,
};

export default scene;
