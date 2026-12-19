"use client";

import React, { useEffect, useRef } from "react";

interface StarNode {
  x: number;
  y: number;
  r: number;
  opacity: number;
  mobile: boolean;
  twinkleDuration?: string;
  twinkleDelay?: string;
}

interface ConstellationEdge {
  from: number;
  to: number;
  opacity: number;
  mobile: boolean;
  drawDelay: string;
}

/**
 * Fixed deterministic coordinates in a 1000x1000 viewBox (h-[120vh] slice):
 * - 20 outer-margin stars + 18 lines appear on sm+ desktop/tablet margins (x: 44..204 & 786..964).
 * - 20 gap/band stars + 17 lines stay visible across all screens including 360px phones (x: 330..675).
 * - Total: 40 circles (1-2px) + 35 1px lines = 75 SVG elements (< 100), keeping central content calmer.
 */
const STAR_NODES: StarNode[] = [
  // 1. Far-left upper cluster (5 desktop-only nodes)
  { x: 48, y: 155, r: 1.4, opacity: 0.34, mobile: false },
  { x: 108, y: 112, r: 1.2, opacity: 0.28, mobile: false },
  { x: 162, y: 174, r: 1.8, opacity: 0.38, mobile: false, twinkleDuration: "5.2s", twinkleDelay: "2.0s" },
  { x: 96, y: 238, r: 1.3, opacity: 0.29, mobile: false },
  { x: 44, y: 304, r: 1.5, opacity: 0.32, mobile: false },

  // 2. Far-left lower cluster (5 desktop-only nodes)
  { x: 56, y: 585, r: 1.6, opacity: 0.36, mobile: false, twinkleDuration: "6.8s", twinkleDelay: "2.5s" },
  { x: 124, y: 632, r: 1.2, opacity: 0.26, mobile: false },
  { x: 88, y: 718, r: 1.4, opacity: 0.31, mobile: false },
  { x: 168, y: 758, r: 1.5, opacity: 0.34, mobile: false },
  { x: 186, y: 652, r: 1.1, opacity: 0.24, mobile: false },

  // 3. Far-right upper cluster (5 desktop-only nodes)
  { x: 804, y: 146, r: 1.3, opacity: 0.29, mobile: false },
  { x: 874, y: 116, r: 1.8, opacity: 0.38, mobile: false, twinkleDuration: "4.6s", twinkleDelay: "2.3s" },
  { x: 942, y: 172, r: 1.4, opacity: 0.33, mobile: false },
  { x: 892, y: 248, r: 1.2, opacity: 0.27, mobile: false },
  { x: 964, y: 288, r: 1.5, opacity: 0.35, mobile: false },

  // 4. Far-right lower cluster (5 desktop-only nodes)
  { x: 786, y: 520, r: 1.6, opacity: 0.36, mobile: false, twinkleDuration: "8.4s", twinkleDelay: "3.4s" },
  { x: 856, y: 568, r: 1.3, opacity: 0.28, mobile: false },
  { x: 938, y: 534, r: 1.8, opacity: 0.38, mobile: false, twinkleDuration: "5.9s", twinkleDelay: "2.8s" },
  { x: 912, y: 644, r: 1.2, opacity: 0.26, mobile: false },
  { x: 818, y: 698, r: 1.4, opacity: 0.31, mobile: false },

  // 5. Upper-band constellation (6 nodes, visible on phones -> desktop)
  { x: 342, y: 78, r: 1.4, opacity: 0.33, mobile: true },
  { x: 408, y: 54, r: 1.8, opacity: 0.38, mobile: true, twinkleDuration: "6.2s", twinkleDelay: "2.6s" },
  { x: 468, y: 98, r: 1.2, opacity: 0.27, mobile: true },
  { x: 548, y: 64, r: 1.5, opacity: 0.34, mobile: true },
  { x: 618, y: 112, r: 1.3, opacity: 0.30, mobile: true },
  { x: 668, y: 68, r: 1.6, opacity: 0.36, mobile: true },

  // 6. Mid-gap left & right edge constellations (8 nodes, visible on phones -> desktop)
  { x: 334, y: 424, r: 1.5, opacity: 0.33, mobile: true },
  { x: 386, y: 466, r: 1.9, opacity: 0.39, mobile: true, twinkleDuration: "7.6s", twinkleDelay: "3.1s" },
  { x: 348, y: 528, r: 1.2, opacity: 0.26, mobile: true },
  { x: 330, y: 274, r: 1.3, opacity: 0.28, mobile: true },
  { x: 646, y: 396, r: 1.4, opacity: 0.32, mobile: true },
  { x: 676, y: 458, r: 1.2, opacity: 0.27, mobile: true },
  { x: 622, y: 512, r: 1.5, opacity: 0.34, mobile: true },
  { x: 672, y: 298, r: 1.1, opacity: 0.24, mobile: true },

  // 7. Lower-band constellation (6 nodes, visible on phones -> desktop)
  { x: 336, y: 742, r: 1.2, opacity: 0.27, mobile: true },
  { x: 368, y: 822, r: 1.4, opacity: 0.31, mobile: true },
  { x: 448, y: 874, r: 1.6, opacity: 0.35, mobile: true, twinkleDuration: "7.1s", twinkleDelay: "3.0s" },
  { x: 544, y: 852, r: 1.1, opacity: 0.25, mobile: true },
  { x: 616, y: 886, r: 1.4, opacity: 0.32, mobile: true },
  { x: 668, y: 774, r: 1.3, opacity: 0.29, mobile: true },
];

