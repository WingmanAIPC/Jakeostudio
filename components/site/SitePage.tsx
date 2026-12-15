import React from "react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Header, one `<main id="main-content">`, and the contact footer. */
export default function SitePage({
  children,
  theme,
  header,
}: {
  children: React.ReactNode;
  /** Pin this page to a theme regardless of the site default */
  theme?: "light" | "dark";
  /** Replaces the standard header (the home page uses the JakeOS menu bar) */
  header?: React.ReactNode;
}) {
  return (
    <div className="site min-h-screen bg-canvas text-ink" data-theme={theme}>
      {header ?? <SiteHeader />}
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
