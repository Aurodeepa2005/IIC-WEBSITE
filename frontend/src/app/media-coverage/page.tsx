import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Media Coverage",
  description: "Media Coverage — Idea Innovation Cell, VSSUT Burla.",
};

export default function MediaCoveragePage() {
  return (
    <PageShellPlaceholder
      monoLabel="// media coverage"
      heading="MEDIA COVERAGE"
      description="This page is being built."
    />
  );
}
