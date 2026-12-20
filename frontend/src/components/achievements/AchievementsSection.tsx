import React from "react";
import { Achievement, ApiError, getAchievements } from "@/lib/api";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import AchievementsLog from "@/components/achievements/AchievementsLog";

/**
 * Independent async Server Component for Section 1 (Achievements log).
 * Fetches GET /api/achievements in preserve-order sequence so failures or
 * empty data stay isolated from the Patents section below.
 */
export default async function AchievementsSection() {
  let achievements: Achievement[] = [];
  let errorMessage: string | null = null;

  try {
    achievements = await getAchievements();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load achievements from the server. Please try again shortly.";
    }
  }

  if (errorMessage) {
    return (
      <ErrorState
        monoLabel="// connection error"
        title="UNABLE TO LOAD ACHIEVEMENTS"
        message={errorMessage}
        retryHref="/achievements"
        retryLabel="Try again"
      />
    );
  }

  if (achievements.length === 0) {
    return (
      <EmptyState
        monoLabel="// achievements"
        title="NO ACHIEVEMENTS YET"
        description="No achievements yet."
      />
    );
  }

  return <AchievementsLog achievements={achievements} />;
}
