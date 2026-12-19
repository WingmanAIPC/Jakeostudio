import React from "react";
import type { GetStaticProps } from "next";
import CaseStudies from "../components/home/CaseStudies";
import HowIWork from "../components/home/HowIWork";
import JakeOS from "../components/home/jakeos/JakeOS";
import MenuBar from "../components/home/jakeos/MenuBar";
import PosterRail from "../components/home/PosterRail";
import ProjectWall from "../components/home/ProjectWall";
import Ribbon from "../components/home/Ribbon";
import Seo from "../components/site/Seo";
import SitePage from "../components/site/SitePage";
import { SLOT_IDS, slotFiles, type Slots } from "../lib/jakeosSlots";
import { REEL_SLOTS, reelFiles, type ReelSlot } from "../lib/media";
import { publicFileExists } from "../lib/server/publicFile";
import { mp4Size } from "../lib/server/videoSize";
import { PORTRAIT } from "../lib/siteConfig";

/* ───────────────────────── Page ───────────────────────── */

type Props = { portrait: string | null; reels: Partial<Record<ReelSlot, boolean>>; slots: Slots };

export const getStaticProps: GetStaticProps<Props> = async () => {
  const reels: Partial<Record<ReelSlot, boolean>> = {};
  for (const id of REEL_SLOTS) {
    const f = reelFiles(id);
    if (publicFileExists(f.src) && publicFileExists(f.poster)) reels[id] = true;
  }
  // JakeOS drop-in recordings (lib/jakeosSlots.ts): shown once both files exist.
  const slots: Slots = {};
  for (const id of SLOT_IDS) {
    const f = slotFiles(id);
    const size = publicFileExists(f.poster) ? mp4Size(f.src) : null;
    if (size) slots[id] = size;
  }
  return { props: { portrait: publicFileExists(PORTRAIT.home) ? PORTRAIT.home : null, reels, slots } };
};

export default function Home({ portrait, reels, slots }: Props) {
  return (
    <>
      <Seo
        title="Jake Owens: Product Designer who builds"
        description="Product designer in Cincinnati. I design and build apps and web products, from first sketch to live."
        path="/"
      />
      <SitePage header={<MenuBar />}>
        <JakeOS reels={reels} slots={slots} portrait={portrait} />
        <Ribbon />
        <CaseStudies reels={reels} />
        <ProjectWall />
        <PosterRail />
        <HowIWork />
      </SitePage>
    </>
  );
}
