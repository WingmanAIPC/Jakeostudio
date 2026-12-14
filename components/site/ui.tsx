import React from "react";

/** Shared class strings for the token-based pages (home, archive, case studies). */
export const ui = {
  page: "site mx-auto w-full max-w-page px-5 md:px-8",
  label: "font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted",
  btnPrimary:
    "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-canvas transition-colors hover:bg-ink/85",
  btnSecondary:
    "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.05]",
  textLink:
    "font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink",
  chip: "inline-flex items-center rounded-full border border-line px-3 py-1 text-[13px] text-muted",
  h2: "text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[36px]",
  section: "py-16 md:py-28",
} as const;

export function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
    </svg>
  );
}

export function ArrowUpRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

/** External link that says so to screen readers. */
export function ExternalLink({
  href,
  className,
  children,
  note = "opens in a new tab",
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  note?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> ({note})</span>
    </a>
  );
}
