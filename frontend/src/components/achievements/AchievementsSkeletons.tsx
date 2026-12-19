import React from "react";
import SkeletonCard from "@/components/common/SkeletonCard";

/**
 * Loading skeleton for Section 1 (Achievements numbered log).
 */
export function AchievementsLogSkeleton() {
  return (
    <div className="divide-y divide-line border-t border-b border-line" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={`ach-skel-${idx}`}
          className="py-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start animate-pulse"
        >
          <div className="md:col-span-2 lg:col-span-1 pt-1">
            <div className="h-3.5 w-10 bg-disc" />
          </div>
          <div className="md:col-span-7 lg:col-span-8 space-y-3">
            <div className="h-6 w-2/3 bg-disc" />
            <div className="h-4 w-full bg-disc/80" />
            <div className="h-4 w-4/5 bg-disc/80" />
          </div>
          {idx % 2 === 0 ? (
            <div className="md:col-span-3 w-full max-w-[260px] md:max-w-none">
              <div className="aspect-[4/3] w-full bg-disc border border-line/60" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/**
 * Loading skeleton for Section 2 (OUR PATENTS 2-column ledger grid).
 */
export function PatentsLedgerSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, idx) => (
        <SkeletonCard key={`pat-skel-${idx}`} variant="ledger" />
      ))}
    </div>
  );
}
