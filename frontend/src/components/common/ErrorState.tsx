"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ArrowIcon from "@/components/common/ArrowIcon";

interface ErrorStateProps {
  monoLabel?: string;
  title?: string;
  message?: string;
  retryHref?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Error feedback component displayed when backend requests fail or time out.
 * Provides a retry link (via href navigation, custom callback, or Next router refresh).
 */
export default function ErrorState({
  monoLabel = "// connection error",
  title = "Unable to load content",
  message = "We could not reach the server to fetch this data. Please try again shortly.",
  retryHref,
  retryLabel = "Try again",
  onRetry,
  className = "",
}: ErrorStateProps) {
  const router = useRouter();

  const handleRetryClick = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    router.refresh();
  };

  return (
    <div
      role="alert"
      className={`border border-line bg-surface p-8 md:p-12 relative max-w-2xl ${className}`}
    >
      <div className="corner-bracket-tl" />
      <div className="corner-bracket-tr" />
      <div className="corner-bracket-bl" />
      <div className="corner-bracket-br" />

      <p className="font-mono text-xs text-ignition lowercase tracking-wider mb-4">
        {monoLabel}
      </p>

      <h3 className="font-sans font-light uppercase text-xl md:text-2xl tracking-wider text-text mb-3">
        {title}
      </h3>

      <p className="font-sans font-normal text-base text-muted leading-relaxed mb-6">
        {message}
      </p>

      {retryHref ? (
        <Link
          href={retryHref}
          className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors"
        >
          <span>{retryLabel}</span>
          <ArrowIcon
            direction="right"
            className="w-4 h-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleRetryClick}
          className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors"
        >
          <span>{retryLabel}</span>
          <ArrowIcon
            direction="right"
            className="w-4 h-4 transition-transform group-hover:translate-x-1"
          />
        </button>
      )}
    </div>
  );
}
