import React from "react";

interface SectionHeadingProps {
  monoLabel: string;
  title: string;
  subtitle?: string;
  as?: "h1" | "h2";
  className?: string;
}

/**
 * Editorial section heading pairing a lowercase IBM Plex Mono eyebrow label
 * with an uppercase Urbanist Light title and optional Urbanist Regular subtitle.
 */
export default function SectionHeading({
  monoLabel,
  title,
  subtitle,
  as: HeadingTag = "h2",
  className = "",
}: SectionHeadingProps) {
  const headingSizeClass =
    HeadingTag === "h1"
      ? "text-3xl md:text-5xl tracking-wider"
      : "text-2xl md:text-3xl tracking-wider";

  return (
    <div className={`space-y-4 ${className}`}>
      <p className="font-mono text-xs text-muted lowercase tracking-wider">
        {monoLabel}
      </p>

      <HeadingTag
        className={`font-sans font-light uppercase text-text leading-tight ${headingSizeClass}`}
      >
        {title}
      </HeadingTag>

      {subtitle ? (
        <p className="font-sans font-normal text-base text-muted leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
