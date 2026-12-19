"use client";

import React, { useEffect, useRef, useState } from "react";

interface BatchHeadingProps {
  headingId: string;
  label: string;
  countText: string;
}

/**
 * Batch view heading rendering a large Urbanist Light h2 ('Batch 2022'),
 * derived coordinator/member counts in lowercase IBM Plex Mono, and a thin 1px
 * horizontal rule below that draws from left to right via transform scaleX.
 */
export default function BatchHeading({
  headingId,
  label,
  countText,
}: BatchHeadingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setDrawn(true);
      return;
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setDrawn(true);
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const el = containerRef.current;
    if (!el) {
      return () => {
        motionQuery.removeEventListener("change", handleMotionChange);
      };
    }

    let rafId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Delay one frame on initial mount so CSS scale-x-0 -> scale-x-100 animates cleanly
            rafId = requestAnimationFrame(() => {
              setDrawn(true);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      motionQuery.removeEventListener("change", handleMotionChange);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="inline-block bg-background pr-4 space-y-2">
        <h2
          id={headingId}
          className="font-sans font-light text-2xl md:text-4xl tracking-wider text-text leading-tight"
        >
          {label}
        </h2>

        {countText ? (
          <p className="font-mono text-xs text-muted lowercase tracking-wider">
            {countText}
          </p>
        ) : null}
      </div>

      {/* Thin 1px rule below heading drawing left to right via CSS transform */}
      <div className="w-full h-px overflow-hidden" aria-hidden="true">
        <div
          className={`h-full w-full bg-line origin-left transition-transform duration-700 ease-out motion-reduce:transition-none ${
            drawn ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </div>
    </div>
  );
}
