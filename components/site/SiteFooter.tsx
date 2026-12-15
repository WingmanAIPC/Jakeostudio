import React from "react";
import Link from "next/link";
import { CONTACT } from "../../lib/siteConfig";
import { WORDMARK_SRC } from "./SiteHeader";
import { ArrowUpRight, ExternalLink, ui } from "./ui";

/** Contact panel + quiet footer. `id="contact"` is the target of the nav's Contact link. */
export default function SiteFooter() {
  return (
    <footer id="contact" className="site scroll-mt-24">
      <div className={`${ui.page} pb-10 pt-6 md:pb-12 md:pt-10`}>
        <div className="contact-panel">
          <p className={ui.label}>Contact</p>
          <h2 className="mt-4 max-w-[16ch] text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[60px]">
            Hiring or want to work together? Email me.
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={CONTACT.mailto} className={ui.btnPrimary}>
              Email {CONTACT.email}
            </a>
            <ExternalLink href={CONTACT.linkedin} className={ui.btnSecondary}>
              LinkedIn <ArrowUpRight />
            </ExternalLink>
            <ExternalLink href={CONTACT.github} className={ui.btnSecondary}>
              GitHub <ArrowUpRight />
            </ExternalLink>
            <ExternalLink href={CONTACT.resume} className={ui.btnSecondary} note="PDF, opens in a new tab">
              Resume (PDF) <ArrowUpRight />
            </ExternalLink>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-line pt-8 text-[15px] md:flex-row md:items-center md:justify-between">
          <Link href="/" className="w-fit rounded-md" aria-label="Jake Owens, home">
            <img src={WORDMARK_SRC} alt="" width={300} height={76} className="wordmark-img h-5 w-auto" loading="lazy" />
          </Link>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted">
              <li><Link href="/work" className="hover:text-ink">Work</Link></li>
              <li><Link href="/about" className="hover:text-ink">About</Link></li>
              <li><Link href="/archive" className="hover:text-ink">Archive</Link></li>
              <li><ExternalLink href={CONTACT.instagram} className="hover:text-ink">Instagram</ExternalLink></li>
              <li><ExternalLink href={CONTACT.linktree} className="hover:text-ink">Linktree</ExternalLink></li>
            </ul>
          </nav>
          <p className="text-muted">&copy; {new Date().getFullYear()} Jake Owens · jakeostudio</p>
        </div>
      </div>
    </footer>
  );
}
