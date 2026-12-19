import React, { useEffect, useRef, useState } from "react";
import { SiAppstore, SiClaude, SiVercel, SiXcode } from "react-icons/si";
import { TbBrush, TbCube, TbFileText, TbFileTypePdf, TbMail } from "react-icons/tb";
import { CONTACT } from "../../../lib/siteConfig";
import os from "./jakeos.module.css";

/*
 * JakeOS content: the desktops (spaces), the dock and the notifications.
 * The chrome is black and white; each app keeps its own icon colours so it is
 * recognisable at a glance. Every project fact comes from the case studies.
 */

export type SpaceId =
  | "desktop"
  | "design"
  | "xcode"
  | "claude"
  | "grokbot"
  | "grokbuild"
  | "aftereffects"
  | "resume";

export interface Space {
  id: SpaceId;
  /** Label in Mission Control and the space switcher */
  name: string;
  /** Frontmost app when the space opens (menu bar) */
  app: string;
  /** Its icon, for the light Mission Control on phones */
  icon: AppKey;
}

export const SPACES: Space[] = [
  { id: "desktop", name: "Desktop", app: "Finder", icon: "jo" },
  { id: "design", name: "Design", app: "Photoshop", icon: "ps" },
  { id: "xcode", name: "Xcode", app: "Xcode", icon: "xcode" },
  { id: "claude", name: "Claude Code", app: "Claude", icon: "claude" },
  { id: "grokbot", name: "Grok Bot", app: "Grok Bot", icon: "grokbot" },
  { id: "grokbuild", name: "Grok Build", app: "Grok Build", icon: "grokbuild" },
  { id: "aftereffects", name: "After Effects", app: "After Effects", icon: "ae" },
  { id: "resume", name: "Resume", app: "Acrobat", icon: "acrobat" },
];

/* ───────────────────────── App glyphs ───────────────────────── */

export function Letters({ children }: { children: string }) {
  return <span className={os.letters}>{children}</span>;
}

/** Grok Bot: a round agent with two eyes. `eyes` colours the eyes for the coloured avatars. */
export function BlobGlyph({ className, eyes = "#000" }: { className?: string; eyes?: string }) {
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

/**
 * Grok Build's own app icon. Drop the icon exported from the installed app at
 * public/jakeos/icons/grokbuild.png (square, 256px or more) and it shows
 * everywhere the app appears; until then a plain cube stands in.
 */
export const GROK_BUILD_ICON = "/jakeos/icons/grokbuild.png";

function GrokBuildGlyph() {
  const [ok, setOk] = useState(true);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setOk(false);
  }, []);
  if (!ok) return <TbCube />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={GROK_BUILD_ICON} alt="" width={256} height={256} className={os.iconImg} onError={() => setOk(false)} />;
}

/** The jo monogram, Jake's own mark, stands in for Finder. */
export function JoGlyph() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} className={os.joGlyph} />;
}

/** Figma's five-shape mark in its own colours. */
export function FigmaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 38 57" className={className} aria-hidden>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
    </svg>
  );
}

export type AppKey =
  | "jo"
  | "ps"
  | "ai"
  | "figma"
  | "xcode"
  | "claude"
  | "grokbot"
  | "grokbuild"
  | "chrome"
  | "ae"
  | "pr"
  | "resume"
  | "mail"
  | "vercel"
  | "procreate"
  | "appstore"
  | "acrobat";

/** A full app icon tile in the app's own colours. Sized by its parent (font-size sets the glyph). */
export function AppIcon({ app, className = "" }: { app: AppKey; className?: string }) {
  let glyph: React.ReactNode = null;
  switch (app) {
    case "jo":
      glyph = <JoGlyph />;
      break;
    case "ps":
      glyph = <Letters>Ps</Letters>;
      break;
    case "ai":
      glyph = <Letters>Ai</Letters>;
      break;
    case "ae":
      glyph = <Letters>Ae</Letters>;
      break;
    case "pr":
      glyph = <Letters>Pr</Letters>;
      break;
    case "figma":
      glyph = <FigmaMark className={os.figmaMark} />;
      break;
    case "xcode":
      glyph = <SiXcode />;
      break;
    case "claude":
      glyph = <SiClaude />;
      break;
    case "grokbot":
      glyph = <BlobGlyph eyes="#000" />;
      break;
    case "grokbuild":
      glyph = <GrokBuildGlyph />;
      break;
    case "acrobat":
      glyph = <TbFileTypePdf />;
      break;
    case "chrome":
      glyph = <span className={os.chromeMark} />;
      break;
    case "resume":
      glyph = <TbFileText />;
      break;
    case "mail":
      glyph = <TbMail />;
      break;
    case "vercel":
      glyph = <SiVercel />;
      break;
    case "procreate":
      glyph = <TbBrush />;
      break;
    case "appstore":
      glyph = <SiAppstore />;
      break;
  }
  return (
    <span className={`${os.appIcon} ${className}`} data-app={app} aria-hidden>
      {glyph}
    </span>
  );
}

/* ───────────────────────── Dock ───────────────────────── */

export type DockItem = {
  id: AppKey;
  label: string;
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
  { id: "jo", label: "Desktop", space: 0, compact: true },
  { id: "ps", label: "Photoshop", space: 1, compact: true, divider: true },
  { id: "ai", label: "Illustrator", space: 1 },
  { id: "figma", label: "Figma", space: 1 },
  { id: "xcode", label: "Xcode", space: 2, compact: true, divider: true },
  { id: "claude", label: "Claude", space: 3, compact: true },
  { id: "grokbot", label: "Grok Bot", space: 4, compact: true },
  { id: "grokbuild", label: "Grok Build", space: 5, compact: true },
  { id: "chrome", label: "Google Chrome", space: 3 },
  { id: "ae", label: "After Effects", space: 6, compact: true, divider: true },
  { id: "pr", label: "Premiere Pro", space: 6 },
  { id: "acrobat", label: "Resume", space: 7, compact: true, divider: true },
  { id: "mail", label: "Email Jake", href: CONTACT.mailto },
];

/* ───────────────────────── Notifications ─────────────────────────
   Apps and agents finishing work on other desktops while you watch one. */

export type Note = { id: string; app: AppKey; appName: string; title: string; body: string; space: number };

export const NOTES: Note[] = [
  { id: "figma", app: "figma", appName: "Figma", title: "Wingman 2.5", body: "New comments on the EQ profile screens.", space: 1 },
  { id: "xcode", app: "xcode", appName: "Xcode", title: "Build Succeeded", body: "Wingman 2.5 on iPhone 17 Pro", space: 2 },
  { id: "claude", app: "claude", appName: "Claude", title: "Claude Code", body: "Four site previews are live on Vercel.", space: 3 },
  { id: "opbot", app: "grokbot", appName: "Grok Bot", title: "OPBOT", body: "The Operator Labs launch film is ready to post.", space: 4 },
  { id: "vercel", app: "vercel", appName: "Vercel", title: "Deployment ready", body: "birolabels.com is live.", space: 5 },
  { id: "ae", app: "ae", appName: "After Effects", title: "Render complete", body: "STARGIRL_final.mp4", space: 6 },
  { id: "grokbuild", app: "grokbuild", appName: "Grok Build", title: "Grok Build", body: "The Stripe webhook change is ready to review.", space: 5 },
  { id: "acrobat", app: "acrobat", appName: "Acrobat", title: "Resume.pdf", body: "Jake Owens, Product Designer. 1 page.", space: 7 },
];

export const noteById = (id: string) => NOTES.find((n) => n.id === id)!;
