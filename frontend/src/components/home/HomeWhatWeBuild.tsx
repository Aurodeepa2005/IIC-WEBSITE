import React from "react";
import Link from "next/link";
import Container from "@/components/common/Container";
import Reveal from "@/components/common/Reveal";
import ArrowIcon from "@/components/common/ArrowIcon";
import { WHAT_WE_BUILD_CONTENT } from "@/content/home";

/**
 * Home Page Stage 3: What We Build.
 * Renders a single quiet horizontal row of lowercase monospace focus areas
 * fading in sequentially on scroll, paired with a link to /projects.
 */
export default function HomeWhatWeBuild() {
  const { monoLabel, areas, action } = WHAT_WE_BUILD_CONTENT;

  return (
    <section
      aria-labelledby="what-we-build-label"
      className="border-t border-line bg-background py-20 md:py-28"
    >
      <Container className="space-y-8">
        <Reveal>
          <p
            id="what-we-build-label"
            className="font-mono text-xs text-muted lowercase tracking-wider"
          >
            {monoLabel}
          </p>
        </Reveal>

        <ul className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-5 md:gap-x-7">
          {areas.map((area, index) => (
            <li key={area} className="inline-flex items-center gap-4 sm:gap-5 md:gap-7">
              <Reveal delay={index * 90}>
                <span className="font-mono text-base sm:text-lg md:text-xl lowercase tracking-wider text-text">
                  {area}
                </span>
              </Reveal>

              {index < areas.length - 1 ? (
                <span aria-hidden="true" className="font-mono text-sm text-muted">
                  /
                </span>
              ) : null}
            </li>
          ))}
        </ul>

        <Reveal delay={areas.length * 90}>
          <div className="pt-2">
            <Link
              href={action.href}
              className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors py-1"
            >
              <span>{action.label}</span>
              <ArrowIcon
                direction="right"
                className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