// 35 connecting 1px lines: 18 desktop-only margin segments + 17 mobile-visible segments
const CONSTELLATION_LINES: ConstellationEdge[] = [
  // Far-left upper (4)
  { from: 0, to: 1, opacity: 0.14, mobile: false, drawDelay: "0ms" },
  { from: 1, to: 2, opacity: 0.15, mobile: false, drawDelay: "120ms" },
  { from: 2, to: 3, opacity: 0.12, mobile: false, drawDelay: "240ms" },
  { from: 3, to: 4, opacity: 0.13, mobile: false, drawDelay: "360ms" },

  // Far-left lower (4)
  { from: 5, to: 6, opacity: 0.14, mobile: false, drawDelay: "160ms" },
  { from: 6, to: 7, opacity: 0.12, mobile: false, drawDelay: "280ms" },
  { from: 7, to: 8, opacity: 0.13, mobile: false, drawDelay: "400ms" },
  { from: 6, to: 9, opacity: 0.11, mobile: false, drawDelay: "520ms" },

  // Far-right upper (5)
  { from: 10, to: 11, opacity: 0.14, mobile: false, drawDelay: "80ms" },
  { from: 11, to: 12, opacity: 0.15, mobile: false, drawDelay: "200ms" },
  { from: 12, to: 13, opacity: 0.13, mobile: false, drawDelay: "320ms" },
  { from: 13, to: 14, opacity: 0.14, mobile: false, drawDelay: "440ms" },
  { from: 10, to: 13, opacity: 0.11, mobile: false, drawDelay: "560ms" },

  // Far-right lower (5)
  { from: 15, to: 16, opacity: 0.14, mobile: false, drawDelay: "140ms" },
  { from: 16, to: 17, opacity: 0.15, mobile: false, drawDelay: "260ms" },
  { from: 17, to: 18, opacity: 0.13, mobile: false, drawDelay: "380ms" },
  { from: 18, to: 19, opacity: 0.12, mobile: false, drawDelay: "500ms" },
  { from: 16, to: 19, opacity: 0.11, mobile: false, drawDelay: "620ms" },

  // Upper band (mobile + desktop, 5)
  { from: 20, to: 21, opacity: 0.14, mobile: true, drawDelay: "100ms" },
  { from: 21, to: 22, opacity: 0.13, mobile: true, drawDelay: "240ms" },
  { from: 22, to: 23, opacity: 0.12, mobile: true, drawDelay: "380ms" },
  { from: 23, to: 24, opacity: 0.14, mobile: true, drawDelay: "520ms" },
  { from: 24, to: 25, opacity: 0.13, mobile: true, drawDelay: "660ms" },

  // Mid-gap bands (mobile + desktop, 7)
  { from: 26, to: 27, opacity: 0.14, mobile: true, drawDelay: "200ms" },
  { from: 27, to: 28, opacity: 0.13, mobile: true, drawDelay: "340ms" },
  { from: 26, to: 29, opacity: 0.11, mobile: true, drawDelay: "480ms" },
  { from: 30, to: 31, opacity: 0.13, mobile: true, drawDelay: "260ms" },
  { from: 31, to: 32, opacity: 0.14, mobile: true, drawDelay: "400ms" },
  { from: 30, to: 32, opacity: 0.11, mobile: true, drawDelay: "540ms" },
  { from: 30, to: 33, opacity: 0.12, mobile: true, drawDelay: "680ms" },

  // Lower band (mobile + desktop, 5)
  { from: 34, to: 35, opacity: 0.13, mobile: true, drawDelay: "300ms" },
  { from: 35, to: 36, opacity: 0.14, mobile: true, drawDelay: "440ms" },
  { from: 36, to: 37, opacity: 0.12, mobile: true, drawDelay: "580ms" },
  { from: 37, to: 38, opacity: 0.13, mobile: true, drawDelay: "720ms" },
  { from: 38, to: 39, opacity: 0.12, mobile: true, drawDelay: "840ms" },
];

