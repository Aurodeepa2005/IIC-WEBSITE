import React from "react";
import Link from "next/link";
import ArrowIcon from "@/components/common/ArrowIcon";

interface EmptyStateProps {
  monoLabel?: string;
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
}

/**
 * Quiet editorial empty-state panel rendered when an API collection returns zero items.
 */
export default function EmptyState({
  monoLabel = "// no records found",
  title = "Nothing published yet",
  description = "No entries are currently available in this section.",
  actionHref,
  actionLabel,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`border border-line bg-surface p-8 md:p-12 relative max-w-2xl ${className}`}
    >
      <div className="corner-bracket-tl" />
      <div className="corner-bracket-tr" />
      <div className="corner-bracket-bl" />
      <div className="corner-bracket-br" />

      <div className="flex items-center justify-between gap-4 mb-4">
        <p className="font-mono text-xs text-muted lowercase tracking-wider">
          {monoLabel}
        </p>

        {/* Subtle four-point star decorative mark */}
        <svg
          className="w-4 h-4 text-muted/70 shrink-0"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
        </svg>
      </div>

      <h3 className="font-sans font-light uppercase text-xl md:text-2xl tracking-wider text-text mb-3">
        {title}
      </h3>

      <p className="font-sans font-normal text-base text-muted leading-relaxed">
        {description}
      </p>

      {actionHref && actionLabel ? (
        <div className="mt-6">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowIcon
              direction="right"
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
