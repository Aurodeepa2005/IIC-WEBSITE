import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Events",
  description: "Events — Idea Innovation Cell, VSSUT Burla.",
};

export default function EventsPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// events"
      heading="EVENTS"
      description="This page is being built."
    />
  );
}
