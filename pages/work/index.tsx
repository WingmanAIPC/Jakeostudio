import React from "react";
import Link from "next/link";
import Seo from "../../components/site/Seo";
import SitePage from "../../components/site/SitePage";
import Sparkle from "../../components/studio/Sparkle";
import studio from "../../components/studio/studio.module.css";
import Capabilities from "../../components/work/Capabilities";
import ProjectRail from "../../components/work/ProjectRail";
import ProjectSection from "../../components/work/ProjectSection";
import { ReelSoundProvider } from "../../components/work/ReelViewport";
import WorkHero from "../../components/work/WorkHero";
import work from "../../components/work/work.module.css";
import { WORK_ENTRIES } from "../../lib/workIndex";

const DESCRIPTION =
  "Selected work by Jake Owens: apps, websites, dashboards, brand identities, and film, designed and built end to end.";

/**
 * Project index. Pinned to the dark theme: every project here is a full-bleed
 * reel of screen recordings and footage that was art-directed on black.
 */
export default function WorkIndex() {
  return (
    <>
      <Seo title="Work: selected projects | Jake Owens" description={DESCRIPTION} path="/work" />
      <SitePage theme="dark">
        <div className={`${studio.page} ${work.page}`}>
          <WorkHero entries={WORK_ENTRIES} />

          <ReelSoundProvider>
            <div className={`${studio.wrap} ${work.projects}`}>
              {WORK_ENTRIES.map((entry, n) => (
                <ProjectSection
                  key={entry.id}
                  entry={entry}
                  index={n}
                  total={WORK_ENTRIES.length}
                />
              ))}
            </div>
          </ReelSoundProvider>
          <ProjectRail entries={WORK_ENTRIES} />

          <Capabilities />

          <section className={work.section} aria-labelledby="archive-title">
            <div className={`${studio.wrap} ${work.archiveLink}`}>
              <div>
                <p className={`${studio.label} ${studio.labelRow}`}>
                  <Sparkle />
                  <span>Archive</span>
                </p>
                <h2 id="archive-title" className={work.capLine}>
                  Posters, motion design, and film.
                </h2>
              </div>
              <Link href="/archive" className={studio.btnGhost}>
                Open the archive
              </Link>
            </div>
          </section>
        </div>
      </SitePage>
    </>
  );
}
