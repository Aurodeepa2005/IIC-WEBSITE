import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Achievements — Idea Innovation Cell, VSSUT Burla.",
};

export default function AchievementsPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// achievements"
      heading="ACHIEVEMENTS"
      description="This page is being built."
    />
  );
}
