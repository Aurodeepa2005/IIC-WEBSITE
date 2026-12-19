import React from "react";
import { ApiError, getPatents, Patent } from "@/lib/api";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Reveal from "@/components/common/Reveal";
import PatentCard from "@/components/achievements/PatentCard";

/**
 * Independent async Server Component for Section 2 (OUR PATENTS ledger).
 * Fetches GET /api/patents independently so errors or empty data stay isolated
 * from the Achievements log above.
 */
export default async function PatentsSection() {
  let patents: Patent[] = [];
  let errorMessage: string | null = null;

  try {
    patents = await getPatents();
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage = err.message;
    } else {
      errorMessage =
        "Unable to load patents from the server. Please try again shortly.";
    }
  }

  if (errorMessage) {
    return (
      <ErrorState
        monoLabel="// connection error"
        title="UNABLE TO LOAD PATENTS"
        message={errorMessage}
        retryHref="/achievements"
        retryLabel="Try again"
      />
    );
  }

  if (patents.length === 0) {
    return (
      <EmptyState
        monoLabel="// patent ledger"
        title="NO PATENTS YET"
        description="No patents recorded yet."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
      {patents.map((patent, index) => (
        <Reveal key={patent.id} delay={(index % 2) * 80} className="h-full">
          <PatentCard patent={patent} index={index} />
        </Reveal>
      ))}
    </div>
  );
}
