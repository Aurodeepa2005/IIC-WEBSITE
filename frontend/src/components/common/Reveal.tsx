"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  once?: boolean;
  className?: string;
}

/**
 * Scroll-reveal wrapper animating strictly via transform and opacity.
 * Automatically disables animation when the user prefers reduced motion,
 * and cleans up IntersectionObserver instances when off-screen or complete.
 */
export default function Reveal({
  children,
  delay = 0,
  once = true,
  className = "",
}: RevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReducedMotion(true);
      setIsVisible(true);
      return;
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setReducedMotion(true);
        setIsVisible(true);
      } else {
        setReducedMotion(false);
      }
    };

    mediaQuery.addEventListener("change", handleMotionChange);

    const element = containerRef.current;
    if (!element) {
      return () => {
        mediaQuery.removeEventListener("change", handleMotionChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    observer.observe(element);

    return () => {
      mediaQuery.removeEventListener("change", handleMotionChange);
      observer.disconnect();
    };
  }, [once]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-500 ease-out will-change-[opacity,transform] ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      } ${className}`}
    >
      {children}
    </div>
  );
}