/**
 * Fixed-position decorative background constellation behind /team.
 * Renders 40 deterministic star nodes and 35 1px lines (< 100 SVG elements, no
 * filters/blurs/gradients). Lines draw once on load (2s staggered), 8 stars twinkle
 * slowly via CSS opacity, and the layer translates at 0.15x scroll speed via
 * transform only. Static under prefers-reduced-motion; hidden in forced-colors;
 * halves nodes/lines at lower opacity on phones.
 */
export default function CrewConstellation() {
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
      const offsetY = Math.round(window.scrollY * -0.15 * 10) / 10;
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
      className="crew-constellation-layer fixed top-[-2vh] inset-x-0 h-[120vh] pointer-events-none select-none z-0 opacity-65 sm:opacity-100 will-change-transform"
    >
      <svg
        viewBox="0 0 1000 1000"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* 35 1px constellation lines (17 visible on phones, 35 on tablet/desktop) */}
        {CONSTELLATION_LINES.map((edge, idx) => {
          const a = STAR_NODES[edge.from];
          const b = STAR_NODES[edge.to];
          return (
            <line
              key={`edge-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              pathLength={1}
              stroke={`rgba(242, 240, 235, ${edge.opacity})`}
              strokeWidth="1"
              className={`constellation-draw ${edge.mobile ? "" : "hidden sm:block"}`}
              style={{ animationDelay: edge.drawDelay }}
            />
          );
        })}

        {/* 40 deterministic 1-2px star nodes (20 visible on phones, 40 on tablet/desktop) */}
        {STAR_NODES.map((star, idx) => (
          <circle
            key={`star-${idx}`}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={`rgba(242, 240, 235, ${star.opacity})`}
            className={`${star.twinkleDuration ? "constellation-twinkle" : ""} ${
              star.mobile ? "" : "hidden sm:block"
            }`}
            style={
              star.twinkleDuration
                ? {
                    animationDuration: star.twinkleDuration,
                    animationDelay: star.twinkleDelay,
                  }
                : undefined
            }
          />
        ))}
      </svg>
    </div>
  );
}
