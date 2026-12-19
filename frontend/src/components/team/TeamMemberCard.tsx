import React from "react";
import { TeamMember } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";
import ArrowIcon from "@/components/common/ArrowIcon";

interface TeamMemberCardProps {
  person: TeamMember;
  variant: "coordinator" | "member";
}

/**
 * Displays an individual IIC team member or coordinator inside an opaque card.
 * Features a square corner-bracketed photo (desaturated on desktop until hover
 * or keyboard focus; full colour on touch devices), Urbanist Medium name,
 * IBM Plex Mono role, and conditional LinkedIn/GitHub profile links.
 */
export default function TeamMemberCard({
  person,
  variant,
}: TeamMemberCardProps) {
  const isCoordinator = variant === "coordinator";
  const linkedinUrl = person.linkedin_url?.trim() || null;
  const githubUrl = person.github_url?.trim() || null;
  const hasLinks = Boolean(linkedinUrl || githubUrl);

  return (
    <article
      tabIndex={0}
      aria-label={`${person.name}, ${person.role}`}
      className={`group min-w-0 border border-line bg-surface flex flex-col justify-between transition-colors hover:border-line-bright focus-within:border-line-bright focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-4 ${
        isCoordinator ? "p-5 sm:p-6" : "p-3.5 sm:p-5"
      }`}
    >
      <div className="min-w-0">
        <SafeImage
          src={person.image_path}
          alt={`${person.name} — ${person.role}`}
          aspectClass="aspect-square"
          showCornerBrackets
          placeholderLabel="no photo"
          className={isCoordinator ? "mb-5" : "mb-4"}
          imgClassName="object-cover team-photo-desaturate group-hover:scale-[1.02] group-focus-within:scale-[1.02] motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100"
          sizes={
            isCoordinator
              ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              : "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          }
        />

        {/* Opaque name and role block */}
        <h3
          className={`font-sans font-medium text-text leading-snug mb-1.5 break-words ${
            isCoordinator ? "text-lg sm:text-xl" : "text-base sm:text-lg"
          }`}
        >
          {person.name}
        </h3>

        <p className="font-mono text-xs text-muted lowercase tracking-wider leading-relaxed break-words">
          {person.role}
        </p>
      </div>

      {hasLinks ? (
        <div
          className={`pt-3 border-t border-line/60 flex flex-wrap items-center gap-x-4 gap-y-2 ${
            isCoordinator ? "mt-5" : "mt-4"
          }`}
        >
          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn profile of ${person.name}`}
              className="inline-flex items-center gap-1 font-mono text-xs lowercase text-muted hover:text-text transition-colors"
            >
              <span>linkedin</span>
              <ArrowIcon className="w-3 h-3" />
            </a>
          ) : null}

          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub profile of ${person.name}`}
              className="inline-flex items-center gap-1 font-mono text-xs lowercase text-muted hover:text-text transition-colors"
            >
              <span>github</span>
              <ArrowIcon className="w-3 h-3" />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
