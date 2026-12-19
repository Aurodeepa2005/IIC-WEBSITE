import React, { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import GridSpotlight from "@/components/effects/GridSpotlight";
import AchievementsSection from "@/components/achievements/AchievementsSection";
import PatentsSection from "@/components/achievements/PatentsSection";
import {
  AchievementsLogSkeleton,
  PatentsLedgerSkeleton,
} from "@/components/achievements/AchievementsSkeletons";
import { ACHIEVEMENTS_CONTENT } from "@/content/achievements";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Achievements and patents — Idea Innovation Cell, VSSUT Burla.",
};

export const dynamic = "force-dynamic";

/**
 * Achievements & Patents page (/achievements).
 * Section 1 renders the numbered Achievements log; Section 2 renders OUR PATENTS
 * ledger cards over the GridSpotlight wireframe. Each section loads via its
 * own Suspense boundary and error handler so one failure never hides the other.
 */
export default function AchievementsPage() {
  return (
    <div className="pt-28 md:pt-36">
      {/* SECTION 1: ACHIEVEMENTS */}
      <section aria-labelledby="achievements-heading" className="pb-20 md:pb-28">
        <Container className="space-y-12 md:space-y-16">
          <header className="max-w-2xl">
            <SectionHeading
              as="h1"
              monoLabel={ACHIEVEMENTS_CONTENT.achievements.monoLabel}
              title={ACHIEVEMENTS_CONTENT.achievements.heading}
              subtitle={ACHIEVEMENTS_CONTENT.achievements.intro}
            />
          </header>

          <Suspense fallback={<AchievementsLogSkeleton />}>
            <AchievementsSection />
          </Suspense>
        </Container>
      </section>

      {/* SECTION 2: OUR PATENTS (wrapped in existing GridSpotlight) */}
      <GridSpotlight as="section" className="border-t border-line py-20 md:py-28">
        <Container className="space-y-12 md:space-y-14">
          <header className="inline-block bg-background pr-4">
            <SectionHeading
              as="h2"
              monoLabel={ACHIEVEMENTS_CONTENT.patents.monoLabel}
              title={ACHIEVEMENTS_CONTENT.patents.heading}
            />
          </header>

          <Suspense fallback={<PatentsLedgerSkeleton />}>
            <PatentsSection />
          </Suspense>
        </Container>
      </GridSpotlight>
    </div>
  );
}
