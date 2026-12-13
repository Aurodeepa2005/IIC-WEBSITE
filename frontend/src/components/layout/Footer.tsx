import React from "react";
import Link from "next/link";
import { NAV_LINKS, SITE_CONFIG, SOCIAL_LINKS } from "@/content/site";
import ArrowIcon from "@/components/common/ArrowIcon";
import Wordmark from "@/components/layout/Wordmark";

/**
 * Global site footer displaying the shared Wordmark lockup, verified club line,
 * navigation routes, public contact email, and external social links (no GitHub, no phone numbers).
 */
export default function Footer() {
  return (
    <footer className="border-t border-line bg-background text-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Left: Shared Wordmark, club line (16px regular), public email */}
          <div className="md:col-span-5 space-y-5">
            <Wordmark variant="footer" />

            <p className="font-sans font-normal text-base text-muted leading-relaxed max-w-md">
              {SITE_CONFIG.clubLine}
            </p>

            <div>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-2 font-mono text-xs text-text hover:text-white transition-colors py-1"
              >
                <span>{SITE_CONFIG.email}</span>
                <ArrowIcon direction="up-right" className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Center: Page routes */}
          <div className="md:col-span-4 space-y-4">
            <p className="font-mono text-xs text-muted lowercase">
              {"// navigation"}
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-mono text-xs lowercase tracking-wider text-muted hover:text-text transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Social channels (Facebook, Instagram, LinkedIn, YouTube) */}
          <div className="md:col-span-3 space-y-4">
            <p className="font-mono text-xs text-muted lowercase">
              {"// channels"}
            </p>
            <ul className="space-y-2.5">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 font-mono text-xs text-muted hover:text-text transition-colors py-0.5"
                  >
                    <span>{social.label.toLowerCase()}</span>
                    <ArrowIcon
                      direction="up-right"
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Identity Bar */}
        <div className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted">
            {SITE_CONFIG.wordmark} — VSSUT, Burla, Odisha
          </p>
          <p className="font-mono text-xs text-muted tracking-widest">
            {SITE_CONFIG.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
