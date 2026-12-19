import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import SkeletonCard from "@/components/common/SkeletonCard";
import { EVENTS_CONTENT } from "@/content/events";

const SKELETON_ASPECTS = [
  "aspect-[2/3]",
  "aspect-[2/3]",
  "aspect-video",
  "aspect-[2/3]",
  "aspect-[2/3]",
  "aspect-[4/3]",
];

/**
 * Loading skeleton masonry grid shown while /events fetches server data.
 */
export default function EventsLoading() {
  return (
    <div className="pt-28 md:pt-36 pb-24">
      <Container className="space-y-14 md:space-y-20">
        <header className="max-w-2xl">
          <SectionHeading
            as="h1"
            monoLabel={EVENTS_CONTENT.monoLabel}
            title={EVENTS_CONTENT.heading}
            subtitle={EVENTS_CONTENT.intro}
          />
        </header>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-8">
          {SKELETON_ASPECTS.map((aspectClass, index) => (
            <div key={index} className="break-inside-avoid mb-8">
              <SkeletonCard variant="media" aspectClass={aspectClass} />
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
