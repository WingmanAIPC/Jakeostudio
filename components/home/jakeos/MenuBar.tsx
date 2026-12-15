import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { TbLayoutGrid, TbPlayerPauseFilled, TbPlayerPlayFilled, TbRefresh } from "react-icons/tb";
import { NAV } from "../../../lib/siteConfig";
import { WORDMARK_SRC } from "../../site/SiteHeader";
import { SPACES } from "./data";
import { osStore, useOs } from "./store";
import os from "./jakeos.module.css";

/*
 * The JakeOS menu bar is also the site header on the home page: the wordmark
 * where the Apple menu would be, the frontmost app in bold, then the site's
 * own menus. While the desktop is on screen it also carries the tour control
 * and the desktop switcher. It stays pinned as the page scrolls.
 */
export default function MenuBar() {
  const { app, heroIn, active, overview, tour, ready } = useOs();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const tourBtn =
    tour === "auto"
      ? { label: "Pause the tour", icon: <TbPlayerPauseFilled /> }
      : tour === "paused"
        ? { label: "Play the tour", icon: <TbPlayerPlayFilled /> }
        : tour === "done" || tour === "manual"
          ? { label: tour === "done" ? "Replay the tour" : "Resume the tour", icon: <TbRefresh /> }
          : { label: "Play the tour", icon: <TbPlayerPlayFilled /> };

  return (
    <header
      className={os.menubar}
      data-scrolled={scrolled ? "" : undefined}
      data-hero={heroIn && ready ? "" : undefined}
    >
      <div className={os.mbLeft}>
        <Link href="/" prefetch={false} className={os.mbBrand} aria-label="Jake Owens, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={WORDMARK_SRC} alt="" width={300} height={76} />
        </Link>
        <span className={os.mbApp} aria-hidden>
          {app}
        </span>
        <nav aria-label="Primary" className={os.mbNav}>
          <ul>
            {NAV.map((item) => (
              <li key={item.label}>
                <MenuLink item={item} />
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={os.mbRight}>
        <div className={os.mbOs} role="group" aria-label="JakeOS desktops" hidden={!ready}>
          <button type="button" className={os.mbIconBtn} onClick={osStore.tour} aria-label={tourBtn.label} title={tourBtn.label}>
            {tourBtn.icon}
          </button>
          <button
            type="button"
            className={os.mbIconBtn}
            data-os="mc"
            data-on={overview ? "" : undefined}
            onClick={osStore.overview}
            aria-pressed={overview}
            aria-label="Show all desktops"
            title="Show all desktops"
          >
            <TbLayoutGrid />
          </button>
          <ol className={os.dots} aria-label="Desktops">
            {SPACES.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  data-os={`dot-${i}`}
                  className={os.dot}
                  aria-current={i === active && !overview ? "true" : undefined}
                  aria-label={`${s.name} (desktop ${i + 1} of ${SPACES.length})`}
                  onClick={() => osStore.space(i)}
                />
              </li>
            ))}
          </ol>
        </div>
        <span className={os.mbStatus} aria-hidden>
          <WifiIcon />
          <BatteryIcon />
        </span>
        <MenuClock />
        <button
          ref={buttonRef}
          type="button"
          className={os.mbMenuBtn}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div ref={panelRef} id={menuId} hidden={!open} className={os.mbPanel}>
        <nav aria-label="Primary mobile">
          <ul>
            {NAV.map((item) => (
              <li key={item.label}>
                <MenuLink item={item} onNavigate={() => setOpen(false)} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function MenuLink({ item, onNavigate }: { item: (typeof NAV)[number]; onNavigate?: () => void }) {
  if ("external" in item && item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>
        {item.label}
        <span className="sr-only"> (PDF, opens in a new tab)</span>
      </a>
    );
  }
  if (item.href.startsWith("#")) {
    return (
      <a href={item.href} onClick={onNavigate}>
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} prefetch={false} onClick={onNavigate}>
      {item.label}
    </Link>
  );
}

/** "Mon Dec 14  5:31 PM" in the visitor's own time, like the macOS menu bar. */
function MenuClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className={os.mbClock} aria-hidden>
      {now ? (
        <>
          <span className={os.mbDate}>
            {now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }).replace(",", "")}
          </span>
          {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
        </>
      ) : null}
    </span>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 20 16" width="17" height="14" fill="currentColor">
      <path d="M10 13.6l2.3-2.6a3.3 3.3 0 00-4.6 0z" />
      <path d="M10 6.6c2.2 0 4.2.9 5.7 2.3l-1.5 1.7A6 6 0 0010 8.9a6 6 0 00-4.2 1.7L4.3 8.9A8.3 8.3 0 0110 6.6z" opacity=".95" />
      <path d="M10 2.2c3.5 0 6.7 1.4 9 3.6l-1.5 1.7A10.6 10.6 0 0010 4.5c-2.9 0-5.6 1.2-7.5 3L1 5.8a12.9 12.9 0 019-3.6z" opacity=".95" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg viewBox="0 0 28 14" width="25" height="13" fill="none">
      <rect x=".75" y=".75" width="23" height="12.5" rx="3.6" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.3" />
      <rect x="2.6" y="2.6" width="19.3" height="8.8" rx="2" fill="currentColor" />
      <path d="M25.6 4.8v4.4c.9-.3 1.5-1.2 1.5-2.2s-.6-1.9-1.5-2.2z" fill="currentColor" fillOpacity=".55" />
    </svg>
  );
}
