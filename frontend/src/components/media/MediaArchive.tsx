"use client";

import React, { useMemo, useState } from "react";
import { MediaCoverage } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";
import Reveal from "@/components/common/Reveal";
import ImageLightbox, { LightboxItem } from "@/components/common/ImageLightbox";

interface MediaArchiveProps {
  items: MediaCoverage[];
}

/**
 * Newspaper-clipping archive wall (CSS columns masonry) paired with the shared
 * keyboard-accessible ImageLightbox for full-resolution reading of print clippings.
 */
export default function MediaArchive({ items }: MediaArchiveProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const lightboxItems: LightboxItem[] = useMemo(
    () =>
      items.map((item, index) => ({
        id: item.id,
        monoLabel: `// clipping ${String(index + 1).padStart(2, "0")}`,
        title: item.title,
        description: item.description,
        imagePath: item.image_path,
        imageAlt: `${item.title} newspaper clipping`,
      })),
    [items]
  );

  return (
    <>
      {/* Masonry archive wall */}
      <div className="columns-1 md:columns-2 lg:columns-3 gap-8">
        {items.map((item, index) => {
          const clippingNumber = String(index + 1).padStart(2, "0");

          return (
            <div key={item.id} className="break-inside-avoid mb-8">
              <Reveal delay={(index % 3) * 80}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Open clipping ${clippingNumber}: ${item.title}`}
                  className="group w-full text-left border border-line bg-surface p-5 md:p-6 relative flex flex-col hover:border-line-bright focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-4 transition-colors cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="corner-bracket-tl transition-colors group-hover:border-white group-focus-visible:border-white"
                  />
                  <span
                    aria-hidden="true"
                    className="corner-bracket-tr transition-colors group-hover:border-white group-focus-visible:border-white"
                  />
                  <span
                    aria-hidden="true"
                    className="corner-bracket-bl transition-colors group-hover:border-white group-focus-visible:border-white"
                  />
                  <span
                    aria-hidden="true"
                    className="corner-bracket-br transition-colors group-hover:border-white group-focus-visible:border-white"
                  />

                  {/* Natural-aspect uncropped clipping preview (lazy loaded) */}
                  <SafeImage
                    src={item.image_path}
                    alt={`${item.title} newspaper clipping`}
                    natural
                    className="mb-5 w-full"
                    imgClassName="block"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    placeholderLabel="clipping unavailable"
                  />

                  {/* Lowercase mono clipping label */}
                  <p className="font-mono text-xs text-muted lowercase tracking-wider mb-2.5">
                    {`// clipping ${clippingNumber}`}
                  </p>

                  {/* Title */}
                  <h2 className="font-sans font-medium text-lg text-text leading-snug mb-2.5 group-hover:text-white transition-colors">
                    {item.title}
                  </h2>

                  {/* Short English summary clamped strictly to 2 lines */}
                  <p className="font-sans font-normal text-base text-muted leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </button>
              </Reveal>
            </div>
          );
        })}
      </div>

      <ImageLightbox
        items={lightboxItems}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        summaryHeading="// press summary"
        unavailableLabel="clipping unavailable"
        viewerNoun="clipping"
      />
    </>
  );
}
