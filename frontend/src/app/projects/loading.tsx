import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import SkeletonCard from "@/components/common/SkeletonCard";
import OrbitalPlate from "@/components/effects/OrbitalPlate";
import { PROJECTS_CONTENT } from "@/content/projects";

/**
 * Loading UI shown automatically while /projects resolves server data.
 */
export default function ProjectsLoading() {
  return (
    <div className="relative min-h-screen">
      <OrbitalPlate />

      <div className="relative z-10 pt-28 md:pt-36 pb-24 lg:pb-32">
        <Container className="space-y-14 md:space-y-20">
          <header>
            <SectionHeading
              as="h1"
              monoLabel={PROJECTS_CONTENT.monoLabel}
              title={PROJECTS_CONTENT.heading}
              subtitle={PROJECTS_CONTENT.intro}
            />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 lg:pb-12">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className={index % 3 === 1 ? "lg:translate-y-12" : undefined}
              >
                <SkeletonCard variant="media" aspectClass="aspect-[4/3]" />
              </div>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
