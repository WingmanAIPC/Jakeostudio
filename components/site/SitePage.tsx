import React from "react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Header, one `<main id="main-content">`, and the contact footer. */
export default function SitePage({
  children,
  theme,
}: {
  children: React.ReactNode;
  /** Pin this page to a theme regardless of the site default */
  theme?: "light" | "dark";
}) {
  return (
    <div className="site min-h-screen bg-canvas text-ink" data-theme={theme}>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
