"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  aspectClass?: string;
  /** When true, renders at the image's natural uncropped aspect ratio (full width, height auto). */
  natural?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  showCornerBrackets?: boolean;
  placeholderLabel?: string;
}

/**
 * Wrapper around next/image that automatically falls back to a mission-control
 * dark-grey technical placeholder whenever image_path is null or fails to load.
 */
export default function SafeImage({
  src,
  alt,
  aspectClass = "aspect-video",
  natural = false,
  className = "",
  imgClassName = "object-cover",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  showCornerBrackets = false,
  placeholderLabel = "no visual asset",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showPlaceholder = !src || src.trim() === "" || hasError;
  const containerAspectClass = natural && !showPlaceholder ? "" : natural ? "aspect-[3/4]" : aspectClass;

  return (
    <div
      className={`relative border border-line bg-disc/60 ${containerAspectClass} ${className}`}
    >
      {showCornerBrackets ? (
        <>
          <div className="corner-bracket-tl z-10" />
          <div className="corner-bracket-tr z-10" />
          <div className="corner-bracket-bl z-10" />
          <div className="corner-bracket-br z-10" />
        </>
      ) : null}

      <div
        className={
          natural && !showPlaceholder
            ? "relative overflow-hidden"
            : "relative w-full h-full overflow-hidden"
        }
      >
        {showPlaceholder ? (
          <div
            className="absolute inset-0 flex items-center justify-center bg-disc/70 text-line"
            role="img"
            aria-label={alt || placeholderLabel}
          >
            {/* Thin 1px cross lines matching dark placeholder vocabulary */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="0"
                x2="100"
                y2="100"
                stroke="currentColor"
                strokeWidth="0.6"
              />
              <line
                x1="100"
                y1="0"
                x2="0"
                y2="100"
                stroke="currentColor"
                strokeWidth="0.6"
              />
            </svg>

            <span className="relative z-10 bg-surface border border-line px-3 py-1 font-mono text-xs text-muted lowercase">
              {placeholderLabel}
            </span>
          </div>
        ) : natural ? (
          <Image
            src={src}
            alt={alt}
            width={800}
            height={600}
            sizes={sizes}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            className={`w-full h-auto block ${imgClassName}`}
            onError={() => setHasError(true)}
          />
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            className={imgClassName}
            onError={() => setHasError(true)}
          />
        )}
      </div>
    </div>
  );
}
