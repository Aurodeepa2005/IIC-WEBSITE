"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, SITE_CONFIG } from "@/content/site";
import ArrowIcon from "@/components/common/ArrowIcon";
import Wordmark from "@/components/layout/Wordmark";

/**
 * Checks whether a navigation link matches the current route pathname.
 */
function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Global site navigation bar matching Reference 09 aesthetics.
 * Transparent at rest, transitions to a subtle dark blur on scroll.
 * Includes a full-screen keyboard-accessible drawer for phones and small tablets.
 */
export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  // Track vertical scroll to reveal subtle dark blur header background
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu automatically when navigating to a new route
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const closeMenu = useCallback((restoreFocus: boolean = true) => {
    setIsMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        menuButtonRef.current?.focus();
      });
    }
  }, []);

  // Lock body scroll, handle Esc key, and trap keyboard focus while mobile menu is open
  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key === "Tab" && menuContainerRef.current) {
        const focusable = menuContainerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === firstElement ||
            !menuContainerRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (
            document.activeElement === lastElement ||
            !menuContainerRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen, closeMenu]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          isScrolled
            ? "bg-background/85 backdrop-blur-md border-b border-line"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Shared two-line Wordmark */}
          <Wordmark variant="navbar" />

          {/* Right (Desktop): Evenly spaced lowercase mono links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_LINKS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative font-mono text-xs lowercase tracking-wider py-1 transition-colors ${
                    active ? "text-text" : "text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-text"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right (Phones & small tablets): Clean menu trigger */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center gap-2 font-mono text-xs lowercase tracking-wider text-text border border-line bg-surface/60 px-2.5 sm:px-3.5 py-2 hover:border-line-bright transition-colors shrink-0"
          >
            <span>menu</span>
            <svg
              width="14"
              height="10"
              viewBox="0 0 14 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              aria-hidden="true"
            >
              <line x1="0" y1="2" x2="14" y2="2" />
              <line x1="0" y1="8" x2="14" y2="8" />
            </svg>
          </button>
        </div>
      </header>

      {/* Full-screen navigation menu for phones and small tablets */}
      {isMenuOpen ? (
        <div
          id="mobile-navigation-drawer"
          ref={menuContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 bg-background text-text flex flex-col justify-between px-4 sm:px-6 py-4 sm:py-5 lg:hidden"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between min-h-[32px]">
            <Wordmark variant="navbar" onClick={() => setIsMenuOpen(false)} />

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => closeMenu(true)}
              aria-label="Close navigation menu"
              className="inline-flex items-center gap-2 font-mono text-xs lowercase tracking-wider text-text border border-line bg-surface px-2.5 sm:px-3.5 py-2 hover:border-line-bright transition-colors shrink-0"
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

          {/* Drawer Navigation Links */}
          <nav aria-label="Mobile navigation" className="my-auto py-8">
            <ul className="space-y-4 sm:space-y-5">
              {NAV_LINKS.map((item) => {
                const active = isRouteActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`group inline-flex items-center gap-4 font-mono text-xl sm:text-2xl lowercase tracking-wider py-1 transition-colors ${
                        active ? "text-text" : "text-muted hover:text-text"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                          active ? "bg-text opacity-100" : "bg-muted opacity-0 group-hover:opacity-60"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Drawer Footer Detail */}
          <div className="pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-2 font-mono text-xs lowercase text-muted hover:text-text transition-colors"
            >
              <span>{SITE_CONFIG.email}</span>
              <ArrowIcon direction="up-right" className="w-3.5 h-3.5" />
            </a>
            <span className="font-mono text-xs text-muted lowercase">
              {SITE_CONFIG.tagline.toLowerCase()}
            </span>
          </div>
        </div>
      ) : null}
    </>
  );
}
