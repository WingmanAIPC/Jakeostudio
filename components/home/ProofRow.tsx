import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TbPlus, TbSchool, TbTrophy } from "react-icons/tb";
import { posterSrc } from "../../lib/archive";
import { APP_STORE_URL } from "../../lib/siteConfig";
import { ArrowRight, ArrowUpRight, ExternalLink } from "../site/ui";
import home from "./home.module.css";

/*
 * Three proof points under the hero. Each is a button that opens a small panel
 * (hover with a mouse, click or Enter otherwise) with a visual and a link.
 * Every line here comes from the current site: case study copy, the About
 * story, and the archive captions.
 */

const linkCls = "inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-ink hover:text-accent";

/* eslint-disable @next/next/no-img-element -- tiny decorative thumbnails, sized in CSS */
const ITEMS = [
  {
    id: "wingman",
    head: "Wingman",
    text: "Live on the App Store",
    icon: <img src="/optimized/wingman-icon.webp" alt="" width={44} height={44} className="h-full w-full rounded-[11px] object-cover" />,
    tone: "app",
    panel: (
      <>
        <div className="flex justify-center gap-2.5 rounded-[14px] bg-accent/[0.09] px-4 pb-0 pt-4" aria-hidden>
          {["home", "checkin", "insight"].map((s, n) => (
            <img
              key={s}
              src={`/optimized/wingman-screen-${s}.webp`}
              alt=""
              width={324}
              height={640}
              loading="lazy"
              className={`w-[29%] rounded-t-[12px] shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35)] ${n === 1 ? "-mt-1" : "mt-2"}`}
            />
          ))}
        </div>
        <p className="mt-4 text-[15px] font-semibold">
          Wingman <span className="font-normal text-muted">· iOS app</span>
        </p>
        <p className="mt-1 text-[14px] leading-[1.55] text-muted">
          An AI life coach that personalizes every chat with a 13-metric emotional intelligence profile. Designed and
          built solo.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          <Link href="/work/wingman" className={linkCls}>
            Case study <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <ExternalLink href={APP_STORE_URL} className={linkCls}>
            App Store <ArrowUpRight className="h-3.5 w-3.5" />
          </ExternalLink>
        </div>
      </>
    ),
  },
  {
    id: "aca",
    head: "1st of 44,000",
    text: "Adobe Certified Associate US National Championship, 2021",
    icon: <TbTrophy className="h-[22px] w-[22px]" aria-hidden />,
    tone: "amber",
    panel: (
      <>
        <div className="flex gap-4">
          <img
            src={posterSrc("out-of-sync", 480)}
            alt="Out of Sync poster"
            width={480}
            height={702}
            loading="lazy"
            className="w-[92px] shrink-0 rounded-[10px] shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35)]"
          />
          <div>
            <p className="text-[15px] font-semibold leading-snug">1st out of 44,000 students</p>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-muted">
              Adobe Certified Associate US National Championship, 2021, with the poster <em>Out of Sync</em>.
            </p>
          </div>
        </div>
        <div className="mt-2">
          <Link href="/about#story-title" className={linkCls}>
            Read the story <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </>
    ),
  },
  {
    id: "bfa",
    head: "BFA, Graphic Design",
    text: "University of Dayton, 2025",
    icon: <TbSchool className="h-[22px] w-[22px]" aria-hidden />,
    tone: "blue",
    panel: (
      <>
        <div className="flex items-end justify-center gap-2.5 rounded-[14px] bg-ink/[0.05] px-4 py-4" aria-hidden>
          {["whm-dayton", "women-lead", "professional-development"].map((slug, n) => (
            <img
              key={slug}
              src={posterSrc(slug, 480)}
              alt=""
              width={480}
              height={n === 0 ? 480 : 621}
              loading="lazy"
              className={`w-[28%] rounded-[8px] shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35)] ${n === 1 ? "-translate-y-1" : ""}`}
            />
          ))}
        </div>
        <p className="mt-2 text-[12px] text-muted">Posters for UD&rsquo;s Women&rsquo;s Center and Center for Leadership</p>
        <p className="mt-3 text-[15px] font-semibold">University of Dayton, 2025</p>
        <p className="mt-1 text-[14px] leading-[1.55] text-muted">
          Started in digital and fine art, then moved through typography, design systems, branding, and client work.
        </p>
        <div className="mt-2">
          <Link href="/about" className={linkCls}>
            More about me <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </>
    ),
  },
];
/* eslint-enable @next/next/no-img-element */

export default function ProofRow({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<number>();
  const rootRef = useRef<HTMLUListElement>(null);

  const later = useCallback((id: string | null, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(id), ms);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Escape closes and returns focus; a press outside closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      document.getElementById(`proof-btn-${open}`)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <ul ref={rootRef} className={`grid gap-2 md:grid-cols-3 md:gap-3 ${className}`} aria-label="Highlights">
      {ITEMS.map((item) => {
        const isOpen = open === item.id;
        return (
          <li
            key={item.id}
            className={home.proof}
            onPointerEnter={(e) => e.pointerType === "mouse" && later(item.id, open ? 0 : 120)}
            onPointerLeave={(e) => e.pointerType === "mouse" && later(null, 200)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) later(null, 0);
            }}
          >
            <button
              id={`proof-btn-${item.id}`}
              type="button"
              className={home.proofBtn}
              aria-expanded={isOpen}
              aria-controls={`proof-pop-${item.id}`}
              onClick={() => {
                window.clearTimeout(timer.current);
                setOpen(isOpen ? null : item.id);
              }}
            >
              <span className={home.proofIcon} data-tone={item.tone}>
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-tight text-ink">{item.head}</span>
                <span className="mt-1 block text-[13.5px] leading-snug text-muted">{item.text}</span>
              </span>
              <TbPlus className={home.proofPlus} aria-hidden />
            </button>
            <div
              id={`proof-pop-${item.id}`}
              role="region"
              aria-label={item.head}
              className={home.proofPop}
              data-open={isOpen ? "" : undefined}
            >
              {item.panel}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
