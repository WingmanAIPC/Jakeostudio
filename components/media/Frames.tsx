import React from "react";
import { TbLock } from "react-icons/tb";

/** Device frames for previews. Purely decorative wrappers around an image or video. */

const SHADOW = "shadow-[0_28px_60px_-24px_rgb(0_0_0/0.45),0_10px_24px_-12px_rgb(0_0_0/0.25)]";

/** A plain phone bezel (no brand details). Children fill the screen. */
export function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[14%/6.6%] bg-[#0c0c0d] p-[3.4%] ring-1 ring-black/10 ${SHADOW} ${className}`}>
      <div className="relative overflow-hidden rounded-[11%/5.2%] bg-black [&>*]:block [&>*]:h-full [&>*]:w-full [&>*]:object-cover">
        {children}
      </div>
    </div>
  );
}

/** A minimal browser window with an address pill. */
export function BrowserFrame({
  url,
  children,
  className = "",
}: {
  url?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-[12px] bg-white ring-1 ring-black/10 ${SHADOW} ${className}`}>
      <div className="flex h-7 items-center gap-1.5 border-b border-black/[0.07] bg-[#f4f3f0] px-3" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-black/15" />
        <span className="h-2 w-2 rounded-full bg-black/15" />
        <span className="h-2 w-2 rounded-full bg-black/15" />
        {url ? (
          <span className="mx-auto flex min-w-0 items-center gap-1 truncate rounded-md bg-white px-2 py-[3px] font-mono text-[10px] leading-none text-black/55 ring-1 ring-black/[0.06]">
            <TbLock className="h-2.5 w-2.5 shrink-0" />
            {url}
          </span>
        ) : null}
        <span className="w-[30px] shrink-0" />
      </div>
      <div className="relative bg-black [&>*]:block [&>*]:h-auto [&>*]:w-full">{children}</div>
    </div>
  );
}

/** A frameless rounded screen for motion reels. */
export function FilmFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-[14px] bg-black ring-1 ring-black/10 [&>*]:block [&>*]:h-auto [&>*]:w-full ${SHADOW} ${className}`}
    >
      {children}
    </div>
  );
}
