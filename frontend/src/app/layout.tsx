import type { Metadata } from "next";
import { Urbanist, IBM_Plex_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-urbanist",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Idea Innovation Cell | VSSUT Burla",
    template: "%s | Idea Innovation Cell",
  },
  description:
    "MAKE. BREAK. CREATE. — Student rocketry and innovation club at Veer Surendra Sai University of Technology (VSSUT), Burla, Odisha.",
  openGraph: {
    type: "website",
    siteName: "Idea Innovation Cell",
    title: "Idea Innovation Cell | VSSUT Burla",
    description:
      "MAKE. BREAK. CREATE. — Student rocketry and innovation club at Veer Surendra Sai University of Technology (VSSUT), Burla, Odisha.",
    images: [
      {
        url: "/images/brand/og-image.png",
        width: 640,
        height: 640,
        alt: "Idea Innovation Cell, VSSUT Burla",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Idea Innovation Cell | VSSUT Burla",
    description:
      "MAKE. BREAK. CREATE. — Student rocketry and innovation club at VSSUT, Burla, Odisha.",
    images: ["/images/brand/og-image.png"],
  },
};

/**
 * Root application layout applying fonts, skip-to-content accessibility link,
 * global fixed navbar, main viewport region, and footer.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${urbanist.variable} ${ibmPlexMono.variable}`}>
      <body className="bg-background text-text font-sans font-normal text-base min-h-screen flex flex-col selection:bg-white/20 selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] bg-text text-background font-mono text-xs px-4 py-2"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
