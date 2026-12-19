import { TeamMember } from "@/lib/api";

export interface TeamBatchGroup {
  slug: string;
  tabLabel: string;
  headingLabel: string;
  pageTitle: string;
  coordinators: TeamMember[];
  members: TeamMember[];
  countText: string;
}

const NUMERIC_BATCH_RE = /^\d+(\.\d+)?$/;

/**
 * Formats coordinator and member counts as a concise mono summary,
 * omitting any role group whose count is zero.
 */
export function formatBatchCounts(
  coordinatorCount: number,
  memberCount: number
): string {
  const parts: string[] = [];
  if (coordinatorCount > 0) {
    parts.push(
      `${coordinatorCount} ${coordinatorCount === 1 ? "coordinator" : "coordinators"}`
    );
  }
  if (memberCount > 0) {
    parts.push(`${memberCount} ${memberCount === 1 ? "member" : "members"}`);
  }
  return parts.join(", ");
}

/**
 * Compares two non-empty batch strings newest-first.
 * Pure numeric batches sort numerically descending; non-numeric values fall
 * back to descending natural string comparison.
 */
function compareBatchKeysDesc(a: string, b: string): number {
  const aIsNum = NUMERIC_BATCH_RE.test(a);
  const bIsNum = NUMERIC_BATCH_RE.test(b);

  if (aIsNum && bIsNum) {
    return Number(b) - Number(a);
  }

  return b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" });
}

/**
 * Builds ordered batch views from the flat /api/team response.
 * Named batches sort newest-first; entries without a batch form a final
 * 'others' group at /team/others. Within each batch, coordinators precede
 * members and preserve display_order, then id ascending.
 */
export function getTeamBatches(roster: TeamMember[]): TeamBatchGroup[] {
  const batchBuckets = new Map<string, { display: string; rows: TeamMember[] }>();
  const unbatched: TeamMember[] = [];

  for (const person of roster) {
    const clean = person.batch?.trim();
    if (!clean) {
      unbatched.push(person);
      continue;
    }

    const slug = clean.toLowerCase();
    // Avoid colliding with the reserved 'others' tab slug
    const normalizedSlug = slug === "others" ? "batch-others" : slug;
    const bucket = batchBuckets.get(normalizedSlug);
    if (bucket) {
      bucket.rows.push(person);
    } else {
      batchBuckets.set(normalizedSlug, { display: clean, rows: [person] });
    }
  }

  const sortedEntries = Array.from(batchBuckets.entries()).sort(([, a], [, b]) =>
    compareBatchKeysDesc(a.display, b.display)
  );

  const buildGroup = (
    slug: string,
    tabLabel: string,
    headingLabel: string,
    pageTitle: string,
    rows: TeamMember[]
  ): TeamBatchGroup => {
    const ordered = [...rows].sort(
      (a, b) => a.display_order - b.display_order || a.id - b.id
    );
    const coordinators = ordered.filter((p) => p.member_type === "coordinator");
    const members = ordered.filter((p) => p.member_type === "member");
    return {
      slug,
      tabLabel,
      headingLabel,
      pageTitle,
      coordinators,
      members,
      countText: formatBatchCounts(coordinators.length, members.length),
    };
  };

  const groups: TeamBatchGroup[] = sortedEntries.map(([slug, { display, rows }]) => {
    const lower = display.toLowerCase();
    const headingLabel = lower.startsWith("batch") ? display : `Batch ${display}`;
    const pageTitle = lower.startsWith("team") ? display : `Team ${display}`;
    return buildGroup(slug, display.toLowerCase(), headingLabel, pageTitle, rows);
  });

  if (unbatched.length > 0) {
    groups.push(buildGroup("others", "others", "Others", "Team Others", unbatched));
  }

  return groups;
}

/**
 * Finds the matching batch group for a URL segment, or undefined when missing.
 */
export function findTeamBatch(
  batches: TeamBatchGroup[],
  rawBatchParam: string
): TeamBatchGroup | undefined {
  let decoded = rawBatchParam;
  try {
    decoded = decodeURIComponent(rawBatchParam);
  } catch {
    decoded = rawBatchParam;
  }
  const normalized = decoded.trim().toLowerCase();
  return batches.find((b) => b.slug === normalized);
}
