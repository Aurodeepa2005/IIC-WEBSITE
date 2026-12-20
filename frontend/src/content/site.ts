export interface NavLinkItem {
  label: string;
  href: string;
  title: string;
}

export interface SocialLinkItem {
  label: string;
  href: string;
}

/**
 * Global site configuration, wordmark settings, navigation routes, and club contact/social details.
 * Keep verified club facts and external URLs centralized here.
 */
export const SITE_CONFIG = {
  wordmark: "Idea Innovation Cell",
  /**
   * Optional path to SVG mark in public/images/brand/iic-logo.svg.
   * Set to null to render the plain text wordmark alone.
   */
  brandLogoPath: "/images/brand/iic-logo.svg" as string | null,
  tagline: "MAKE. BREAK. CREATE.",
  clubLine:
    "Idea Innovation Cell, Veer Surendra Sai University of Technology (VSSUT), Burla, Odisha: a student rocketry and innovation club.",
  email: "iic@vssut.ac.in",
} as const;

/**
 * Primary navigation links rendered in lowercase monospace across the navbar and footer.
 */
export const NAV_LINKS: NavLinkItem[] = [
  { label: "home", href: "/", title: "Home" },
  { label: "about", href: "/about", title: "About Us" },
  { label: "projects", href: "/projects", title: "Projects" },
  { label: "events", href: "/events", title: "Events" },
  { label: "achievements", href: "/achievements", title: "Achievements" },
  { label: "media", href: "/media-coverage", title: "Media Coverage" },
  { label: "team", href: "/team", title: "Team" },
  { label: "contact", href: "/contact", title: "Contact Us" },
];

/**
 * Official social channels (Facebook, Instagram, LinkedIn, YouTube).
 */
export const SOCIAL_LINKS: SocialLinkItem[] = [
  { label: "Facebook", href: "https://m.facebook.com/ideaclubvssut/" },
  {
    label: "Instagram",
    href: "https://www.instagram.com/idea_labs_vssut_burla/",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/idea-and-innovation-cell/",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@ideaandinnovationcellvssut2288",
  },
];
