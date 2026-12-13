import type { Metadata } from "next";
import PageShellPlaceholder from "@/components/common/PageShellPlaceholder";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Us — Idea Innovation Cell, VSSUT Burla.",
};

export default function ContactPage() {
  return (
    <PageShellPlaceholder
      monoLabel="// contact"
      heading="CONTACT US"
      description="This page is being built."
    />
  );
}
