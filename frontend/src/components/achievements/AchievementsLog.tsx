"use client";

import React, { useMemo, useState } from "react";
import { Achievement } from "@/lib/api";
import Reveal from "@/components/common/Reveal";
import AchievementRow from "@/components/achievements/AchievementRow";
import ImageLightbox, { LightboxItem } from "@/components/common/ImageLightbox";

interface AchievementsLogProps {
  achievements: Achievement[];
}

/**
 * Interactive numbered Achievements log.
 * Rows with photos can be clicked to open the uncropped full-resolution
 * photo alongside the achievement title and full description in ImageLightbox.
 */
export default function AchievementsLog({ achievements }: AchievementsLogProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  // Index only achievements that have a non-empty image_path so prev/next cycles photos cleanly
  const { lightboxItems, rowToLightboxIndex } = useMemo(() => {
    const items: LightboxItem[] = [];
    const indexMap = new Map<number, number>();

    achievements.forEach((item, rowIndex) => {
      const hasImage = Boolean(
        item.image_path && item.image_path.trim().length > 0
      );
      if (!hasImage) return;

      const rowNumber = String(rowIndex + 1).padStart(2, "0");
      indexMap.set(item.id, items.length);
      items.push({
        id: item.id,
        monoLabel: `// ${rowNumber}`,
        title: item.title,
        description: item.description,
        imagePath: item.image_path,
        imageAlt: `${item.title} achievement image`,
      });
    });

    return { lightboxItems: items, rowToLightboxIndex: indexMap };
  }, [achievements]);

  return (
    <>
      <ol className="divide-y divide-line border-t border-b border-line">
        {achievements.map((item, index) => {
          const lbIndex = rowToLightboxIndex.get(item.id);
          return (
            <li key={item.id}>
              <Reveal delay={(index % 4) * 70}>
                <AchievementRow
                  achievement={item}
                  index={index}
                  onImageClick={
                    lbIndex !== undefined
                      ? () => setActivePhotoIndex(lbIndex)
                      : undefined
                  }
                />
              </Reveal>
            </li>
          );
        })}
      </ol>

      <ImageLightbox
        items={lightboxItems}
        activeIndex={activePhotoIndex}
        onClose={() => setActivePhotoIndex(null)}
        onChangeIndex={setActivePhotoIndex}
        summaryHeading="// achievement"
        unavailableLabel="image unavailable"
        viewerNoun="achievement photo"
      />
    </>
  );
}
