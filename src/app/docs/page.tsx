import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DocsHubPage } from "@/components/DocsHubPage";
import { getPublishedDocsArticles } from "@/lib/docs-repo";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Docs & Engineering Notes",
  description: `Field notes, acquisition playbooks, and engineering documentation from ${SITE.name}.`,
  alternates: { canonical: "/docs" },
};

async function DocsHubLoader() {
  const articles = await getPublishedDocsArticles();
  return <DocsHubPage articles={articles} />;
}

export default function DocsIndexPage() {
  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader region="us" activePage="docs" />
      <Suspense
        fallback={
          <main className="mx-auto max-w-6xl px-5 pt-32 pb-24 sm:px-6 lg:px-8">
            <div className="h-10 w-72 rounded bg-white/10" />
            <div className="mt-6 h-48 rounded-2xl bg-white/[0.04]" />
          </main>
        }
      >
        <DocsHubLoader />
      </Suspense>
      <SiteFooter region="us" />
    </div>
  );
}
