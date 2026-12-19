import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Reveal from "@/components/common/Reveal";
import BatchSelector from "@/components/team/BatchSelector";
import BatchHeading from "@/components/team/BatchHeading";
import TeamMemberCard from "@/components/team/TeamMemberCard";
import { ApiError, getTeam, TeamMember } from "@/lib/api";
import { findTeamBatch, getTeamBatches } from "@/lib/team";

export const dynamic = "force-dynamic";

interface TeamBatchPageProps {
  params: {
    batch: string;
  };
}

// Per-request deduplication so generateMetadata and page share one API call
const getCachedTeam = cache(async () => getTeam());

export async function generateMetadata({
  params,
}: TeamBatchPageProps): Promise<Metadata> {
  try {
    const roster = await getCachedTeam();
    const batches = getTeamBatches(roster);
    const matched = findTeamBatch(batches, params.batch);

    if (matched) {
      return {
        title: matched.pageTitle,
        description: `${matched.headingLabel} — Idea Innovation Cell, VSSUT Burla.`,
      };
    }

    if (batches.length > 0) {
      return {
        title: "Team — Batch Not Found",
        description: "Requested team batch was not found.",
      };
    }
  } catch {
    // Fallback title if API fetch fails
  }

  return {
    title: "Team",
    description: "Team — Idea Innovation Cell, VSSUT Burla.",
  };
}

/**
 * Single-batch team route (/team/[batch] and /team/others).
 * Displays batch selector links when more than one batch exists, followed by
 * the active batch's heading, counts, animated rule, larger coordinator cards,
 * and display_order member cards.
 */
export default async function TeamBatchPage({ params }: TeamBatchPageProps) {
  let roster: TeamMember[] = [];
  let errorMessage: string | null = null;

  try {
    roster = await getCachedTeam();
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
        retryHref={`/team/${encodeURIComponent(params.batch)}`}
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

  const activeBatch = findTeamBatch(batches, params.batch);
  if (!activeBatch) {
    notFound();
  }

  const headingId = `batch-heading-${activeBatch.slug}`;
  const selectorItems = batches.map((b) => ({
    slug: b.slug,
    tabLabel: b.tabLabel,
  }));

  return (
    <div className="space-y-10 md:space-y-12">
      {batches.length > 1 ? (
        <BatchSelector batches={selectorItems} activeSlug={activeBatch.slug} />
      ) : null}

      <section aria-labelledby={headingId} className="space-y-8 md:space-y-10">
        <BatchHeading
          key={activeBatch.slug}
          headingId={headingId}
          label={activeBatch.headingLabel}
          countText={activeBatch.countText}
        />

        {/* Coordinators shown first and larger */}
        {activeBatch.coordinators.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {activeBatch.coordinators.map((coordinator, idx) => (
              <Reveal
                key={`${activeBatch.slug}-coord-${coordinator.id}`}
                delay={(idx % 3) * 70}
              >
                <TeamMemberCard person={coordinator} variant="coordinator" />
              </Reveal>
            ))}
          </div>
        ) : null}

        {/* Members follow in display_order (2 columns on phones) */}
        {activeBatch.members.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {activeBatch.members.map((member, idx) => (
              <Reveal
                key={`${activeBatch.slug}-mem-${member.id}`}
                delay={(idx % 4) * 60}
              >
                <TeamMemberCard person={member} variant="member" />
              </Reveal>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
