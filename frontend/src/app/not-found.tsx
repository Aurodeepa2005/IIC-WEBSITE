import Link from "next/link";
import ArrowIcon from "@/components/common/ArrowIcon";

/**
 * Custom 404 page styled in the deep-space mission control theme.
 */
export default function NotFoundPage() {
  return (
    <section className="min-h-[calc(100vh-14rem)] max-w-7xl mx-auto px-6 md:px-10 pt-32 pb-24 flex flex-col justify-center items-start">
      <div className="max-w-xl w-full border border-line bg-surface p-8 md:p-12 relative">
        <div className="corner-bracket-tl" />
        <div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" />
        <div className="corner-bracket-br" />

        <p className="font-mono text-xs text-ignition lowercase tracking-wider mb-4">
          {"// 404 • not found"}
        </p>

        <h1 className="font-sans text-3xl md:text-5xl font-light uppercase tracking-wider text-text mb-6">
          PAGE NOT FOUND
        </h1>

        <p className="font-sans font-normal text-base text-muted leading-relaxed mb-8">
          The page you requested could not be found.
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/"
            className="inline-block bg-text text-background font-sans font-medium text-sm px-6 py-2.5 rounded-full hover:bg-white transition-colors shadow-glow"
          >
            Return Home
          </Link>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors py-2"
          >
            <span>Contact Us</span>
            <ArrowIcon
              direction="right"
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
