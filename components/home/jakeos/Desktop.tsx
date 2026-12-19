import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbBrandApple, TbSchool, TbTrophy } from "react-icons/tb";
import { CONFIRMED, CONTACT } from "../../../lib/siteConfig";
import { ArrowRight, ArrowUpRight, ExternalLink } from "../../site/ui";
import os from "./jakeos.module.css";

/*
 * Desktop 1: Jake's introduction. Glass tiles over the earth at sunrise, clear
 * at the top and frosted toward the bottom: the hero with big type, his
 * portrait, three highlights (Wingman, the Adobe title, his degree) and two
 * widgets. This is the one space rendered on the server: it holds the
 * page's h1 and its first paint.
 */

export default function Desktop({ portrait }: { portrait: string | null }) {
  return (
    <div className={os.land}>
      <div className={os.bento}>
        <div className={`${os.tile} ${os.hero}`} style={{ "--i": 0 } as React.CSSProperties}>
          <p className={os.heroTop}>
            <span className={os.pill}>Product designer</span>
            <span className={os.pill}>Cincinnati, OH</span>
            {CONFIRMED.openToWork ? (
              <span className={`${os.pill} ${os.pillLive}`}>
                <span className={os.liveDot} aria-hidden />
                Open to work
              </span>
            ) : null}
          </p>
          <h1 id="hero-title" className={os.heroTitle}>
            Hi, I&rsquo;m Jake.
          </h1>
          <p className={os.heroLede}>I design products and build them, from the first sketch to a live app.</p>
          <div className={os.heroCtas}>
            <a href="#work" className={os.btnDark}>
              See my work <ArrowRight className="h-4 w-4" />
            </a>
            <ExternalLink href={CONTACT.resume} className={os.btnWhite} note="PDF, opens in a new tab">
              Resume <ArrowUpRight className="h-4 w-4" />
            </ExternalLink>
            <a href={CONTACT.mailto} className={os.btnText}>
              Email me
            </a>
          </div>
        </div>

        <figure className={`${os.tile} ${os.photo}`} style={{ "--i": 1 } as React.CSSProperties}>
          {portrait ? (
            <Image
              src={portrait}
              alt="Portrait of Jake Owens"
              fill
              priority
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 40vw, 100vw"
              className={os.photoImg}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} className={os.photoMark} />
          )}
          <figcaption className={os.photoCap}>
            <strong>Jake Owens</strong>
            <span>Designer who builds</span>
          </figcaption>
        </figure>

        <ul className={os.highs} aria-label="Highlights">
          <li style={{ "--i": 2 } as React.CSSProperties}>
            <Link href="/work/wingman" prefetch={false} className={`${os.tile} ${os.high}`} data-tone="wingman">
              <span className={os.highKicker}>
                <TbBrandApple aria-hidden /> Live on the App Store
              </span>
              <span className={os.highArt} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={os.highAppIcon} src="/optimized/wingman-icon.webp" alt="" width={64} height={64} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={os.highPhone}
                  src="/jakeos/wingman/home-sm.webp"
                  alt=""
                  width={360}
                  height={783}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <strong className={os.highTitle}>Wingman</strong>
              <span className={os.highSub}>An EQ coach for iPhone, designed and built solo.</span>
              <ArrowUpRight className={os.highGo} />
            </Link>
          </li>
          <li style={{ "--i": 3 } as React.CSSProperties}>
            <Link href="/about#story-title" prefetch={false} className={`${os.tile} ${os.high}`} data-tone="adobe">
              <span className={os.highKicker}>
                <TbTrophy aria-hidden /> Adobe Certified Associate
              </span>
              <span className={os.highArt} aria-hidden>
                <span className={os.highBig}>
                  1<sup>st</sup>
                </span>
                <span className={os.highOf}>of 44,000</span>
              </span>
              <strong className={os.highTitle}>US National Champion</strong>
              <span className={os.highSub}>2021, and 6th at the worldwide final.</span>
              <ArrowUpRight className={os.highGo} />
            </Link>
          </li>
          <li style={{ "--i": 4 } as React.CSSProperties}>
            <Link href="/about" prefetch={false} className={`${os.tile} ${os.high}`} data-tone="ud">
              <span className={os.highKicker}>
                <TbSchool aria-hidden /> University of Dayton
              </span>
              <span className={os.highArt} aria-hidden>
                <span className={`${os.highBig} ${os.highOutline}`}>BFA</span>
                <span className={os.highOf}>Class of 2025</span>
              </span>
              <strong className={os.highTitle}>Graphic Design</strong>
              <span className={os.highSub}>With a minor in Media Communications.</span>
              <ArrowUpRight className={os.highGo} />
            </Link>
          </li>
        </ul>

        <div className={os.widgets} aria-hidden>
          <ClockWidget />
          <DateWidget />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Widgets ───────────────────────── */

/** An analog clock on Cincinnati time. */
function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  let h = 10;
  let m = 9;
  let s = 30;
  if (now) {
    const parts = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
      timeZone: "America/New_York",
    }).formatToParts(now);
    const get = (k: string) => Number(parts.find((p) => p.type === k)?.value ?? 0);
    h = get("hour") % 12;
    m = get("minute");
    s = get("second");
  }
  return (
    <div className={`${os.tile} ${os.widget2}`} style={{ "--i": 5 } as React.CSSProperties}>
      <svg viewBox="0 0 100 100" className={os.clockFace}>
        {Array.from({ length: 12 }, (_, i) => (
          <text key={i} x={50 + 36 * Math.sin((i + 1) * (Math.PI / 6))} y={53.5 - 36 * Math.cos((i + 1) * (Math.PI / 6))}>
            {i + 1}
          </text>
        ))}
        <line x1="50" y1="50" x2="50" y2="27" transform={`rotate(${(h + m / 60) * 30} 50 50)`} className={os.handH} />
        <line x1="50" y1="50" x2="50" y2="15" transform={`rotate(${(m + s / 60) * 6} 50 50)`} className={os.handM} />
        <line x1="50" y1="58" x2="50" y2="13" transform={`rotate(${s * 6} 50 50)`} className={os.handS} />
        <circle cx="50" cy="50" r="2.6" className={os.handPin} />
      </svg>
      <span className={os.widgetLabel}>Cincinnati</span>
    </div>
  );
}

/** Today's date in the visitor's time zone. */
function DateWidget() {
  const [d, setD] = useState<Date | null>(null);
  useEffect(() => {
    setD(new Date());
    const t = window.setInterval(() => setD(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className={`${os.tile} ${os.widget2}`} style={{ "--i": 6 } as React.CSSProperties}>
      <span className={os.dateDow}>{d ? d.toLocaleDateString("en-US", { weekday: "long" }) : " "}</span>
      <span className={os.dateNum}>{d ? d.getDate() : " "}</span>
      <span className={os.widgetLabel}>{d ? d.toLocaleDateString("en-US", { month: "long" }) : " "}</span>
    </div>
  );
}
