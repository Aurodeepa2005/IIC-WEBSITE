import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Us — Idea Innovation Cell, VSSUT Burla.",
};

export default function AboutPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// about"
      heading="ABOUT US"
      description="This page is being built."
    />
  );
}
