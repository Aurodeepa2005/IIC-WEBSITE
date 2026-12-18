import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Reveal from "@/components/common/Reveal";
import OrbitalPlate from "@/components/effects/OrbitalPlate";
import ProjectCard from "@/components/projects/ProjectCard";
import { PROJECTS_CONTENT } from "@/content/projects";
import { ApiError, getProjects, Project } from "@/lib/api";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects — Idea Innovation Cell, VSSUT Burla.",
};

export const dynamic = "force-dynamic";

/**
 * Projects page (/projects).
 * Fetches ordered project plates from GET /api/projects via src/lib/api.ts
 * and renders them over the animated OrbitalPlate background engraving.
 */
export default async function ProjectsPage() {
  let projects: Project[] = [];
  let errorMessage: string | null = null;

  try {
    projects = await getProjects();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load projects from the server. Please try again shortly.";
    }
  }

  return (
    <div className="relative min-h-screen">
      {/* Fixed vintage orbital engraving layer behind the grid */}
      <OrbitalPlate />

      <div className="relative z-10 pt-28 md:pt-36 pb-24 lg:pb-32">
        <Container className="space-y-14 md:space-y-20">
          <header className="max-w-2xl bg-background">
            <SectionHeading
              as="h1"
              monoLabel={PROJECTS_CONTENT.monoLabel}
              title={PROJECTS_CONTENT.heading}
              subtitle={PROJECTS_CONTENT.intro}
            />
          </header>

          {errorMessage ? (
            <ErrorState
              monoLabel="// connection error"
              title="UNABLE TO LOAD PROJECTS"
              message={errorMessage}
              retryHref="/projects"
              retryLabel="Try again"
            />
          ) : projects.length === 0 ? (
            <EmptyState
              monoLabel="// projects"
              title="NO PROJECTS YET"
              description="No projects yet."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 lg:pb-12">
              {projects.map((project, index) => (
                <div
                  key={project.id}
                  className={index % 3 === 1 ? "lg:translate-y-12" : undefined}
                >
                  <Reveal delay={(index % 3) * 90}>
                    <ProjectCard project={project} index={index} />
                  </Reveal>
                </div>
              ))}
            </div>
          )}
        </Container>
      </div>
    </div>
  );
}
