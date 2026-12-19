import Link from "next/link";
import ArrowIcon from "@/components/common/ArrowIcon";

/**
 * Segment-scoped 404 UI for /team/[batch] when a requested batch does not exist.
 * Renders inside team/layout.tsx without adding a second h1 element.
 */
export default function TeamBatchNotFound() {
  return (
    <section className="border border-line bg-surface p-8 md:p-10 relative max-w-xl">
      <div className="corner-bracket-tl" />
      <div className="corner-bracket-tr" />
      <div className="corner-bracket-bl" />
      <div className="corner-bracket-br" />

      <p className="font-mono text-xs text-ignition lowercase tracking-wider mb-3">
        {"// 404 • batch not found"}
      </p>

      <h2 className="font-sans font-light text-2xl md:text-3xl uppercase tracking-wider text-text mb-4">
        BATCH NOT FOUND
      </h2>

      <p className="font-sans font-normal text-base text-muted leading-relaxed mb-7">
        No records match the requested batch. Return to the active roster to
        view available batches.
      </p>

      <Link
        href="/team"
        className="inline-flex items-center gap-2 bg-text text-background font-sans font-medium text-sm px-6 py-2.5 rounded-full hover:bg-white transition-colors shadow-glow"
      >
        <span>View Latest Batch</span>
        <ArrowIcon direction="right" className="w-4 h-4" />
      </Link>
    </section>
  );
}
