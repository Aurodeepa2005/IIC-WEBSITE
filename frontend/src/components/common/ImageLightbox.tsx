"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface LightboxItem {
  id: string | number;
  monoLabel: string;
  title: string;
  description: string;
  imagePath: string | null;
  imageAlt: string;
}

interface ImageLightboxProps {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  summaryHeading: string;
  unavailableLabel?: string;
  viewerNoun?: string;
}

/**
 * Shared, keyboard-accessible fullscreen/modal lightbox for viewing uncropped images
 * alongside their full title and description. Supports scroll locking, Esc/Arrow
 * navigation, focus trapping, focus restoration, and full-resolution zoom toggle.
 */
export default function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  summaryHeading,
  unavailableLabel = "image unavailable",
  viewerNoun = "image",
}: ImageLightboxProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [imgError, setImgError] = useState(false);

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  const handleClose = useCallback(() => {
    setIsZoomed(false);
    setImgError(false);
    onClose();

    const trigger = previousFocusRef.current;
    previousFocusRef.current = null;
    if (trigger && typeof trigger.focus === "function") {
      requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, [onClose]);

  const showPrevious = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setIsZoomed(false);
    setImgError(false);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const showNext = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setIsZoomed(false);
    setImgError(false);
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  // Reset zoom/error state when active image changes externally
  useEffect(() => {
    setIsZoomed(false);
    setImgError(false);
  }, [activeIndex]);

  // Capture focus origin, lock scroll, trap Tab focus, and handle Esc/Arrow keys
  useEffect(() => {
    if (activeIndex === null) return;

    if (!previousFocusRef.current && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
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
        } else if (
          document.activeElement === lastEl ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, handleClose, showNext, showPrevious]);

  if (!activeItem || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[60] bg-background/95 p-0 sm:p-6 md:p-10 flex items-center justify-center"
    >
      {/* Backdrop click outside card closes on tablet/desktop */}
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="hidden sm:block fixed inset-0"
      />

      <div className="relative z-10 w-full h-full sm:max-w-6xl sm:max-h-[92vh] bg-surface border-0 sm:border border-line flex flex-col overflow-hidden">
        {/* Lightbox Header & Controls */}
        <div className="px-4 sm:px-6 py-3 border-b border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 shrink-0 bg-surface">
          <span className="font-mono text-xs text-muted lowercase tracking-wider whitespace-nowrap shrink-0">
            {activeItem.monoLabel}
          </span>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {items.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label={`Previous ${viewerNoun}`}
                  className="font-mono text-xs lowercase whitespace-nowrap text-muted hover:text-text border border-line bg-background px-2.5 py-1.5 hover:border-line-bright transition-colors"
                >
                  prev
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label={`Next ${viewerNoun}`}
                  className="font-mono text-xs lowercase whitespace-nowrap text-muted hover:text-text border border-line bg-background px-2.5 py-1.5 hover:border-line-bright transition-colors"
                >
                  next
                </button>
              </>
            ) : null}

            {!imgError && activeItem.imagePath ? (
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
              onClick={handleClose}
              aria-label={`Close ${viewerNoun} viewer`}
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

        {/* Scrollable Full Image Canvas + Description Sidebar */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          <div
            className={`flex-1 min-h-0 bg-background overflow-auto flex ${
              isZoomed
                ? "items-start justify-start p-4"
                : "items-center justify-center p-4 sm:p-6"
            }`}
          >
            {!activeItem.imagePath || imgError ? (
              <div
                role="img"
                aria-label={activeItem.imageAlt}
                className="w-full max-w-md aspect-[16/9] border border-line bg-disc/70 relative flex items-center justify-center"
              >
                <span className="bg-surface border border-line px-3 py-1 font-mono text-xs text-muted lowercase">
                  {unavailableLabel}
                </span>
              </div>
            ) : (
              /* Native img preserves uncropped aspect ratio, full resolution & mobile pinch-zoom */
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeItem.imagePath}
                alt={activeItem.imageAlt}
                onClick={() => setIsZoomed((z) => !z)}
                onError={() => setImgError(true)}
                className={
                  isZoomed
                    ? "max-w-none w-auto h-auto block cursor-zoom-out"
                    : "max-w-full max-h-full w-auto h-auto object-contain block cursor-zoom-in border border-line"
                }
              />
            )}
          </div>

          <aside className="lg:w-80 xl:w-96 shrink-0 border-t lg:border-t-0 lg:border-l border-line bg-surface p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-6">
            <div>
              <p className="font-mono text-xs text-muted lowercase tracking-wider mb-3">
                {summaryHeading}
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
  );
}
