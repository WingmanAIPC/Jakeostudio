import React from "react";
import { CONFIRMED, IS_PRODUCTION, type ConfirmKey } from "../../lib/siteConfig";

/**
 * Visible "[TODO Jacob: …]" placeholder. Renders only in preview/dev builds:
 * production builds drop it entirely (and the production domain hides it via CSS
 * as a second guard). Every TODO is also listed in the PR description.
 */
export function Todo({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "span" | "p" | "li";
}) {
  if (IS_PRODUCTION) return null;
  return (
    <Tag className={`todo ${className}`} role="note">
      <strong>[TODO Jacob:</strong> {children}
      <strong>]</strong>
    </Tag>
  );
}

/**
 * Copy that needs sign-off. Until `CONFIRMED[flag]` is true it shows only in
 * preview builds, outlined and followed by a TODO note; production hides it.
 */
export function Unconfirmed({
  flag,
  note,
  children,
  className = "",
}: {
  flag: ConfirmKey;
  note: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  if (CONFIRMED[flag]) return <>{children}</>;
  if (IS_PRODUCTION) return null;
  return (
    <div data-unconfirmed className={className}>
      <div className="unconfirmed">{children}</div>
      <Todo className="mt-3">{note}</Todo>
    </div>
  );
}

/** True when unconfirmed content for `flag` will render in this build. */
export function willShow(flag: ConfirmKey) {
  return CONFIRMED[flag] || !IS_PRODUCTION;
}
