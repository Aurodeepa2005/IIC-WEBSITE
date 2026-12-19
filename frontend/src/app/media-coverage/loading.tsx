import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import SkeletonCard from "@/components/common/SkeletonCard";
import { MEDIA_CONTENT } from "@/content/media";

const SKELETON_ASPECTS = [
  "aspect-[16/7]",
  "aspect-[4/3]",
  "aspect-[16/7]",
  "aspect-[16/7]",
  "aspect-[4/3]",
  "aspect-[16/7]",
];

/**
 * Loading masonry skeleton grid shown while /media-coverage fetches server data.
 */
export default function MediaCoverageLoading() {
  return (
    <div className="pt-28 md:pt-36 pb-24">
      <Container className="space-y-14 md:space-y-20">
        <header className="max-w-2xl">
          <SectionHeading
            as="h1"
            monoLabel={MEDIA_CONTENT.monoLabel}
            title={MEDIA_CONTENT.heading}
            subtitle={MEDIA_CONTENT.intro}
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
