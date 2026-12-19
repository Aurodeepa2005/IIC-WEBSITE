import React from "react";
import { Event } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";

interface EventCardProps {
  event: Event;
  index: number;
}

/**
 * Non-interactive editorial card for an IIC event item inside the masonry grid.
 * Displays the poster at its natural uncropped aspect ratio inside a 1px line frame
 * with corner brackets, followed by '// event XX', title, and 4-line clamped description.
 */
export default function EventCard({ event, index }: EventCardProps) {
  const eventNumber = String(index + 1).padStart(2, "0");

  return (
    <article
      aria-label={event.title}
      className="border border-line bg-surface p-5 md:p-6 cursor-default flex flex-col"
    >
      {/* Natural-aspect uncropped poster inside 1px frame with corner brackets */}
      <SafeImage
        src={event.image_path}
        alt={`${event.title} event poster`}
        natural
        showCornerBrackets
        className="mb-5"
        imgClassName="block"
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />

      {/* Lowercase mono label */}
      <p className="font-mono text-xs text-muted lowercase tracking-wider mb-2.5">
        {`// event ${eventNumber}`}
      </p>

      {/* Event title in Urbanist Medium */}
      <h2 className="font-sans font-medium text-lg text-text leading-snug mb-3">
        {event.title}
      </h2>

      {/* Description clamped to at most 4 lines */}
      <p className="font-sans font-normal text-base text-muted leading-relaxed line-clamp-4">
        {event.description}
      </p>
    </article>
  );
}
