"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ArrowIcon from "@/components/common/ArrowIcon";
import GridSpotlight from "@/components/effects/GridSpotlight";
import { HERO_CONTENT } from "@/content/home";

interface TrajectoryLine {
  id: string;
  d: string;
  strokeOpacity: number;
  drawDelay: string;
  dotDuration: string;
  dotBegin: string;
}

// Three parallel curved SVG trajectories sweeping through open bottom-left -> upper-right void
const HERO_TRAJECTORIES: TrajectoryLine[] = [
  {
    id: "traj-outer",
    d: "M -40 660 Q 700 760 1480 175",
    strokeOpacity: 0.16,
    drawDelay: "0ms",
    dotDuration: "16s",
    dotBegin: "1.8s",
  },
  {
    id: "traj-mid",
    d: "M -40 682 Q 708 782 1480 197",
    strokeOpacity: 0.12,
    drawDelay: "220ms",
    dotDuration: "20s",
    dotBegin: "2.4s",
  },
  {
    id: "traj-inner",
    d: "M -40 704 Q 716 804 1480 219",
    strokeOpacity: 0.09,
    drawDelay: "440ms",
    dotDuration: "24s",
    dotBegin: "3.1s",
  },
];

// Twelve deterministic static tiny stars spread gently across empty sky quadrants
const STATIC_STARS: Array<{ x: number; y: number; r: number; opacity: number }> = [
  { x: 118, y: 128, r: 1.2, opacity: 0.36 },
  { x: 264, y: 214, r: 1.0, opacity: 0.28 },
  { x: 432, y: 108, r: 1.4, opacity: 0.42 },
  { x: 612, y: 178, r: 1.0, opacity: 0.25 },
  { x: 842, y: 114, r: 1.3, opacity: 0.34 },
  { x: 1046, y: 162, r: 1.5, opacity: 0.44 },
  { x: 1268, y: 126, r: 1.1, opacity: 0.30 },
  { x: 1344, y: 298, r: 1.2, opacity: 0.35 },
  { x: 146, y: 472, r: 1.1, opacity: 0.30 },
  { x: 248, y: 786, r: 1.4, opacity: 0.38 },
  { x: 548, y: 814, r: 1.0, opacity: 0.26 },
  { x: 962, y: 794, r: 1.3, opacity: 0.34 },
];

/**
 * Home Page Stage 1: Minimal deep-space hero.
 * Layers strictly capped at three:
 *   1. Low-intensity GridSpotlight (barely visible dim grid, softly lit near pointer)
 *   2. Pure CSS white-grey radial glow low on the right (breathing slowly)
 *   3. Inline SVG with 3 thin curved trajectory arcs (one-shot draw + slow spark dots)
 *      and 12 static tiny stars
 */
export default function HomeHero() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <GridSpotlight
      as="section"
      gridSize={48}
      radius={220}
      intensity={0.4}
      dimOpacity={0.28}
      className="min-h-[100svh] flex flex-col"
      contentClassName="flex-1 flex flex-col justify-center pt-16 md:pt-20 relative"
    >
      {/* Layer 2: Soft white-grey CSS radial glow low on the right (no colour tint) */}
      <div
        aria-hidden="true"
        className="home-hero-glow-breathe pointer-events-none select-none absolute -right-28 -bottom-28 sm:-right-20 sm:-bottom-20 w-[440px] h-[440px] sm:w-[640px] sm:h-[640px] lg:w-[780px] lg:h-[780px] rounded-full z-0 will-change-transform"
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 58% 60%, rgba(255, 255, 255, 0.24) 0%, rgba(242, 240, 235, 0.11) 36%, rgba(242, 240, 235, 0.03) 58%, rgba(5, 5, 6, 0) 76%)",
        }}
      />

      {/* Layer 3: Trajectory lines with travelling spark dots & 12 tiny static stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 opacity-60 sm:opacity-100"
      >
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* 12 static tiny stars */}
          {STATIC_STARS.map((star, idx) => (
            <circle
              key={`star-${idx}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={`rgba(242, 240, 235, ${star.opacity})`}
            />
          ))}

          {/* 3 thin curved parallel trajectory lines */}
          {HERO_TRAJECTORIES.map((traj) => (
            <path
              key={traj.id}
              d={traj.d}
              pathLength={1}
              stroke={`rgba(242, 240, 235, ${traj.strokeOpacity})`}
              strokeWidth="1"
              className="home-hero-draw"
              style={{ animationDelay: traj.drawDelay }}
            />
          ))}

          {/* Tiny spark-coloured dots travelling slowly along each line (disabled under reduced motion) */}
          {!reducedMotion
            ? HERO_TRAJECTORIES.map((traj) => (
                <circle
                  key={`${traj.id}-spark`}
                  r="2"
                  fill="#E6C36A"
                  opacity="0.9"
                >
                  <animateMotion
                    dur={traj.dotDuration}
                    begin={traj.dotBegin}
                    repeatCount="indefinite"
                    path={traj.d}
                  />
                </circle>
              ))
            : null}
        </svg>
      </div>

      {/* Centered hero editorial stack */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 py-12 text-center flex flex-col items-center">
        <h1 className="home-hero-rise font-sans font-semibold uppercase text-text leading-tight text-3xl sm:text-4xl md:text-5xl tracking-wider">
          {HERO_CONTENT.clubName}
        </h1>

        <p
          className="home-hero-rise font-sans font-light uppercase text-text leading-tight text-2xl sm:text-4xl md:text-[2.75rem] tracking-[0.1em] mt-3"
          style={{ animationDelay: "90ms" }}
        >
          {HERO_CONTENT.headline}
        </p>

        <p
          className="home-hero-rise font-sans font-normal text-lg md:text-xl text-muted mt-5 leading-relaxed"
          style={{ animationDelay: "160ms" }}
        >
          {HERO_CONTENT.subtitle}
        </p>

        <p
          className="home-hero-rise font-sans font-normal text-base text-muted mt-2 leading-relaxed max-w-md"
          style={{ animationDelay: "220ms" }}
        >
          {HERO_CONTENT.taglineLine}
        </p>

        <div
          className="home-hero-rise mt-9 flex flex-wrap items-center justify-center gap-6"
          style={{ animationDelay: "300ms" }}
        >
          <Link
            href={HERO_CONTENT.primaryAction.href}
            className="inline-block bg-text text-background font-sans font-medium text-sm px-6 py-2.5 rounded-full hover:bg-white transition-colors shadow-glow"
          >
            {HERO_CONTENT.primaryAction.label}
          </Link>

          <Link
            href={HERO_CONTENT.secondaryAction.href}
            className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors py-2"
          >
            <span>{HERO_CONTENT.secondaryAction.label}</span>
            <ArrowIcon
              direction="right"
              className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            />
          </Link>
        </div>
      </div>
    </GridSpotlight>
  );
}
