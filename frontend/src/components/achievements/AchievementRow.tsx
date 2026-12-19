import React from "react";
import { Achievement } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";

interface AchievementRowProps {
  achievement: Achievement;
  index: number;
}

/**
 * Single row in the numbered Achievements log.
 * Displays a monospace '// 01' index, Urbanist Medium title, Urbanist Regular
 * description, and an optional 4:3 image stacked below on phones or beside on desktop.
 * When image_path is null, text spans the remaining columns without leaving empty gaps.
 */
export default function AchievementRow({
  achievement,
  index,
}: AchievementRowProps) {
  const rowNumber = String(index + 1).padStart(2, "0");
  const hasImage = Boolean(
    achievement.image_path && achievement.image_path.trim().length > 0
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

      {/* Optional 4:3 image (only rendered when image_path exists) */}
      {hasImage ? (
        <div className="md:col-span-3 w-full max-w-[260px] md:max-w-none">
          <SafeImage
            src={achievement.image_path}
            alt={`${achievement.title} achievement image`}
            aspectClass="aspect-[4/3]"
            showCornerBrackets
            placeholderLabel="image unavailable"
            imgClassName="object-cover"
            sizes="(max-width: 768px) 260px, 25vw"
          />
        </div>
      ) : null}
    </article>
  );
}
