import React from "react";
import { Achievement } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";
import ArrowIcon from "@/components/common/ArrowIcon";

interface AchievementRowProps {
  achievement: Achievement;
  index: number;
  onImageClick?: () => void;
}

/**
 * Single row in the numbered Achievements log.
 * Displays a monospace '// 01' index, Urbanist Medium title, Urbanist Regular
 * description, and an optional 4:3 thumbnail stacked below on phones or beside on desktop.
 * Clicking the thumbnail opens the uncropped photo and description in a lightbox.
 */
export default function AchievementRow({
  achievement,
  index,
  onImageClick,
}: AchievementRowProps) {
  const rowNumber = String(index + 1).padStart(2, "0");
  const hasImage = Boolean(
    achievement.image_path && achievement.image_path.trim().length > 0
  );

  const imageFrame = (
    <SafeImage
      src={achievement.image_path}
      alt={`${achievement.title} achievement image`}
      aspectClass="aspect-[4/3]"
      showCornerBrackets
      placeholderLabel="image unavailable"
      imgClassName={
        onImageClick
          ? "object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          : "object-cover"
      }
      sizes="(max-width: 768px) 260px, 25vw"
    />
  );

  return (
    <article className="py-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
      {/* Left monospace log index */}
      <div className="md:col-span-2 lg:col-span-1 pt-1">
        <span className="font-mono text-xs md:text-sm text-muted lowercase tracking-wider">
          {`// ${rowNumber}`}
        </span>
      </div>

      {/* Main content (expands cleanly when no image is present) */}
      <div
        className={
          hasImage
            ? "md:col-span-7 lg:col-span-8 max-w-3xl"
            : "md:col-span-10 lg:col-span-11 max-w-3xl"
        }
      >
        <h2 className="font-sans font-medium text-xl md:text-2xl text-text leading-snug mb-3">
          {achievement.title}
        </h2>

        <p className="font-sans font-normal text-base text-muted leading-relaxed">
          {achievement.description}
        </p>
      </div>

      {/* Optional 4:3 image (clickable to view uncropped photo + description) */}
      {hasImage ? (
        <div className="md:col-span-3 w-full max-w-[260px] md:max-w-none">
          {onImageClick ? (
            <button
              type="button"
              onClick={onImageClick}
              aria-label={`View full photo and description: ${achievement.title}`}
              className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-4 [&_[class*='corner-bracket']]:transition-colors group-hover:[&_[class*='corner-bracket']]:border-white"
            >
              {imageFrame}
              <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-muted group-hover:text-text group-focus-visible:text-text transition-colors lowercase tracking-wider">
                <span>view full</span>
                <ArrowIcon
                  direction="up-right"
                  className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
            </button>
          ) : (
            imageFrame
          )}
        </div>
      ) : null}
    </article>
  );
}
