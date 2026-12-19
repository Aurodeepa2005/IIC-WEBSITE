"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MediaCoverage } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";
import Reveal from "@/components/common/Reveal";

interface MediaArchiveProps {
  items: MediaCoverage[];
}

/**
 * Newspaper-clipping archive wall (CSS columns masonry) paired with a custom,
 * keyboard-accessible lightbox supporting full-resolution zoom for Odia/regional
 * print clippings, scroll lock, focus trapping, and arrow-key navigation.
 */
export default function MediaArchive({ items }: MediaArchiveProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lightboxImgError, setLightboxImgError] = useState(false);

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastOpenedIndexRef = useRef<number | null>(null);

  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  const openLightbox = (index: number) => {
    lastOpenedIndexRef.current = index;
    setIsZoomed(false);
    setLightboxImgError(false);
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => {
    const returnIdx = lastOpenedIndexRef.current;
    setActiveIndex(null);
    setIsZoomed(false);
    setLightboxImgError(false);

    if (returnIdx !== null) {
      requestAnimationFrame(() => {
        tileRefs.current[returnIdx]?.focus();
      });
    }
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return prev;
      return (prev - 1 + items.length) % items.length;
    });
    setIsZoomed(false);
    setLightboxImgError(false);
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return prev;
      return (prev + 1) % items.length;
    });
    setIsZoomed(false);
    setLightboxImgError(false);
  }, [items.length]);

  // Lock page scroll, trap focus, and handle Esc + Left/Right arrows while lightbox is open
  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === firstEl ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            lastEl.focus();
          }
        } else {
          if (
            document.activeElement === lastEl ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            firstEl.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrevious]);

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
                  ref={(el) => {
                    tileRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => openLightbox(index)}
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

      {/* Hand-built keyboard-accessible lightbox portaled to body (full screen on phones, pinch-zoom preserved) */}
      {activeItem && activeIndex !== null && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="fixed inset-0 z-[60] bg-background/95 p-0 sm:p-6 md:p-10 flex items-center justify-center"
            >
              {/* Backdrop click outside card closes on larger screens */}
              <div
                aria-hidden="true"
                onClick={closeLightbox}
                className="hidden sm:block fixed inset-0"
              />

              <div className="relative z-10 w-full h-full sm:max-w-6xl sm:max-h-[92vh] bg-surface border-0 sm:border border-line flex flex-col overflow-hidden">
                {/* Lightbox Header & Controls */}
                <div className="px-4 sm:px-6 py-3 border-b border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 shrink-0 bg-surface">
                  <span className="font-mono text-xs text-muted lowercase tracking-wider whitespace-nowrap shrink-0">
                    {`// clipping ${String(activeIndex + 1).padStart(2, "0")}`}
                  </span>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {items.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={showPrevious}
                          aria-label="Previous clipping"
                          className="font-mono text-xs lowercase whitespace-nowrap text-muted hover:text-text border border-line bg-background px-2.5 py-1.5 hover:border-line-bright transition-colors"
                        >
                          prev
                        </button>
                        <button
                          type="button"
                          onClick={showNext}
                          aria-label="Next clipping"
                          className="font-mono text-xs lowercase whitespace-nowrap text-muted hover:text-text border border-line bg-background px-2.5 py-1.5 hover:border-line-bright transition-colors"
                        >
                          next
                        </button>
                      </>
                    ) : null}

                    {!lightboxImgError && activeItem.image_path ? (
                      <button
                        type="button"
                        onClick={() => setIsZoomed((z) => !z)}
                        aria-pressed={isZoomed}
                        className="font-mono text-xs lowercase whitespace-nowrap text-text border border-line bg-background px-3 py-1.5 hover:border-line-bright transition-colors"
                      >
                        {isZoomed ? "fit screen" : "full size"}
                      </button>
                    ) : null}

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={closeLightbox}
                      aria-label="Close clipping viewer"
                      className="inline-flex items-center gap-2 font-mono text-xs lowercase whitespace-nowrap text-text border border-line bg-background px-3 py-1.5 hover:border-line-bright transition-colors"
                    >
                      <span>close</span>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        aria-hidden="true"
                      >
                        <line x1="2" y1="2" x2="10" y2="10" />
                        <line x1="10" y1="2" x2="2" y2="10" />
                      </svg>
                    </button>
                  </div>
                </div>

            {/* Lightbox Content: Scrollable Clipping Viewer + Summary Sidebar */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
              {/* Clipping Canvas */}
              <div
                className={`flex-1 min-h-0 bg-background overflow-auto flex ${
                  isZoomed
                    ? "items-start justify-start p-4"
                    : "items-center justify-center p-4 sm:p-6"
                }`}
              >
                {!activeItem.image_path || lightboxImgError ? (
                  <div
                    role="img"
                    aria-label={`${activeItem.title} newspaper clipping`}
                    className="w-full max-w-md aspect-[16/9] border border-line bg-disc/70 relative flex items-center justify-center"
                  >
                    <span className="bg-surface border border-line px-3 py-1 font-mono text-xs text-muted lowercase">
                      clipping unavailable
                    </span>
                  </div>
                ) : (
                  /* Native img preserves full intrinsic resolution & mobile pinch-zoom */
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeItem.image_path}
                    alt={`${activeItem.title} newspaper clipping`}
                    onClick={() => setIsZoomed((z) => !z)}
                    onError={() => setLightboxImgError(true)}
                    className={
                      isZoomed
                        ? "max-w-none w-auto h-auto block cursor-zoom-out"
                        : "max-w-full max-h-full w-auto h-auto object-contain block cursor-zoom-in border border-line"
                    }
                  />
                )}
              </div>

              {/* Title & Full English Summary */}
              <aside className="lg:w-80 xl:w-96 shrink-0 border-t lg:border-t-0 lg:border-l border-line bg-surface p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-6">
                <div>
                  <p className="font-mono text-xs text-muted lowercase tracking-wider mb-3">
                    {"// press summary"}
                  </p>
                  <h2
                    id={titleId}
                    className="font-sans font-medium text-lg md:text-xl text-text leading-snug mb-4"
                  >
                    {activeItem.title}
                  </h2>
                  <p className="font-sans font-normal text-base text-muted leading-relaxed">
                    {activeItem.description}
                  </p>
                </div>

                <p className="font-mono text-xs text-muted lowercase pt-4 border-t border-line">
                  esc to close • left/right to navigate
                </p>
              </aside>
            </div>
          </div>
        </div>,
            document.body
          )
        : null}
    </>
  );
}
