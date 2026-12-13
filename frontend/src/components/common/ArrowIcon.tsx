import React from "react";

interface ArrowIconProps {
  className?: string;
  direction?: "up-right" | "right";
  strokeWidth?: number;
}

/**
 * Thin-stroke SVG arrow component that inherits text color.
 * Defaults to pointing up-and-right (↗) with a crisp 1px stroke.
 */
export default function ArrowIcon({
  className = "w-4 h-4",
  direction = "up-right",
  strokeWidth = 1,
}: ArrowIconProps) {
  if (direction === "right") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}
