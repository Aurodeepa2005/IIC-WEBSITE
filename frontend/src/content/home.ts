/**
 * Static content for the Home page (Stage 1: Hero, Stage 2: Flagship VSLV).
 * Strictly aligned with CLUB FACTS in PROJECT_BRIEF.md.
 */
export const HERO_CONTENT = {
  clubName: "IDEA INNOVATION CELL",
  headline: "MAKE. BREAK. CREATE.",
  subtitle: "VSSUT, Burla, Odisha",
  taglineLine: "A student rocketry and innovation club.",
  primaryAction: {
    label: "explore projects",
    href: "/projects",
  },
  secondaryAction: {
    label: "about the cell",
    href: "/about",
  },
} as const;

export const FLAGSHIP_CONTENT = {
  monoLabel: "// flagship",
  heading: "VSLV",
  statements: [
    "India's first student-built indigenous sounding rocket.",
    "Asia's first multipurpose student rocketry mission.",
    "Built to monitor silt deposit levels in the Hirakud Dam.",
  ],
  // Set via user-supplied VSLV photograph if added later in a bracket-cornered frame
  imagePath: null as string | null,
} as const;

export const WHAT_WE_BUILD_CONTENT = {
  monoLabel: "// what we build",
  areas: [
    "aerospace",
    "agriculture",
    "cybersecurity",
    "healthcare",
    "ar-vr",
  ],
  action: {
    label: "see all projects",
    href: "/projects",
  },
} as const;

export const CLOSING_CONTENT = {
  heading: "collaborate with us",
  // Draft prompt line flagged for user approval
  promptLine: "Have an idea or want to work with the cell?",
  action: {
    label: "get in touch",
    href: "/contact",
  },
} as const;
