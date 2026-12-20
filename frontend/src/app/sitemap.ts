import type { MetadataRoute } from "next";
import { getTeam } from "@/lib/api";
import { getTeamBatches } from "@/lib/team";

/**
 * Generates /sitemap.xml for all primary routes and discovered team batches.
 * Falls back cleanly to core routes if the backend is unavailable during build.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const coreRoutes = [
    "",
    "/about",
    "/projects",
    "/events",
    "/achievements",
    "/media-coverage",
    "/team",
    "/contact",
  ];

  const entries: MetadataRoute.Sitemap = coreRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" ? "monthly" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  try {
    const roster = await getTeam();
    const batches = getTeamBatches(roster);
    for (const batch of batches) {
      entries.push({
        url: `${baseUrl}/team/${encodeURIComponent(batch.slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // Backend unavailable; omit dynamic batch routes silently
  }

  return entries;
}
