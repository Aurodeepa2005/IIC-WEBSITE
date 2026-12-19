import React from "react";
import Link from "next/link";
import Container from "@/components/common/Container";
import Reveal from "@/components/common/Reveal";
import { CLOSING_CONTENT } from "@/content/home";

/**
 * Home Page Stage 4: Closing callout above the global Footer.
 * Displays an Urbanist Light heading ('collaborate with us'), draft invitation
 * line, and solid white pill CTA linking to /contact.
 */
export default function HomeClosing() {
  const { heading, promptLine, action } = CLOSING_CONTENT;

  return (
    <section
      aria-labelledby="closing-heading"
      className="border-t border-line bg-background py-24 md:py-32"
    >
      <Container>
        <Reveal>
          <div className="max-w-2xl space-y-6">
            <h2
              id="closing-heading"
              className="font-sans font-light text-3xl md:text-5xl tracking-wider text-text lowercase leading-tight"
            >
              {heading}
            </h2>

            <p className="font-sans font-normal text-base md:text-lg text-muted leading-relaxed">
              {promptLine}
            </p>

            <div className="pt-2">
              <Link
                href={action.href}
                className="inline-block bg-text text-background font-sans font-medium text-sm px-6 py-2.5 rounded-full hover:bg-white transition-colors shadow-glow"
              >
                {action.label}
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
