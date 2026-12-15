/**
 * Site-wide settings for the portfolio refresh.
 *
 * THEME — swap the whole site between the ink-blue glass theme and the calm
 * light canvas by changing this one line. Every token lives in styles/globals.css.
 * (Preview builds also accept `?theme=dark` / `?theme=light` in the URL.)
 */
export const SITE_THEME: "light" | "dark" = "dark";

export const SITE_URL = "https://jakeo.studio";
export const SITE_NAME = "Jake Owens";

/** Build-time environment, from Vercel's VERCEL_ENV (see next.config.js). */
export const SITE_ENV = process.env.SITE_ENV ?? "development";
export const IS_PRODUCTION = SITE_ENV === "production";

/**
 * Copy and sections that need Jacob's sign-off before they go public.
 * `false` = shown only in preview builds, wrapped in a TODO outline.
 * Flip to `true` once confirmed and the content ships to production as-is.
 */
export const CONFIRMED = {
  /** Home hero: "Open to remote or hybrid product design roles." (approved by Jake, Dec 2026) */
  openToWork: true,
  /** Home: "How I work", written from Jake's own description of his process (Dec 2026) */
  howIWork: true,
  /** Wingman outcome: suggested replacement sentence for the "best mental health tool" line */
  wingmanOutcomeLine: false,
  /** Wingman problem: the "68% of ChatGPT usage" research line + chart (needs a citation) */
  wingmanResearchStat: false,
} as const;

export type ConfirmKey = keyof typeof CONFIRMED;

export const CONTACT = {
  email: "jake@operatorlabs.dev",
  mailto: "mailto:jake@operatorlabs.dev?subject=Opportunity&body=Hi%20Jake%2C%20I%27d%20like%20to%20talk%20about%20a%20role%20or%20project.",
  linkedin: "https://www.linkedin.com/in/jakehowens/",
  github: "https://github.com/WingmanAIPC",
  instagram: "https://www.instagram.com/jakeostudio/",
  linktree: "https://linktr.ee/JAKEOStudio",
  /** Stable path; next.config.js redirects it to the current PDF in public/. */
  resume: "/resume",
} as const;

export const NAV = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Resume", href: CONTACT.resume, external: true },
  { label: "Contact", href: "#contact" },
] as const;

/** Portrait files Jacob drops into public/. Pages check they exist at build time. */
export const PORTRAIT = {
  home: "/jake-portrait.webp",
  about: "/jake-portrait-about.webp",
} as const;

export const APP_STORE_URL = "https://apps.apple.com/us/app/wingman-eq-life-coach/id6747995730";
