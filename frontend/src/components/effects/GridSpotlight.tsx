"use client";

import React, { useEffect, useId, useRef } from "react";

export interface GridSpotlightProps {
  children: React.ReactNode;
  /** Spacing between grid lines and intersection nodes in pixels (default 48). */
  gridSize?: number;
  /** Desktop spotlight radius in pixels; scaled down automatically on tablets and phones (default 220). */
  radius?: number;
  /** Maximum opacity of the illuminated grid layer (default 0.85). */
  intensity?: number;
  /** Optional multiplier for the dim base grid layer opacity (default 1). */
  dimOpacity?: number;
  /** Grid projection style ('flat' only for now). */
  variant?: "flat";
  className?: string;
  contentClassName?: string;
  as?: "section" | "div";
}

const LERP_FACTOR = 0.15;
const STOP_THRESHOLD = 0.25;

/**
 * Reusable wireframe grid background with a pointer-tracking radial spotlight mask.
 * Renders two stacked non-interactive inline SVG layers (dim base + bright masked layer)
 * driven strictly by CSS variables (--mx, --my) inside a single requestAnimationFrame loop.
 * - Normal system cursor remains unchanged.
 * - Pauses rAF automatically when off-screen (IntersectionObserver), hidden tab, or settled.
 * - Switches to a gentle low-intensity drift on touch-only viewports.
 * - Static glow under prefers-reduced-motion; hidden in forced-colors mode via CSS.
 */
