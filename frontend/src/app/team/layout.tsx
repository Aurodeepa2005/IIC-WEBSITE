import React from "react";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CrewConstellation from "@/components/effects/CrewConstellation";
import { TEAM_CONTENT } from "@/content/team";

/**
 * Persistent layout shared across /team, /team/[batch], and /team/others.
 * Keeps the h1 ('Team'), static intro, and CrewConstellation background mounted
 * so switching years never redraws the constellation.
 */
export default function TeamLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen">
      {/* Persistent decorative constellation mounted once across batch transitions */}
      <CrewConstellation />

      <div className="relative z-10 pt-28 md:pt-36 pb-24 lg:pb-32">
        <Container className="space-y-12 md:space-y-14">
          <header className="max-w-2xl bg-background">
            <SectionHeading
              as="h1"
              monoLabel={TEAM_CONTENT.monoLabel}
              title={TEAM_CONTENT.heading}
              subtitle={TEAM_CONTENT.intro}
            />
          </header>

          {children}
        </Container>
      </div>
    </div>
  );
}
