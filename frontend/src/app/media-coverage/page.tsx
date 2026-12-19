import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import MediaArchive from "@/components/media/MediaArchive";
import { MEDIA_CONTENT } from "@/content/media";
import { ApiError, getMediaCoverage, MediaCoverage } from "@/lib/api";

export const metadata: Metadata = {
  title: "Media Coverage",
  description: "Media Coverage — Idea Innovation Cell, VSSUT Burla.",
};

export const dynamic = "force-dynamic";

/**
 * Media Coverage page (/media-coverage).
 * Fetches ordered press clippings from GET /api/media-coverage via src/lib/api.ts
 * and renders the masonry archive wall with interactive lightbox viewer.
 */
export default async function MediaCoveragePage() {
  let items: MediaCoverage[] = [];
  let errorMessage: string | null = null;

  try {
    items = await getMediaCoverage();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load media coverage from the server. Please try again shortly.";
    }
  }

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

        {errorMessage ? (
          <ErrorState
            monoLabel="// connection error"
            title="UNABLE TO LOAD MEDIA COVERAGE"
            message={errorMessage}
            retryHref="/media-coverage"
            retryLabel="Try again"
          />
        ) : items.length === 0 ? (
          <EmptyState
            monoLabel="// media coverage"
            title="NO MEDIA COVERAGE YET"
            description="No media coverage yet."
          />
        ) : (
          <MediaArchive items={items} />
        )}
      </Container>
    </div>
  );
}
