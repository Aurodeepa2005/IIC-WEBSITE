import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/content/site";

interface WordmarkProps {
  variant?: "navbar" | "footer";
  onClick?: () => void;
}

/**
 * Shared brand wordmark lockup rendered in both the Navbar and Footer.
 * Pairs the SVG logo mark with a vertically centered two-line lockup:
 *   Line 1: IDEA INNOVATION CELL (Urbanist Medium 500, uppercase, 0.14em tracking)
 *   Line 2: VSSUT BURLA (IBM Plex Mono, uppercase, 12px, 0.18em tracking, muted)
 * Below 380px viewport width, hides Line 2 so Line 1 remains unobstructed.
 */
export default function Wordmark({
  variant = "navbar",
  onClick,
}: WordmarkProps) {
  const lineOneSizeClass =
    variant === "navbar" ? "text-[15px]" : "text-[14px]";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Idea Innovation Cell, home"
      className="inline-flex items-center gap-2.5 sm:gap-3 text-text hover:text-white transition-colors shrink-0"
    >
      {SITE_CONFIG.brandLogoPath ? (
        <Image
          src={SITE_CONFIG.brandLogoPath}
          alt=""
          width={32}
          height={32}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm border border-line object-contain shrink-0"
          aria-hidden="true"
        />
      ) : null}

      <span className="flex flex-col justify-center leading-none">
        <span
          className={`font-sans font-medium uppercase tracking-[0.14em] text-text whitespace-nowrap ${lineOneSizeClass}`}
        >
          IDEA INNOVATION CELL
        </span>
        <span className="hidden min-[380px]:block font-mono uppercase text-[12px] tracking-[0.18em] text-muted mt-1 whitespace-nowrap">
          VSSUT BURLA
        </span>
      </span>
    </Link>
  );
}
