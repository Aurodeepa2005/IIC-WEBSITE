import React from "react";
import SkeletonCard from "@/components/common/SkeletonCard";

/**
 * Reusable skeleton matching a single batch selector strip, heading block,
 * and coordinator/member cards. Rendered inside team/layout.tsx.
 */
export default function TeamBatchSkeleton() {
  return (
    <div className="space-y-12" aria-hidden="true">
      {/* Batch selector strip skeleton */}
      <div className="flex items-center gap-6 border-b border-line pb-4">
        <div className="h-3.5 w-16 bg-disc animate-pulse" />
        <div className="flex items-center gap-6">
          <div className="h-3.5 w-12 bg-disc animate-pulse" />
          <div className="h-3.5 w-12 bg-disc animate-pulse" />
          <div className="h-3.5 w-12 bg-disc animate-pulse" />
        </div>
      </div>

      {/* Batch heading & rule skeleton */}
      <div className="space-y-4">
        <div className="space-y-2.5">
          <div className="h-8 w-44 bg-disc animate-pulse" />
          <div className="h-3.5 w-36 bg-disc animate-pulse" />
        </div>
        <div className="w-full h-px bg-line" />
      </div>

      {/* Coordinator skeleton cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {Array.from({ length: 2 }).map((_, idx) => (
          <SkeletonCard key={`coord-skel-${idx}`} variant="media" aspectClass="aspect-square" />
        ))}
      </div>

      {/* Member skeleton cards (2 columns on phones) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <SkeletonCard key={`mem-skel-${idx}`} variant="media" aspectClass="aspect-square" />
        ))}
      </div>
    </div>
  );
}
