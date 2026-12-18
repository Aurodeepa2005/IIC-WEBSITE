import React from "react";
import { Project } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";

interface ProjectCardProps {
  project: Project;
  index: number;
}

/**
 * Non-interactive editorial card for a single IIC project.
 * Renders an opaque surface card with 1px line border, 4 responsive corner brackets,
 * a fixed 4:3 SafeImage frame, lowercase monospace plate index, Urbanist Medium title,
 * and clamped 4-line Urbanist Regular description.
 */
export default function ProjectCard({ project, index }: ProjectCardProps) {
  const plateNumber = String(index + 1).padStart(2, "0");

  return (
    <article
      tabIndex={0}
      aria-label={project.title}
      className="group relative border border-line bg-surface p-6 cursor-default flex flex-col focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-4"
    >
      {/* Animated corner brackets: brighten and expand outward 2px on hover/focus */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t border-l border-white/60 transition-[transform,border-color] duration-200 group-hover:border-white group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:border-white group-focus-visible:-translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t border-r border-white/60 transition-[transform,border-color] duration-200 group-hover:border-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:border-white group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px w-2.5 h-2.5 border-b border-l border-white/60 transition-[transform,border-color] duration-200 group-hover:border-white group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-focus-visible:border-white group-focus-visible:-translate-x-0.5 group-focus-visible:translate-y-0.5 motion-reduce:transition-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b border-r border-white/60 transition-[transform,border-color] duration-200 group-hover:border-white group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-focus-visible:border-white group-focus-visible:translate-x-0.5 group-focus-visible:translate-y-0.5 motion-reduce:transition-none"
      />

      {/* Top 4:3 fixed image frame */}
      <SafeImage
        src={project.image_path}
        alt={`${project.title} project image`}
        aspectClass="aspect-[4/3]"
        className="mb-5"
        imgClassName="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
      />

      {/* Lowercase mono plate label */}
      <p className="font-mono text-xs text-muted lowercase tracking-wider mb-2.5">
        {`// plate ${plateNumber}`}
      </p>

      {/* Project title in Urbanist Medium */}
      <h2 className="font-sans font-medium text-lg text-text leading-snug mb-3">
        {project.title}
      </h2>

      {/* Description clamped cleanly to at most 4 lines */}
      <p className="font-sans font-normal text-base text-muted leading-relaxed line-clamp-4">
        {project.description}
      </p>
    </article>
  );
}
