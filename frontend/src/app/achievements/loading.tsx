import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import GridSpotlight from "@/components/effects/GridSpotlight";
import {
  AchievementsLogSkeleton,
  PatentsLedgerSkeleton,
} from "@/components/achievements/AchievementsSkeletons";
import { ACHIEVEMENTS_CONTENT } from "@/content/achievements";

/**
 * Route loading skeleton displaying placeholders for both Achievements and OUR PATENTS.
 */
export default function AchievementsLoading() {
  return (
    <div className="pt-28 md:pt-36">
      <section className="pb-20 md:pb-28">
        <Container className="space-y-12 md:space-y-16">
          <header className="max-w-2xl">
            <SectionHeading
              as="h1"
              monoLabel={ACHIEVEMENTS_CONTENT.achievements.monoLabel}
              title={ACHIEVEMENTS_CONTENT.achievements.heading}
              subtitle={ACHIEVEMENTS_CONTENT.achievements.intro}
            />
          </header>

          <AchievementsLogSkeleton />
        </Container>
      </section>

      <GridSpotlight as="section" className="border-t border-line py-20 md:py-28">
        <Container className="space-y-12 md:space-y-14">
          <header className="inline-block bg-background pr-4">
            <SectionHeading
              as="h2"
              monoLabel={ACHIEVEMENTS_CONTENT.patents.monoLabel}
              title={ACHIEVEMENTS_CONTENT.patents.heading}
            />
          </header>

          <PatentsLedgerSkeleton />
        </Container>
      </GridSpotlight>
    </div>
  );
}
