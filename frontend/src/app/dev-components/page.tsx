import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import SafeImage from "@/components/common/SafeImage";
import SkeletonCard from "@/components/common/SkeletonCard";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Reveal from "@/components/common/Reveal";
import ArrowIcon from "@/components/common/ArrowIcon";
import GridSpotlight from "@/components/effects/GridSpotlight";
import { getProjects, ApiError, Project } from "@/lib/api";

export const metadata: Metadata = {
  title: "Dev Components",
  description:
    "Temporary verification route demonstrating shared UI foundation components, line-clamping, placeholders, empty, and error states.",
};

export const dynamic = "force-dynamic";

/**
 * Temporary Step U3 component gallery at /dev-components.
 * Remove this route file once all real pages are built and verified.
 */
export default async function DevComponentsPage() {
  let liveProjects: Project[] = [];
  let liveErrorMessage: string | null = null;

  try {
    liveProjects = await getProjects();
  } catch (err) {
    if (err instanceof ApiError) {
      liveErrorMessage = err.message;
    } else {
      liveErrorMessage =
        "Unable to reach the IIC server right now. Please verify the backend service is running and try again.";
    }
  }

  const sampleLongDescription =
    "Per the club brochure, VSLV (VSSUT Satellite Launch Vehicle) is India's first student-built indigenous sounding rocket and Asia's first multipurpose student rocketry mission, meant to monitor silt deposit levels in the Hirakud Dam. Operated from Veer Surendra Sai University of Technology, Burla, Odisha across coding, electronics, chemical, and mechanical domains under the guidance of the ISRO Innovation Centre.";

  return (
    <div className="pt-28 md:pt-32 pb-24">
      <Container className="space-y-24">
        {/* Header */}
        <header className="border-b border-line pb-10">
          <SectionHeading
            as="h1"
            monoLabel="// temporary route • shared foundation"
            title="DEV COMPONENTS"
            subtitle="Component verification sandbox for Step U3: typed API integration, SafeImage fallbacks, skeleton loaders, empty and error states, line clamping, and reduced-motion scroll reveals."
          />
        </header>

        {/* 1. SafeImage: valid asset, null image_path, broken URL fallback, square variant */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// safe image & placeholder fallbacks"
            title="SAFE IMAGE"
            subtitle="Automatically falls back to a neutral dark-grey technical frame whenever image_path is null or an asset fails to load."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Valid image */}
            <div className="space-y-3">
              <SafeImage
                src="/images/_placeholders/landscape.webp"
                alt="Loaded dark grey placeholder asset"
                aspectClass="aspect-video"
                showCornerBrackets
              />
              <p className="font-mono text-xs text-muted lowercase">
                {"// valid image_path"}
              </p>
            </div>

            {/* Null image_path */}
            <div className="space-y-3">
              <SafeImage
                src={null}
                alt="Missing image path placeholder"
                aspectClass="aspect-video"
                showCornerBrackets
                placeholderLabel="image_path is null"
              />
              <p className="font-mono text-xs text-muted lowercase">
                {"// null image_path"}
              </p>
            </div>

            {/* Broken file path triggers onError */}
            <div className="space-y-3">
              <SafeImage
                src="/images/_placeholders/does-not-exist-404.webp"
                alt="Broken image fallback placeholder"
                aspectClass="aspect-video"
                showCornerBrackets
                placeholderLabel="asset failed to load"
              />
              <p className="font-mono text-xs text-muted lowercase">
                {"// broken file fallback"}
              </p>
            </div>

            {/* Square aspect variant */}
            <div className="space-y-3">
              <div className="w-32">
                <SafeImage
                  src="/images/_placeholders/square.webp"
                  alt="Square portrait placeholder"
                  aspectClass="aspect-square"
                  showCornerBrackets
                />
              </div>
              <p className="font-mono text-xs text-muted lowercase">
                {"// square aspect with brackets"}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Line-Clamp Utility */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// typography truncation"
            title="LINE CLAMP UTILITIES"
            subtitle="Descriptions stay scannable across card layouts by clamping overflow cleanly at 3 or 4 lines."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-line bg-surface p-6 relative space-y-3">
              <div className="corner-bracket-tl" />
              <div className="corner-bracket-tr" />
              <div className="corner-bracket-bl" />
              <div className="corner-bracket-br" />
              <p className="font-mono text-xs text-muted lowercase">
                {"// line-clamp-3"}
              </p>
              <p className="font-sans font-normal text-base text-text leading-relaxed line-clamp-3">
                {sampleLongDescription}
              </p>
            </div>

            <div className="border border-line bg-surface p-6 relative space-y-3">
              <div className="corner-bracket-tl" />
              <div className="corner-bracket-tr" />
              <div className="corner-bracket-bl" />
              <div className="corner-bracket-br" />
              <p className="font-mono text-xs text-muted lowercase">
                {"// line-clamp-4"}
              </p>
              <p className="font-sans font-normal text-base text-text leading-relaxed line-clamp-4">
                {sampleLongDescription}
              </p>
            </div>
          </div>
        </section>

        {/* 3. SkeletonCard Variants */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// loading skeletons"
            title="SKELETON CARDS"
            subtitle="Consistent loading placeholders for media grids, patent ledgers, and team cards."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SkeletonCard variant="media" />
            <SkeletonCard variant="ledger" />
            <SkeletonCard variant="team" />
          </div>
        </section>

        {/* 4. EmptyState & ErrorState */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// collection feedback states"
            title="EMPTY & ERROR STATES"
            subtitle="Quiet, clear states shown when tables return an empty array or when the backend cannot be reached."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <EmptyState
              monoLabel="// empty archive"
              title="NO ENTRIES AVAILABLE"
              description="No records are currently published in this category. Check back once new updates are added."
              actionHref="/about"
              actionLabel="Read about IIC"
            />

            <ErrorState
              monoLabel="// connection error"
              title="BACKEND UNREACHABLE"
              message="Unable to reach the IIC server right now. Please verify the backend service is running and try again."
              retryHref="/dev-components"
              retryLabel="Retry connection"
            />
          </div>
        </section>

        {/* 5. Reveal Scroll Wrapper & ArrowIcon */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// scroll motion & svg arrows"
            title="REVEAL WRAPPER"
            subtitle="Animates solely on transform and opacity via IntersectionObserver, and renders statically when prefers-reduced-motion is enabled."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal delay={0}>
              <div className="border border-line bg-surface p-6 space-y-3">
                <div className="flex items-center justify-between text-text">
                  <span className="font-mono text-xs text-muted lowercase">
                    {"// delay 0ms"}
                  </span>
                  <ArrowIcon direction="up-right" className="w-4 h-4" />
                </div>
                <p className="font-sans font-normal text-base text-text">
                  First element enters cleanly as it intersects the viewport.
                </p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="border border-line bg-surface p-6 space-y-3">
                <div className="flex items-center justify-between text-text">
                  <span className="font-mono text-xs text-muted lowercase">
                    {"// delay 120ms"}
                  </span>
                  <ArrowIcon direction="right" className="w-4 h-4" />
                </div>
                <p className="font-sans font-normal text-base text-text">
                  Staggered entry using pure CSS transition and transform.
                </p>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <div className="border border-line bg-surface p-6 space-y-3">
                <div className="flex items-center justify-between text-text">
                  <span className="font-mono text-xs text-muted lowercase">
                    {"// delay 240ms"}
                  </span>
                  <ArrowIcon direction="up-right" className="w-4 h-4" />
                </div>
                <p className="font-sans font-normal text-base text-text">
                  Static layout preserved automatically for reduced-motion settings.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 6. GridSpotlight Interactive Wireframe Demo */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// step u3b • pointer wireframe scanner"
            title="GRID SPOTLIGHT"
            subtitle="Move your pointer over the wireframe area below. Lines and intersection nodes illuminate smoothly inside the radial spotlight while cards remain opaque and links stay interactive."
          />

          <GridSpotlight
            gridSize={48}
            radius={220}
            intensity={0.85}
            variant="flat"
            className="border border-line p-8 md:p-14"
          >
            <div className="space-y-10">
              {/* Direct text over grid inside opaque surface strip for guaranteed contrast */}
              <div className="inline-block bg-background/95 border border-line px-4 py-2">
                <p className="font-mono text-xs text-muted lowercase">
                  {"// hover across empty grid space and opaque cards"}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border border-line bg-surface p-6 md:p-8 relative space-y-4">
                  <div className="corner-bracket-tl" />
                  <div className="corner-bracket-tr" />
                  <div className="corner-bracket-bl" />
                  <div className="corner-bracket-br" />

                  <p className="font-mono text-xs text-muted lowercase">
                    {"// interactive content test"}
                  </p>
                  <h3 className="font-sans font-light uppercase text-xl tracking-wider text-text">
                    OPAQUE SURFACE CARD
                  </h3>
                  <p className="font-sans font-normal text-base text-muted leading-relaxed">
                    Text inside opaque surface cards stays shielded from grid illumination. Try selecting this text and clicking the navigation link below.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/projects"
                      className="inline-flex items-center gap-2 font-sans font-medium text-sm text-text hover:text-white group transition-colors"
                    >
                      <span>Open projects route</span>
                      <ArrowIcon
                        direction="right"
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>

                <div className="border border-line bg-surface p-6 md:p-8 relative space-y-4">
                  <div className="corner-bracket-tl" />
                  <div className="corner-bracket-tr" />
                  <div className="corner-bracket-bl" />
                  <div className="corner-bracket-br" />

                  <p className="font-mono text-xs text-muted lowercase">
                    {"// motion & accessibility rules"}
                  </p>
                  <h3 className="font-sans font-light uppercase text-xl tracking-wider text-text">
                    PERFORMANCE & REDUCED MOTION
                  </h3>
                  <p className="font-sans font-normal text-base text-muted leading-relaxed">
                    Uses one rAF loop updating CSS variables only. Automatically switches to gentle drift on touch devices, stays static for reduced motion, and pauses off-screen.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3 font-mono text-xs text-muted">
                    <span className="border border-line bg-background px-2.5 py-1">
                      gridSize: 48px
                    </span>
                    <span className="border border-line bg-background px-2.5 py-1">
                      radius: 220px
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </GridSpotlight>
        </section>

        {/* 7. Live API Probe via src/lib/api.ts */}
        <section className="space-y-8">
          <SectionHeading
            monoLabel="// server fetch verification"
            title="LIVE API PROBE"
            subtitle="Runs getProjects() on the server at request time (cache: no-store) against NEXT_PUBLIC_API_URL."
          />

          {liveErrorMessage ? (
            <ErrorState
              monoLabel="// api error state (live)"
              title="BACKEND CONNECTION FAILED"
              message={liveErrorMessage}
              retryHref="/dev-components"
              retryLabel="Retry fetch"
            />
          ) : liveProjects.length === 0 ? (
            <EmptyState
              monoLabel="// projects table empty"
              title="NO PROJECTS RETURNED"
              description="The backend responded with HTTP 200 and an empty array []."
            />
          ) : (
            <div className="border border-line bg-surface p-6 md:p-8 relative space-y-4">
              <div className="corner-bracket-tl" />
              <div className="corner-bracket-tr" />
              <div className="corner-bracket-bl" />
              <div className="corner-bracket-br" />

              <div className="flex items-center justify-between">
                <p className="font-mono text-xs text-spark lowercase">
                  {"// connected • fetched " + liveProjects.length + " projects"}
                </p>
                <span className="font-mono text-xs text-muted">
                  getProjects()
                </span>
              </div>

              <ul className="divide-y divide-line">
                {liveProjects.slice(0, 3).map((project) => (
                  <li
                    key={project.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <span className="font-sans font-normal text-base text-text">
                      {project.title}
                    </span>
                    <span className="font-mono text-xs text-muted shrink-0">
                      order: {project.display_order}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
