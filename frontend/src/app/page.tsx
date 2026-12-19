import type { Metadata } from "next";
import HomeHero from "@/components/home/HomeHero";
import HomeFlagship from "@/components/home/HomeFlagship";
import HomeWhatWeBuild from "@/components/home/HomeWhatWeBuild";
import HomeClosing from "@/components/home/HomeClosing";

export const metadata: Metadata = {
  title: {
    absolute: "Idea Innovation Cell | VSSUT Burla",
  },
  description:
    "MAKE. BREAK. CREATE. — Idea Innovation Cell, VSSUT Burla.",
};

/**
 * Home page (/) — fully static with zero API calls.
 * Stages 1-4: Hero, Flagship (VSLV), What We Build, and Closing CTA.
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeFlagship />
      <HomeWhatWeBuild />
      <HomeClosing />
    </>
  );
}