export default function GridSpotlight({
  children,
  gridSize = 48,
  radius = 220,
  intensity = 0.85,
  dimOpacity = 1,
  variant = "flat",
  className = "",
  contentClassName = "",
  as: Component = "section",
}: GridSpotlightProps) {
  const reactId = useId();
  const safeId = reactId.replace(/:/g, "");
  const dimPatternId = `grid-dim-${safeId}`;
  const litPatternId = `grid-lit-${safeId}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const litLayerRef = useRef<HTMLDivElement>(null);

  // Mutable animation state stored strictly in refs to avoid React re-renders
  const rafIdRef = useRef<number | null>(null);
  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const lastWrittenRef = useRef({ x: -1, y: -1 });
  const boundsRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  const isPointerInsideRef = useRef(false);
  const isInViewRef = useRef(true);
  const isTabVisibleRef = useRef(true);
  const isTouchModeRef = useRef(false);
  const reducedMotionRef = useRef(false);

  // Store latest prop values for rAF access
  const intensityRef = useRef(intensity);
  intensityRef.current = Math.min(Math.max(intensity, 0), 1);

  useEffect(() => {
    const container = containerRef.current;
    const litLayer = litLayerRef.current;
    if (!container || !litLayer) return;

    const updateBounds = () => {
      const rect = container.getBoundingClientRect();
      boundsRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      };
    };

    const writeCoords = (x: number, y: number) => {
      const rx = Math.round(x * 10) / 10;
      const ry = Math.round(y * 10) / 10;
      if (lastWrittenRef.current.x === rx && lastWrittenRef.current.y === ry) {
        return;
      }
      lastWrittenRef.current.x = rx;
      lastWrittenRef.current.y = ry;
      litLayer.style.setProperty("--mx", `${rx}px`);
      litLayer.style.setProperty("--my", `${ry}px`);
    };

    const stopLoop = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const tick = (timestamp: number) => {
      rafIdRef.current = null;

      if (
        reducedMotionRef.current ||
        !isInViewRef.current ||
        !isTabVisibleRef.current
      ) {
        return;
      }

      if (isTouchModeRef.current) {
        const bounds = boundsRef.current;
        const w = bounds?.width || container.clientWidth || 360;
        const h = bounds?.height || container.clientHeight || 360;
        // Slow elliptical drift along a gentle path within the section
        const x = w * (0.5 + 0.26 * Math.sin(timestamp * 0.00045));
        const y = h * (0.5 + 0.22 * Math.cos(timestamp * 0.00033));
        writeCoords(x, y);
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const dx = targetPosRef.current.x - currentPosRef.current.x;
      const dy = targetPosRef.current.y - currentPosRef.current.y;

      if (Math.abs(dx) < STOP_THRESHOLD && Math.abs(dy) < STOP_THRESHOLD) {
        currentPosRef.current.x = targetPosRef.current.x;
        currentPosRef.current.y = targetPosRef.current.y;
        writeCoords(currentPosRef.current.x, currentPosRef.current.y);
        return; // Settled: pause loop until next pointer movement
      }

      currentPosRef.current.x += dx * LERP_FACTOR;
      currentPosRef.current.y += dy * LERP_FACTOR;
      writeCoords(currentPosRef.current.x, currentPosRef.current.y);

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafIdRef.current !== null) return;
      if (
        reducedMotionRef.current ||
        !isInViewRef.current ||
        !isTabVisibleRef.current
      ) {
        return;
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const touchQuery = window.matchMedia("(hover: none), (pointer: coarse)");

    const syncMode = () => {
      reducedMotionRef.current = reducedMotionQuery.matches;
      isTouchModeRef.current = touchQuery.matches;
      updateBounds();

      if (reducedMotionRef.current) {
        stopLoop();
        litLayer.style.setProperty("--mx", "50%");
        litLayer.style.setProperty("--my", "45%");
        litLayer.style.opacity = String(
          Math.min(intensityRef.current * 0.4, 0.35)
        );
        return;
      }

      if (isTouchModeRef.current) {
        litLayer.style.opacity = isInViewRef.current
          ? String(Math.min(intensityRef.current * 0.45, 0.4))
          : "0";
        if (isInViewRef.current && isTabVisibleRef.current) {
          startLoop();
        } else {
          stopLoop();
        }
        return;
      }

      // Desktop pointer mode: invisible until pointer enters
      if (!isPointerInsideRef.current) {
        litLayer.style.opacity = "0";
        stopLoop();
      }
    };

    // Media query listeners
    reducedMotionQuery.addEventListener("change", syncMode);
    touchQuery.addEventListener("change", syncMode);

    // Pause animation when section scrolls off-screen
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          stopLoop();
        } else if (
          !reducedMotionRef.current &&
          isTabVisibleRef.current &&
          (isTouchModeRef.current || isPointerInsideRef.current)
        ) {
          updateBounds();
          startLoop();
        }
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    // Pause animation when browser tab becomes hidden
    const handleVisibilityChange = () => {
      isTabVisibleRef.current = document.visibilityState === "visible";
      if (!isTabVisibleRef.current) {
        stopLoop();
      } else if (
        !reducedMotionRef.current &&
        isInViewRef.current &&
        (isTouchModeRef.current || isPointerInsideRef.current)
      ) {
        updateBounds();
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Keep cached bounding box synced across resizes and scrolls without reading layout inside pointermove
    const resizeObserver = new ResizeObserver(updateBounds);
    resizeObserver.observe(container);
    window.addEventListener("scroll", updateBounds, { passive: true });
    window.addEventListener("resize", updateBounds, { passive: true });

    // Pointer handlers attached directly on the section container
    const handlePointerEnter = (event: PointerEvent) => {
      if (
        reducedMotionRef.current ||
        isTouchModeRef.current ||
        event.pointerType === "touch"
      ) {
        return;
      }

      updateBounds();
      const bounds = boundsRef.current;
      if (!bounds) return;

      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      // Snap origin to entry point if spotlight was previously faded out
      if (!isPointerInsideRef.current) {
        currentPosRef.current = { x, y };
        writeCoords(x, y);
      }

      targetPosRef.current = { x, y };
      isPointerInsideRef.current = true;
      litLayer.style.opacity = String(intensityRef.current);
      startLoop();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        reducedMotionRef.current ||
        isTouchModeRef.current ||
        event.pointerType === "touch"
      ) {
        return;
      }

      if (!boundsRef.current) {
        updateBounds();
      }
      const bounds = boundsRef.current;
      if (!bounds) return;

      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      if (!isPointerInsideRef.current) {
        currentPosRef.current = { x, y };
        writeCoords(x, y);
        isPointerInsideRef.current = true;
        litLayer.style.opacity = String(intensityRef.current);
      }

      targetPosRef.current = { x, y };
      startLoop();
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (
        reducedMotionRef.current ||
        isTouchModeRef.current ||
        event.pointerType === "touch"
      ) {
        return;
      }
      isPointerInsideRef.current = false;
      litLayer.style.opacity = "0";
      stopLoop();
    };

    container.addEventListener("pointerenter", handlePointerEnter);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    syncMode();

    return () => {
      stopLoop();
      reducedMotionQuery.removeEventListener("change", syncMode);
      touchQuery.removeEventListener("change", syncMode);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("scroll", updateBounds);
      window.removeEventListener("resize", updateBounds);
      container.removeEventListener("pointerenter", handlePointerEnter);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  const mid = gridSize / 2;
  const clampedIntensity = Math.min(Math.max(intensity, 0), 1);
  const clampedDimOpacity = Math.min(Math.max(dimOpacity, 0), 1);

  return (
    <Component
      ref={containerRef as React.RefObject<HTMLDivElement>}
      data-variant={variant}
      className={`relative overflow-hidden bg-background ${className}`}
    >
      {/* Layer 1: Dim base wireframe grid with intersection square nodes */}
      <div
        aria-hidden="true"
        className="grid-spotlight-layer absolute inset-0 pointer-events-none select-none z-0"
        style={clampedDimOpacity < 1 ? { opacity: clampedDimOpacity } : undefined}
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id={dimPatternId}
              width={gridSize}
              height={gridSize}
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1={mid}
                x2={gridSize}
                y2={mid}
                stroke="var(--line)"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              <line
                x1={mid}
                y1="0"
                x2={mid}
                y2={gridSize}
                stroke="var(--line)"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              <rect
                x={mid - 1}
                y={mid - 1}
                width="2"
                height="2"
                fill="var(--line)"
                fillOpacity="0.85"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${dimPatternId})`} />
        </svg>
      </div>

      {/* Layer 2: Identical bright wireframe grid revealed inside CSS radial spotlight mask */}
      <div
        ref={litLayerRef}
        aria-hidden="true"
        className="grid-spotlight-layer grid-spotlight-lit absolute inset-0 pointer-events-none select-none z-0 transition-opacity duration-300 ease-out"
        style={
          {
            "--mx": "50%",
            "--my": "45%",
            "--spot-radius": `${radius}px`,
            opacity: 0,
            maskImage:
              "radial-gradient(circle var(--spot-r) at var(--mx) var(--my), black 0%, rgba(0, 0, 0, 0.45) 45%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(circle var(--spot-r) at var(--mx) var(--my), black 0%, rgba(0, 0, 0, 0.45) 45%, transparent 100%)",
          } as React.CSSProperties
        }
        data-intensity={clampedIntensity}
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id={litPatternId}
              width={gridSize}
              height={gridSize}
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1={mid}
                x2={gridSize}
                y2={mid}
                stroke="var(--line-bright)"
                strokeWidth="1"
              />
              <line
                x1={mid}
                y1="0"
                x2={mid}
                y2={gridSize}
                stroke="var(--line-bright)"
                strokeWidth="1"
              />
              <rect
                x={mid - 1.5}
                y={mid - 1.5}
                width="3"
                height="3"
                fill="var(--text)"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${litPatternId})`} />
        </svg>
      </div>

      {/* Interactive foreground content */}
      <div className={`relative z-10 ${contentClassName}`}>{children}</div>
    </Component>
  );
}
