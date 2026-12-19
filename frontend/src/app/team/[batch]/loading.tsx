import TeamBatchSkeleton from "@/components/team/TeamBatchSkeleton";

/**
 * Loading UI while resolving a specific batch route (/team/[batch]).
 */
export default function TeamBatchLoading() {
  return <TeamBatchSkeleton />;
}
