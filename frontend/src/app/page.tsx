import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Home | Idea Innovation Cell",
  description: "Idea Innovation Cell, VSSUT Burla.",
};

export default function HomePage() {
  return (
    <PageShellPlaceholder
      monoLabel="// home"
      heading="HOME"
      description="This page is being built."
    />
  );
}
