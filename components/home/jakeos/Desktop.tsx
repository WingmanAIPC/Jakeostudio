import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiClaude } from "react-icons/si";
import { TbHammer, TbSchool, TbTrophy } from "react-icons/tb";
import { CONFIRMED, CONTACT } from "../../../lib/siteConfig";
import { ArrowRight, ArrowUpRight, ExternalLink } from "../../site/ui";
import { BlobGlyph, CursorGlyph, Letters } from "./data";
import os from "./jakeos.module.css";

/*
 * Desktop 1: Jake's introduction, laid out like his own Mac. Widgets on the
 * left, the intro on the wallpaper, his portrait on the right. This is the one
 * space rendered on the server: it holds the page's h1 and its first paint.
 */

export default function Desktop({ portrait, onOpen }: { portrait: string | null; onOpen: (space: number) => void }) {
  return (
    <div className={os.desk}>
      <div className={os.deskLeft}>
        <div className={os.widgetPair}>
          <DateWidget />
          <ClockWidget />
        </div>
        <RunningWidget onOpen={onOpen} />
      </div>

      <div className={os.intro}>
        <p className={os.kicker}>
          Product designer <span aria-hidden>·</span> Cincinnati, OH
        </p>
        <h1 id="hero-title" className={os.title}>
          Hi, I&rsquo;m Jake.
        </h1>
        <p className={os.lede}>
          I&rsquo;m a product designer in Cincinnati who also builds and ships working apps. I take an idea from first
          sketch to a live product, from Figma to code.
        </p>
        {CONFIRMED.openToWork ? (
          <p className={os.status}>
            <span className={os.statusDot} aria-hidden />
            Open to remote or hybrid product design roles.
          </p>
        ) : null}
        <div className={os.ctas}>
          <a href="#work" className={os.btnLight}>
            See my work <ArrowRight className="h-4 w-4" />
          </a>
          <ExternalLink href={CONTACT.resume} className={os.btnGlass} note="PDF, opens in a new tab">
            Resume (PDF) <ArrowUpRight className="h-4 w-4" />
          </ExternalLink>
          <a href={CONTACT.mailto} className={`${os.btnGlass} ${os.btnMail}`}>
            Email me
          </a>
        </div>
      </div>

      <ul className={os.chips} aria-label="Highlights">
        <li>
          <Link href="/work/wingman" prefetch={false} className={os.chip}>
            <span className={os.chipIcon} data-tone="app" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/optimized/wingman-icon.webp" alt="" width={44} height={44} />
            </span>
            <span className={os.chipText}>
              <strong>Wingman</strong>
              <span>Live on the App Store</span>
            </span>
          </Link>
        </li>
        <li>
          <Link href="/about#story-title" prefetch={false} className={os.chip}>
            <span className={os.chipIcon} data-tone="gold" aria-hidden>
              <TbTrophy />
            </span>
            <span className={os.chipText}>
              <strong>1st of 44,000</strong>
              <span>Adobe Certified Associate US Nationals, 2021</span>
            </span>
          </Link>
        </li>
        <li>
          <Link href="/about" prefetch={false} className={os.chip}>
            <span className={os.chipIcon} data-tone="blue" aria-hidden>
              <TbSchool />
            </span>
            <span className={os.chipText}>
              <strong>BFA, Graphic Design</strong>
              <span>University of Dayton, 2025</span>
            </span>
          </Link>
        </li>
      </ul>

      <div className={os.deskRight}>
        <figure className={os.portrait}>
          <span className={os.portraitGlow} aria-hidden />
          {portrait ? (
            <Image
              src={portrait}
              alt="Portrait of Jake Owens"
              fill
              priority
              sizes="(min-width: 1180px) 300px, (min-width: 720px) 260px, 46vw"
              className={os.portraitImg}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} className={os.portraitMark} />
          )}
          <figcaption className={os.portraitCap}>
            <strong>Jake Owens</strong>
            <span>Product designer</span>
          </figcaption>
        </figure>
        <div className={os.miniWidgets} aria-hidden>
          <DateWidget />
          <ClockWidget />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Widgets ───────────────────────── */

/** Today's date in the visitor's time zone (rendered after hydration). */
function DateWidget({ compact = false }: { compact?: boolean }) {
  const [d, setD] = useState<Date | null>(null);
  useEffect(() => {
    setD(new Date());
    const t = window.setInterval(() => setD(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className={`${os.widget} ${os.dateW}`} data-compact={compact ? "" : undefined} aria-hidden>
      <span className={os.dateTop}>
        {d ? d.toLocaleDateString(undefined, { weekday: "short", month: "short" }) : " "}
      </span>
      <span className={os.dateDay}>{d ? d.getDate() : " "}</span>
      {compact ? <span className={os.dateTime}>{d ? time(d) : " "}</span> : null}
    </div>
  );
}

function time(d: Date, timeZone?: string) {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone }).replace(/\s?[AP]M$/, "");
}

/** The time in Cincinnati, with a ring of ticks like Jake's clock widget. */
function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className={`${os.widget} ${os.clockW}`} aria-hidden>
      <span className={os.clockTicks} />
      <span className={os.clockTime}>{now ? time(now, "America/New_York") : " "}</span>
      <span className={os.clockCity}>Cincinnati</span>
    </div>
  );
}

const RUNNING: { glyph: React.ReactNode; name: string; what: string; state: "bar" | "spin" | "done" | "live"; space: number }[] = [
  { glyph: <SiClaude />, name: "Claude", what: "JGMMA dashboard", state: "bar", space: 2 },
  { glyph: <TbHammer />, name: "Grok Build", what: "Wingman iOS", state: "spin", space: 4 },
  { glyph: <CursorGlyph />, name: "Cursor", what: "Biro Labels", state: "done", space: 5 },
  { glyph: <BlobGlyph />, name: "Grok Bot", what: "Agent team", state: "live", space: 3 },
  { glyph: <Letters>Pr</Letters>, name: "Premiere Pro", what: "Cloverleaf reel", state: "bar", space: 1 },
];

/** "Running now": the agents and apps at work on the other desktops. Each row opens its desktop. */
function RunningWidget({ onOpen }: { onOpen: (space: number) => void }) {
  return (
    <div className={`${os.widget} ${os.runW}`}>
      <p className={os.runHead}>
        <span>Running now</span>
        <span className={os.runCount} aria-hidden>
          <span className={os.statusDot} /> {RUNNING.length}
        </span>
      </p>
      <ul className={os.runList}>
        {RUNNING.map((r, i) => (
          <li key={r.name}>
            <button type="button" className={os.runRow} onClick={() => onOpen(r.space)}>
              <span className={os.runGlyph} aria-hidden>
                {r.glyph}
              </span>
              <span className={os.runText}>
                <strong>{r.what}</strong>
                <span>{r.name}</span>
              </span>
              <span className={os.runState} data-state={r.state} style={{ "--i": i } as React.CSSProperties} aria-hidden>
                {r.state === "bar" ? <i /> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
