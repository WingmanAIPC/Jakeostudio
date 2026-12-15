import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { NAV } from "../../lib/siteConfig";

export const WORDMARK_SRC = "/optimized/wordmark-white.webp";

function isActive(pathname: string, href: string) {
  if (!href.startsWith("/") || href === "/resume") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItem({
  item,
  pathname,
  className,
  onNavigate,
}: {
  item: (typeof NAV)[number];
  pathname: string;
  className: string;
  onNavigate?: () => void;
}) {
  const active = isActive(pathname, item.href);
  if ("external" in item && item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={onNavigate}
      >
        {item.label}
        <span className="sr-only"> (PDF, opens in a new tab)</span>
      </a>
    );
  }
  if (item.href.startsWith("#")) {
    return (
      <a href={item.href} className={className} onClick={onNavigate}>
        {item.label}
      </a>
    );
  }
  return (
    <Link
      href={item.href}
      className={className}
      aria-current={active ? "page" : undefined}
      data-active={active ? "" : undefined}
      onClick={onNavigate}
    >
      {item.label}
    </Link>
  );
}

/**
 * Site header: wordmark left, four links right.
 * Desktop: a floating pill bar. Mobile: a plain top bar with a Menu button.
 */
export default function SiteHeader() {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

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

  const deskLink =
    "inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.07] data-[active]:bg-ink data-[active]:text-canvas";
  const mobileLink =
    "flex min-h-[52px] items-center border-b border-line px-1 text-lg font-medium text-ink last:border-b-0";

  return (
    <>
      <header className="site fixed inset-x-0 top-0 z-50 md:top-3 md:px-4">
        <div className="mx-auto flex h-14 max-w-page items-center justify-between border-b border-line bg-canvas/85 px-4 backdrop-blur-md md:h-[60px] md:rounded-full md:border md:pl-6 md:pr-2.5 md:shadow-[0_6px_24px_rgb(0_0_0/0.06)]">
          <Link href="/" className="flex items-center rounded-md py-2" aria-label="Jake Owens, home">
            <img
              src={WORDMARK_SRC}
              alt=""
              width={300}
              height={76}
              className="wordmark-img h-[22px] w-auto md:h-[24px]"
            />
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.label}>
                  <NavItem item={item} pathname={pathname} className={deskLink} />
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={buttonRef}
            type="button"
            className="-mr-2 inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full px-3 text-[15px] font-medium text-ink md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              {open ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 8h16M4 16h16" />
              )}
            </svg>
          </button>
        </div>

        <div
          ref={panelRef}
          id={menuId}
          hidden={!open}
          className="border-b border-line bg-canvas px-4 pb-2 md:hidden"
        >
          <nav aria-label="Primary mobile">
            <ul>
              {NAV.map((item) => (
                <li key={item.label}>
                  <NavItem
                    item={item}
                    pathname={pathname}
                    className={mobileLink}
                    onNavigate={() => setOpen(false)}
                  />
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      {/* Reserve the header's height so nothing slides under it (no layout shift). */}
      <div className="h-14 md:h-[84px]" aria-hidden />
    </>
  );
}
