"use client";

import React, { useEffect, useRef } from "react";

/**
 * Subtle desktop-only pointer ambient halo and hairline reticle for the About page.
 * Preserves the normal system cursor, updates CSS transforms inside one lerped rAF
 * loop without React re-renders, pauses when settled or hidden, and disables
 * automatically on touch devices, prefers-reduced-motion, and forced-colors.
 */
export default function AboutCursorAura() {
  const layerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const glow = glowRef.current;
    const ring = ringRef.current;
    const host = layer?.parentElement;
    if (!layer || !glow || !ring || !host) return;

    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let rafId: number | null = null;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let isInside = false;
    let hasPosition = false;

    const isEnabled = () => hoverQuery.matches && !motionQuery.matches;

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const applyPosition = (x: number, y: number) => {
      glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate3d(-50%, -50%, 0)`;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) translate3d(-50%, -50%, 0)`;
    };

    const tick = () => {
      rafId = null;
      if (!isEnabled() || document.hidden) return;

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.14;
      currentY += dy * 0.14;
      applyPosition(Math.round(currentX * 10) / 10, Math.round(currentY * 10) / 10);

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === null && isEnabled() && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isEnabled() || event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      if (!hasPosition) {
        currentX = targetX;
        currentY = targetY;
        hasPosition = true;
        applyPosition(currentX, currentY);
      }

      if (!isInside) {
        isInside = true;
        layer.style.opacity = "1";
      }

      scheduleTick();
    };

    const handlePointerLeave = () => {
      isInside = false;
      layer.style.opacity = "0";
      stopLoop();
    };

    const handlePreferenceChange = () => {
      if (!isEnabled()) {
        handlePointerLeave();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isInside) {
        scheduleTick();
      }
    };

    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave);
    hoverQuery.addEventListener("change", handlePreferenceChange);
    motionQuery.addEventListener("change", handlePreferenceChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopLoop();
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
      hoverQuery.removeEventListener("change", handlePreferenceChange);
      motionQuery.removeEventListener("change", handlePreferenceChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="about-cursor-aura pointer-events-none select-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300"
    >
      {/* Subtle monochrome ambient radial light */}
      <div
        ref={glowRef}
        className="w-72 h-72 rounded-full will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(242, 240, 235, 0.065) 0%, rgba(242, 240, 235, 0.02) 44%, rgba(5, 5, 6, 0) 72%)",
        }}
      />

      {/* Fine 1px trailing reticle ring around the pointer */}
      <div
        ref={ringRef}
        className="absolute top-0 left-0 w-7 h-7 rounded-full border border-white/25 will-change-transform"
      />
    </div>
  );
}
