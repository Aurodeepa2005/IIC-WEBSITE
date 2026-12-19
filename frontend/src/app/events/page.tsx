import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Reveal from "@/components/common/Reveal";
import EventCard from "@/components/events/EventCard";
import { EVENTS_CONTENT } from "@/content/events";
import { ApiError, Event, getEvents } from "@/lib/api";

export const metadata: Metadata = {
  title: "Events",
  description: "Events — Idea Innovation Cell, VSSUT Burla.",
};

export const dynamic = "force-dynamic";

/**
 * Events page (/events).
 * Fetches ordered events from GET /api/events via src/lib/api.ts and renders
 * uncropped posters inside a CSS columns masonry layout.
 */
export default async function EventsPage() {
  let events: Event[] = [];
  let errorMessage: string | null = null;

  try {
    events = await getEvents();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load events from the server. Please try again shortly.";
    }
  }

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

        {errorMessage ? (
          <ErrorState
            monoLabel="// connection error"
            title="UNABLE TO LOAD EVENTS"
            message={errorMessage}
            retryHref="/events"
            retryLabel="Try again"
          />
        ) : events.length === 0 ? (
          <EmptyState
            monoLabel="// events"
            title="NO EVENTS YET"
            description="No events yet."
          />
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-8">
            {events.map((event, index) => (
              <div key={event.id} className="break-inside-avoid mb-8">
                <Reveal delay={(index % 3) * 80}>
                  <EventCard event={event} index={index} />
                </Reveal>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
