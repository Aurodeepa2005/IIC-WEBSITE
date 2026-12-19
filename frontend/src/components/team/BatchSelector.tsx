"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";

export interface BatchTabItem {
  slug: string;
  tabLabel: string;
}

interface BatchSelectorProps {
  batches: BatchTabItem[];
  activeSlug: string;
}

/**
 * Horizontal batch navigation landmark allowing visitors to view one cohort at a
 * time without resetting page scroll (scroll={false}). Scrolls horizontally with
 * snap and soft edge fade on phones, centering the active batch link on load.
 */
export default function BatchSelector({
  batches,
  activeSlug,
}: BatchSelectorProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeLink = activeLinkRef.current;
    if (!container || !activeLink) return;

    // Scroll active tab into view when row overflows horizontally (phones/small tablets)
    if (container.scrollWidth > container.clientWidth) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      activeLink.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeSlug]);

  return (
    <nav
      aria-label="Team batches"
      className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 border-b border-line pb-2 bg-background"
    >
      <span className="font-mono text-xs text-muted lowercase tracking-wider shrink-0">
        {"// batch"}
      </span>

      <div
        ref={scrollContainerRef}
        className="team-batch-scroll flex items-center gap-5 sm:gap-7 overflow-x-auto snap-x snap-mandatory py-2.5 px-3 sm:px-0 min-w-0"
      >
        {batches.map((batch) => {
          const isActive = batch.slug === activeSlug;
          return (
            <Link
              key={batch.slug}
              ref={isActive ? activeLinkRef : undefined}
              href={`/team/${encodeURIComponent(batch.slug)}`}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className={`relative snap-center shrink-0 font-mono text-xs md:text-sm lowercase tracking-wider py-1 transition-colors ${
                isActive ? "text-text" : "text-muted hover:text-text"
              }`}
            >
              <span>{batch.tabLabel}</span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-text"
                />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
