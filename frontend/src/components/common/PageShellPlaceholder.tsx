import React from "react";
import Link from "next/link";
import ArrowIcon from "@/components/common/ArrowIcon";

interface PageShellPlaceholderProps {
  monoLabel: string;
  heading: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

/**
 * Clean placeholder layout used to scaffold each of the 8 application routes
 * inside the global site shell before full page views are implemented.
 */
export default function PageShellPlaceholder({
  monoLabel,
  heading,
  description,
  actionHref,
  actionLabel,
}: PageShellPlaceholderProps) {
  return (
    <section className="min-h-[calc(100vh-14rem)] max-w-7xl mx-auto px-6 md:px-10 pt-32 pb-24 flex flex-col justify-center">
      <div className="max-w-2xl border border-line bg-surface p-8 md:p-12 relative">
        <div className="corner-bracket-tl" />
        <div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" />
        <div className="corner-bracket-br" />

        <p className="font-mono text-xs text-muted lowercase tracking-wider mb-4">
          {monoLabel}
        </p>

        <h1 className="font-sans text-3xl md:text-5xl font-light uppercase tracking-wider text-text mb-6">
          {heading}
        </h1>

        <p className="font-sans font-normal text-base text-muted leading-relaxed mb-8">
          {description}
        </p>

        {actionHref && actionLabel ? (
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
        ) : null}
      </div>
    </section>
  );
}
