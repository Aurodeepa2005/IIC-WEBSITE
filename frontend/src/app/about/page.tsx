import type { Metadata } from "next";
import ArrowIcon from "@/components/common/ArrowIcon";
import AboutCursorAura from "@/components/about/AboutCursorAura";
import { ABOUT_CONTENT } from "@/content/about";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Idea Innovation Cell, VSSUT Burla.",
};

/**
 * Renders a decorative 3x3 square dot-grid matching Reference Mockup 09.
 */
function DotGrid({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`hidden sm:inline-grid w-fit grid-cols-3 gap-1.5 pointer-events-none ${className}`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span key={idx} className="w-1.5 h-1.5 bg-white/25 block" />
      ))}
    </div>
  );
}

/**
 * About page (/about) matching Reference Mockup 09:
 * - Desktop: left bleeding mission disc + CSS radial-gradient corona (~40% width);
 *   right vertical-centered 'ABOUT US' h1 and two paragraphs (~60% width).
 * - Uses identical Urbanist Light / Regular & IBM Plex Mono classes as Projects
 *   and Achievements headings (text-3xl md:text-5xl tracking-wider, text-base, text-xs).
 * - Simple, classy pointer ambient halo + thin ring (AboutCursorAura) on desktop.
 * - Tablets and phones: stacked cleanly (smaller left-bleeding disc first, text below).
 */
export default function AboutPage() {
  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-4rem)] pt-24 md:pt-28 pb-16 lg:pb-24 flex items-center">
      {/* Pointer-following subtle radial glow + thin trailing reticle on desktop */}
      <AboutCursorAura />

      {/* Top-right 3x3 grid of tiny squares (hidden on phones) */}
      <DotGrid className="absolute top-28 right-8 md:right-14 lg:right-20 z-10" />

      {/* Thin L-shaped line on the right with subtle 45deg chamfer (hidden on phones) */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute right-0 top-[29%] lg:top-[32%] w-24 md:w-36 lg:w-44 h-[52%] pointer-events-none z-10"
      >
        <svg
          viewBox="0 0 160 440"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="xMaxYMin meet"
        >
          <path
            d="M 0 12 L 104 12 L 122 30 L 122 388"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
          />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-12 sm:gap-14 md:gap-16 lg:gap-8">
        {/* RIGHT COLUMN (~60% on desktop, ordered 1st in DOM for strict h1 -> h2 landmark hierarchy) */}
        <div className="order-2 lg:order-2 lg:col-span-7 relative px-6 sm:px-10 md:px-14 lg:pl-8 xl:pl-14 lg:pr-24 xl:pr-28 pb-6 lg:pb-0">
          <div className="max-w-[28em] space-y-6">
            <h1 className="about-fade-rise font-sans font-light uppercase text-text leading-tight text-3xl md:text-5xl tracking-wider">
              {ABOUT_CONTENT.heading}
            </h1>

            <div className="space-y-5 pt-1">
              <p className="font-sans font-normal text-base leading-[1.45] text-text">
                {ABOUT_CONTENT.paragraph1}
              </p>

              <p className="font-sans font-normal text-base leading-[1.45] text-text">
                {ABOUT_CONTENT.paragraph2}
              </p>
            </div>
          </div>

          {/* Bottom-left 3x3 grid of tiny squares below the text block (hidden on phones) */}
          <DotGrid className="mt-12 lg:mt-16" />
        </div>

        {/* LEFT COLUMN (~40% on desktop, ordered 1st visually on all viewports via CSS order-1) */}
        <div className="order-1 lg:order-1 lg:col-span-5 relative flex items-center justify-start pt-4 lg:pt-12">
          <div className="relative w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] lg:w-[490px] lg:h-[490px] xl:w-[540px] xl:h-[540px] -ml-[70px] sm:-ml-[86px] lg:-ml-[104px] xl:-ml-[112px] shrink-0">
            {/* Layer 1: Broad asymmetric atmospheric glow (pure CSS radial-gradient) */}
            <div
              aria-hidden="true"
              className="about-corona-breathe pointer-events-none absolute -inset-[44%] rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 68% 66% at 45% 47%, rgba(255, 255, 255, 0.34) 0%, rgba(242, 240, 235, 0.2) 34%, rgba(255, 255, 255, 0.08) 54%, rgba(5, 5, 6, 0) 74%)",
              }}
            />

            {/* Layer 2: Bright tight corona rim hugging the disc (pure CSS radial-gradient) */}
            <div
              aria-hidden="true"
              className="about-corona-breathe pointer-events-none absolute -inset-[26%] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 47.5% 49%, rgba(255, 255, 255, 0) 31%, rgba(255, 255, 255, 0.94) 33.8%, rgba(255, 255, 255, 0.56) 39%, rgba(242, 240, 235, 0.2) 49%, rgba(255, 255, 255, 0.05) 61%, rgba(5, 5, 6, 0) 74%)",
              }}
            />

            {/* Layer 3: Disc surface (#1B1B1D interior with thin luminous rim gradient only at edge) */}
            <div
              className="relative w-full h-full rounded-full flex flex-col justify-center pl-[104px] sm:pl-[136px] lg:pl-[164px] xl:pl-[180px] pr-10 sm:pr-14 lg:pr-16"
              style={{
                background:
                  "radial-gradient(circle at center, #1B1B1D 0%, #1B1B1D 94%, rgba(235, 235, 240, 0.42) 98.5%, rgba(255, 255, 255, 0.9) 100%)",
              }}
            >
              <div className="about-fade-rise space-y-5 sm:space-y-6">
                <ArrowIcon className="w-6 h-6 sm:w-7 sm:h-7 text-text" strokeWidth={1} />

                <h2 className="font-sans font-light text-3xl md:text-5xl text-text lowercase leading-tight tracking-wider">
                  {ABOUT_CONTENT.discLabelLine1}
                  <br />
                  {ABOUT_CONTENT.discLabelLine2}
                </h2>

                <div className="w-24 sm:w-28 h-px bg-line-bright" aria-hidden="true" />

                <p className="font-mono text-xs text-muted lowercase tracking-wider whitespace-nowrap">
                  {ABOUT_CONTENT.discTagline}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
