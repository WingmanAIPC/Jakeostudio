import React from "react";
import { SiClaude, SiFigma, SiGooglechrome, SiVercel, SiXcode } from "react-icons/si";
import { TbBrush, TbFileText, TbHammer, TbMail } from "react-icons/tb";
import { CONTACT } from "../../../lib/siteConfig";
import os from "./jakeos.module.css";

/*
 * JakeOS content: the desktops (spaces), the dock and the notifications.
 * Every app here is one Jake uses (his Mac dock, Dec 2026, plus Procreate on
 * the iPad and the Adobe apps he named). Every project fact comes from the
 * case studies on this site.
 */

export type SpaceId = "desktop" | "create" | "claude" | "agents" | "xcode" | "cursor";

export interface Space {
  id: SpaceId;
  /** Label in Mission Control and the space switcher */
  name: string;
  /** Frontmost app when the space opens (menu bar) */
  app: string;
  caption?: string;
  link?: { label: string; href: string };
}

export const SPACES: Space[] = [
  { id: "desktop", name: "Desktop", app: "Finder" },
  {
    id: "create",
    name: "Create",
    app: "Procreate",
    caption: "Sketch in Procreate, build assets in Adobe, lay out screens in Figma.",
    link: { label: "See the artwork", href: "#posters" },
  },
  {
    id: "claude",
    name: "Claude",
    app: "Claude",
    caption: "Agents write the code. I direct, review and test.",
    link: { label: "JGMMA case study", href: "/work/jgmma" },
  },
  {
    id: "agents",
    name: "Agents",
    app: "Grok Bot",
    caption: "My agent team researches, builds, deploys, and drives a browser to test.",
    link: { label: "All projects", href: "/work" },
  },
  {
    id: "xcode",
    name: "Xcode",
    app: "Xcode",
    caption: "Hands-on in SwiftUI. Wingman: designed and built solo, live on the App Store.",
    link: { label: "Wingman case study", href: "/work/wingman" },
  },
  {
    id: "cursor",
    name: "Cursor",
    app: "Cursor",
    caption: "Hands-on in Cursor. Biro Labels: a Next.js storefront with Stripe checkout.",
    link: { label: "Biro Labels case study", href: "/work/biro-labels" },
  },
];

/* ───────────────────────── App glyphs (clear, single-colour icons) ───────────────────────── */

export function Letters({ children }: { children: string }) {
  return <span className={os.letters}>{children}</span>;
}

/** Grok Bot: a round agent with two eyes. `eyes` colours the eyes for the coloured avatars. */
export function BlobGlyph({ className, eyes = "#0b0b1a" }: { className?: string; eyes?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path
        d="M16.4 3.6c6.6.2 11.2 5.3 10.9 11.9-.3 7.2-5.2 12.9-12 12.9C8.6 28.4 4.6 23.5 4.8 17 5 9.4 9.9 3.4 16.4 3.6z"
        fill="currentColor"
      />
      <path d="M12.6 12.2l1.1 4.6M18.9 11.9l1.3 4.5" stroke={eyes} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Cursor: a hexagon with a pointer in it. */
export function CursorGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <path d="M16 3.6l10.8 6.2v12.4L16 28.4 5.2 22.2V9.8z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M11.4 10.8l10.4 5-4.5 1.5-2 4.4z" fill="currentColor" />
    </svg>
  );
}

/** The jo monogram, Jake's own mark, stands in for Finder. */
export function JoGlyph() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} className={os.joGlyph} />;
}

/* ───────────────────────── Dock ───────────────────────── */

export type DockItem = {
  id: string;
  label: string;
  glyph: React.ReactNode;
  /** Space it opens */
  space?: number;
  href?: string;
  external?: boolean;
  /** Also shown in the compact (phone) dock */
  compact?: boolean;
  /** Draw a divider before this item */
  divider?: boolean;
};

export const DOCK: DockItem[] = [
  { id: "finder", label: "Desktop", glyph: <JoGlyph />, space: 0, compact: true },
  { id: "procreate", label: "Procreate", glyph: <TbBrush />, space: 1 },
  { id: "figma", label: "Figma", glyph: <SiFigma />, space: 1, compact: true },
  { id: "photoshop", label: "Photoshop", glyph: <Letters>Ps</Letters>, space: 1 },
  { id: "illustrator", label: "Illustrator", glyph: <Letters>Ai</Letters>, space: 1 },
  { id: "premiere", label: "Premiere Pro", glyph: <Letters>Pr</Letters>, space: 1 },
  { id: "aftereffects", label: "After Effects", glyph: <Letters>Ae</Letters>, space: 1 },
  { id: "claude", label: "Claude", glyph: <SiClaude />, space: 2, compact: true, divider: true },
  { id: "grokbot", label: "Grok Bot", glyph: <BlobGlyph />, space: 3, compact: true },
  { id: "grokbuild", label: "Grok Build", glyph: <TbHammer />, space: 4 },
  { id: "xcode", label: "Xcode", glyph: <SiXcode />, space: 4, compact: true },
  { id: "cursor", label: "Cursor", glyph: <CursorGlyph />, space: 5, compact: true },
  { id: "chrome", label: "Chrome", glyph: <SiGooglechrome />, space: 5 },
  { id: "resume", label: "Resume.pdf", glyph: <TbFileText />, href: CONTACT.resume, external: true, divider: true },
  { id: "mail", label: "Email Jake", glyph: <TbMail />, href: CONTACT.mailto, compact: true },
];

/* ───────────────────────── Notifications ─────────────────────────
   Agents and apps finishing work on other desktops while you watch one. */

export type Note = { id: string; glyph: React.ReactNode; app: string; title: string; body: string; space: number };

export const NOTES: Note[] = [
  { id: "builda", glyph: <BlobGlyph />, app: "Grok Bot", title: "BUILDA BOY", body: "The JGMMA dashboard preview is live.", space: 3 },
  { id: "xcode", glyph: <SiXcode />, app: "Xcode", title: "Build Succeeded", body: "WingmanPro on the iOS Simulator", space: 4 },
  { id: "claude", glyph: <SiClaude />, app: "Claude", title: "Claude", body: "Finished 3 subagents on jgmma-web.", space: 2 },
  { id: "cursor", glyph: <CursorGlyph />, app: "Cursor", title: "Cursor Agent", body: "The Stripe webhook change is ready to review.", space: 5 },
  { id: "vercel", glyph: <SiVercel />, app: "Vercel", title: "Deployment ready", body: "biro-labels is live.", space: 5 },
  { id: "premiere", glyph: <Letters>Pr</Letters>, app: "Premiere Pro", title: "Export complete", body: "Cloverleaf outro", space: 1 },
  { id: "randy", glyph: <BlobGlyph />, app: "Grok Bot", title: "RESEARCH RANDY", body: "References for the Biro Labels product pages are in.", space: 3 },
];

export const noteById = (id: string) => NOTES.find((n) => n.id === id)!;
