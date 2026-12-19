import TeamBatchSkeleton from "@/components/team/TeamBatchSkeleton";

/**
 * Loading UI for /team while resolving redirect or empty/error state.
 */
export default function TeamIndexLoading() {
  return <TeamBatchSkeleton />;
}
