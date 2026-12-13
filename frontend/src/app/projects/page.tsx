import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects — Idea Innovation Cell, VSSUT Burla.",
};

export default function ProjectsPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// projects"
      heading="PROJECTS"
      description="This page is being built."
    />
  );
}
