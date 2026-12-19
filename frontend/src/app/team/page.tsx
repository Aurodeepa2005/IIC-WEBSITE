import type { Metadata } from "next";
import { redirect } from "next/navigation";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { ApiError, getTeam, TeamMember } from "@/lib/api";
import { getTeamBatches } from "@/lib/team";

export const metadata: Metadata = {
  title: "Team",
  description: "Team — Idea Innovation Cell, VSSUT Burla.",
};

export const dynamic = "force-dynamic";

/**
 * Team index route (/team).
 * Fetches the flat roster from GET /api/team and redirects to the newest batch
 * (/team/<newest>), or renders EmptyState / ErrorState if no batches are available.
 */
export default async function TeamIndexPage() {
  let roster: TeamMember[] = [];
  let errorMessage: string | null = null;

  try {
    roster = await getTeam();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load the team roster from the server. Please try again shortly.";
    }
  }

  if (errorMessage) {
    return (
      <ErrorState
        monoLabel="// connection error"
        title="UNABLE TO LOAD TEAM"
        message={errorMessage}
        retryHref="/team"
        retryLabel="Try again"
      />
    );
  }

  const batches = getTeamBatches(roster);
  if (batches.length === 0) {
    return (
      <EmptyState
        monoLabel="// team"
        title="NO TEAM MEMBERS YET"
        description="No team members yet."
      />
    );
  }

  redirect(`/team/${encodeURIComponent(batches[0].slug)}`);
}
