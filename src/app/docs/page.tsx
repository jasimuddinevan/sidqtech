import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DocsHubPage } from "@/components/DocsHubPage";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Docs & Engineering Notes",
  description: `Field notes, acquisition playbooks, and engineering documentation from ${SITE.name}.`,
  alternates: { canonical: "/docs" },
};

export default function DocsIndexPage() {
  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader region="us" activePage="docs" />
      <DocsHubPage />
      <SiteFooter region="us" />
    </div>
  );
}
