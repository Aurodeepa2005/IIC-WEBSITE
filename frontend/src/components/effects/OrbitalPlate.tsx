"use client";

import React, { useEffect, useRef } from "react";

// Deterministic cluster points arranged around focal centers A and B (no randomness)
const UPPER_CLUSTER_DOTS: Array<[number, number]> = [
  [582, 222],
  [638, 222],
  [652, 250],
  [638, 278],
  [582, 278],
  [568, 250],
  [610, 206],
  [610, 294],
  [592, 238],
  [628, 262],
];

const LOWER_CLUSTER_DOTS: Array<[number, number]> = [
  [185, 960],
  [225, 960],
  [234, 980],
  [225, 1000],
  [185, 1000],
  [176, 980],
  [205, 948],
  [205, 1012],
];

const DIAGRAM_POINTS: Array<{ label: string; x: number; y: number }> = [
  { label: "A", x: 626, y: 214 },
  { label: "B", x: 184, y: 984 },
  { label: "C", x: 316, y: 744 },
  { label: "D", x: 604, y: 1044 },
  { label: "F", x: 68, y: 254 },
  { label: "G", x: 494, y: 1062 },
  { label: "H", x: 454, y: 496 },
  { label: "K", x: 198, y: 1094 },
];

/**
 * Original fixed-position vector orbital-mechanics background plate inspired by
 * classic technical engravings. Anchored right, gently translates vertically at ~0.3x
 * scroll speed via CSS transform only, draws structural lines once on load (2.5s),
 * stays static under prefers-reduced-motion, simplifies on phones, and hides in forced-colors.
 */
export default function OrbitalPlate() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId: number | null = null;

    const applyParallax = () => {
      rafId = null;
      if (motionQuery.matches) {
        layer.style.transform = "translate3d(0, 0, 0)";
        return;
      }
      const offsetY = Math.round(window.scrollY * -0.3 * 10) / 10;
      layer.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    };

    const handleScroll = () => {
      if (motionQuery.matches || rafId !== null) return;
      rafId = requestAnimationFrame(applyParallax);
    };

    const handleMotionChange = () => {
      if (motionQuery.matches && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      applyParallax();
    };

    applyParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", handleScroll);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="orbital-plate-layer fixed top-[-4vh] right-[-14%] sm:right-[-6%] lg:right-[-2%] w-[115vw] sm:w-[78vw] lg:w-[58vw] max-w-[920px] h-[150vh] pointer-events-none select-none z-0 opacity-55 sm:opacity-100 will-change-transform"
    >
      <svg
        viewBox="0 0 900 1200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="xMaxYMin slice"
      >
        {/* Straight geometric secant, perpendicular axis, horizontal ray, and tangent lines */}
        <line
          x1="610"
          y1="250"
          x2="205"
          y2="980"
          pathLength={1}
          className="orbital-draw"
          stroke="rgba(242, 240, 235, 0.21)"
          strokeWidth="1"
        />
        <line
          x1="610"
          y1="250"
          x2="610"
          y2="1020"
          pathLength={1}
          className="orbital-draw"
          stroke="rgba(242, 240, 235, 0.2)"
          strokeWidth="1"
        />
        <line
          x1="45"
          y1="765"
          x2="835"
          y2="1115"
          pathLength={1}
          className="orbital-draw"
          stroke="rgba(242, 240, 235, 0.18)"
          strokeWidth="1"
        />
        <line
          x1="85"
          y1="250"
          x2="610"
          y2="250"
          pathLength={1}
          className="orbital-draw hidden sm:block"
          stroke="rgba(242, 240, 235, 0.16)"
          strokeWidth="1"
        />

        {/* Large curved orbit arc & secondary lower trajectory arc */}
        <path
          d="M 60 735 Q 420 970 910 815"
          pathLength={1}
          className="orbital-draw"
          stroke="rgba(242, 240, 235, 0.23)"
          strokeWidth="1"
        />
        <path
          d="M 190 980 Q 350 1045 480 1055"
          pathLength={1}
          className="orbital-draw hidden sm:block"
          stroke="rgba(242, 240, 235, 0.16)"
          strokeWidth="1"
        />

        {/* Two dotted circles of different sizes fading in slightly after lines draw */}
        <circle
          cx="610"
          cy="250"
          r="215"
          className="orbital-fade"
          stroke="rgba(242, 240, 235, 0.22)"
          strokeWidth="1"
          strokeDasharray="2 5"
        />
        <circle
          cx="610"
          cy="250"
          r="74"
          className="orbital-fade hidden sm:block"
          stroke="rgba(242, 240, 235, 0.17)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="610"
          cy="250"
          r="11"
          className="orbital-fade"
          stroke="rgba(242, 240, 235, 0.24)"
          strokeWidth="1"
        />

        <circle
          cx="205"
          cy="980"
          r="142"
          className="orbital-fade"
          stroke="rgba(242, 240, 235, 0.21)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="205"
          cy="980"
          r="46"
          className="orbital-fade hidden sm:block"
          stroke="rgba(242, 240, 235, 0.16)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="205"
          cy="980"
          r="6"
          className="orbital-fade"
          stroke="rgba(242, 240, 235, 0.24)"
          strokeWidth="1"
        />

        {/* Dotted clusters at centers A and B (desktop/tablet detail) */}
        <g className="orbital-fade hidden sm:block">
          {UPPER_CLUSTER_DOTS.map(([cx, cy], idx) => (
            <circle
              key={`upper-dot-${idx}`}
              cx={cx}
              cy={cy}
              r="1.2"
              fill="rgba(242, 240, 235, 0.22)"
            />
          ))}
          {LOWER_CLUSTER_DOTS.map(([cx, cy], idx) => (
            <circle
              key={`lower-dot-${idx}`}
              cx={cx}
              cy={cy}
              r="1.2"
              fill="rgba(242, 240, 235, 0.2)"
            />
          ))}
        </g>

        {/* Lettered geometric anchor points in IBM Plex Mono */}
        <g className="orbital-fade hidden sm:block">
          {DIAGRAM_POINTS.map((point) => (
            <text
              key={point.label}
              x={point.x}
              y={point.y}
              fill="rgba(242, 240, 235, 0.24)"
              fontSize="12"
              style={{
                fontFamily: "var(--font-ibm-plex-mono), monospace",
                letterSpacing: "0.08em",
              }}
            >
              {point.label}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}
