import React from "react";

interface SkeletonCardProps {
  variant?: "media" | "ledger" | "team";
  aspectClass?: string;
  showCornerBrackets?: boolean;
  className?: string;
}

/**
 * Loading skeleton card styled with surface, disc, and 1px border tokens.
 * Opacity pulse automatically stops when prefers-reduced-motion is active.
 */
export default function SkeletonCard({
  variant = "media",
  aspectClass = "aspect-video",
  showCornerBrackets = true,
  className = "",
}: SkeletonCardProps) {
  return (
    <div
      aria-hidden="true"
      className={`border border-line bg-surface p-6 relative flex flex-col justify-between ${className}`}
    >
      {showCornerBrackets ? (
        <>
          <div className="corner-bracket-tl" />
          <div className="corner-bracket-tr" />
          <div className="corner-bracket-bl" />
          <div className="corner-bracket-br" />
        </>
      ) : null}

      <div className="animate-pulse space-y-4">
        {variant === "media" ? (
          <div className={`${aspectClass} w-full bg-disc border border-line/60`} />
        ) : null}

        {variant === "team" ? (
          <div className="w-24 h-24 bg-disc border border-line/60" />
        ) : null}

        {variant === "ledger" ? (
          <div className="flex items-center justify-between">
            <div className="h-3 w-28 bg-disc" />
            <div className="h-5 w-16 bg-disc border border-line/60" />
          </div>
        ) : (
          <div className="h-3 w-28 bg-disc" />
        )}

        <div className="h-5 w-3/4 bg-disc" />

        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-full bg-disc/80" />
          <div className="h-3.5 w-5/6 bg-disc/80" />
          <div className="h-3.5 w-2/3 bg-disc/80" />
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between animate-pulse">
        <div className="h-3 w-20 bg-disc" />
        <div className="h-3 w-4 bg-disc" />
      </div>
    </div>
  );
}
