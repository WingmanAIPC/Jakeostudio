import React from "react";
import type { GetStaticProps } from "next";
import AboutHero from "../components/about/AboutHero";
import Statement from "../components/about/Statement";
import Story from "../components/about/Story";
import Toolkit from "../components/about/Toolkit";
import about from "../components/about/about.module.css";
import Seo from "../components/site/Seo";
import SitePage from "../components/site/SitePage";
import studio from "../components/studio/studio.module.css";
import { PORTRAIT } from "../lib/siteConfig";
import { publicFileExists } from "../lib/server/publicFile";

type Props = { portrait: string | null };

export const getStaticProps: GetStaticProps<Props> = async () => {
  const portrait = publicFileExists(PORTRAIT.about)
    ? PORTRAIT.about
    : publicFileExists(PORTRAIT.home)
      ? PORTRAIT.home
      : null;
  return { props: { portrait } };
};

export default function AboutPage({ portrait }: Props) {
  return (
    <>
      <Seo
        title="About Jake Owens: Product Designer in Cincinnati"
        description="Jake Owens is a product designer in Cincinnati who designs and builds apps and web products. Adobe US National Champion, BFA in Graphic Design."
        path="/about"
      />
      <SitePage>
        <div className={`${studio.page} ${about.page}`}>
          <AboutHero portrait={portrait} />
          <div className={studio.wrap}>
            <Story />
            <Statement />
            <Toolkit />
          </div>
        </div>
      </SitePage>
    </>
  );
}
