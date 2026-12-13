import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Team",
  description: "Team — Idea Innovation Cell, VSSUT Burla.",
};

export default function TeamPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// team"
      heading="TEAM"
      description="This page is being built."
    />
  );
}
