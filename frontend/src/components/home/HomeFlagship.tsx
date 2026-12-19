"use client";

import React, { useRef } from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import Reveal from "@/components/common/Reveal";
import { FLAGSHIP_CONTENT } from "@/content/home";

const VSLV_ARC_PATH = "M 32 292 Q 190 56 468 52";

/**
 * Home Page Stage 2: Flagship VSLV section.
 * Left column displays '// flagship', 'VSLV' (h2), and three verified statements
 * from CLUB FACTS. Right column renders an inline SVG launch-trajectory arc that
 * draws itself as the section scrolls into view via LazyMotion (domAnimation),
 * carrying one ignition-orange (#FF6A2B) travelling dot.
 * Respects prefers-reduced-motion with a completely static arc and endpoint dot.
 */
export default function HomeFlagship() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "start 0.35"],
  });

  const drawProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="flagship-heading"
      className="border-t border-line bg-background py-24 md:py-32"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Flagship VSLV identity & 3 factual statements */}
          <div className="lg:col-span-6 space-y-8">
            <Reveal>
              <SectionHeading
                as="h2"
                monoLabel={FLAGSHIP_CONTENT.monoLabel}
                title={FLAGSHIP_CONTENT.heading}
              />
            </Reveal>

            <ul className="divide-y divide-line border-t border-b border-line">
              {FLAGSHIP_CONTENT.statements.map((statement, idx) => (
                <li key={statement} className="py-5">
                  <Reveal delay={idx * 90}>
                    <p className="font-sans font-normal text-base md:text-lg text-text leading-relaxed">
                      {statement}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Scroll-linked SVG trajectory arc + ignition-orange travelling dot */}
          <div className="lg:col-span-6">
            <div
              aria-hidden="true"
              className="relative border border-line bg-surface/50 p-4 sm:p-6"
            >
              <div className="corner-bracket-tl" />
              <div className="corner-bracket-tr" />
              <div className="corner-bracket-bl" />
              <div className="corner-bracket-br" />

              <LazyMotion features={domAnimation}>
                <svg
                  viewBox="0 0 500 330"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-auto block"
                >
                  {/* Baseline datum & minimal apogee axis hairlines */}
                  <line
                    x1="32"
                    y1="292"
                    x2="468"
                    y2="292"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />
                  <line
                    x1="468"
                    y1="52"
                    x2="468"
                    y2="292"
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="1"
                    strokeDasharray="2 5"
                  />

                  {/* Launch origin anchor cross */}
                  <circle
                    cx="32"
                    cy="292"
                    r="2.5"
                    stroke="rgba(242, 240, 235, 0.45)"
                    strokeWidth="1"
                  />

                  {/* Faint ghost guide path */}
                  <path
                    d={VSLV_ARC_PATH}
                    stroke="rgba(242, 240, 235, 0.12)"
                    strokeWidth="1"
                  />

                  {/* Scroll-linked drawn trajectory arc (static under reduced motion) */}
                  {prefersReducedMotion ? (
                    <path
                      d={VSLV_ARC_PATH}
                      stroke="rgba(242, 240, 235, 0.65)"
                      strokeWidth="1.25"
                    />
                  ) : (
                    <m.path
                      d={VSLV_ARC_PATH}
                      stroke="rgba(242, 240, 235, 0.65)"
                      strokeWidth="1.25"
                      style={{ pathLength: drawProgress }}
                    />
                  )}

                  {/* Single ignition-orange dot (#FF6A2B) travelling along arc */}
                  {prefersReducedMotion ? (
                    <g>
                      <circle cx="468" cy="52" r="7" fill="rgba(255, 106, 43, 0.22)" />
                      <circle cx="468" cy="52" r="3.2" fill="#FF6A2B" />
                    </g>
                  ) : (
                    <g>
                      <circle r="7" fill="rgba(255, 106, 43, 0.22)">
                        <animateMotion
                          dur="8s"
                          repeatCount="indefinite"
                          path={VSLV_ARC_PATH}
                        />
                      </circle>
                      <circle r="3.2" fill="#FF6A2B">
                        <animateMotion
                          dur="8s"
                          repeatCount="indefinite"
                          path={VSLV_ARC_PATH}
                        />
                      </circle>
                    </g>
                  )}
                </svg>
              </LazyMotion>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
