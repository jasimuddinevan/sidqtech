import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getAllDocsArticles } from "@/lib/docs-articles";
import { getPublishedDocBySlug, getPublishedDocsArticles } from "@/lib/docs-repo";

export function generateStaticParams() {
  return getAllDocsArticles().map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedDocBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  return {
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    alternates: { canonical: `/docs/${article.slug}` },
  };
}

async function DocArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getPublishedDocBySlug(slug),
    getPublishedDocsArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 2);

  return (
    <main className="mx-auto max-w-3xl px-5 pt-32 pb-24 sm:px-6 lg:px-8">
      <Link
        href="/docs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f3d587] transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Docs</span>
      </Link>

      <header className="mt-7 border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-3 font-sans text-xs">
          <span className="font-medium text-[#f3d587]">{article.category}</span>
          <span className="text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="text-[#a8a69e]">{article.publishedAt}</span>
          <span className="text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="text-[#a8a69e]">{article.readTime}</span>
        </div>

        <h1 className="mt-3.5 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-5xl">
          {article.title}
        </h1>

        <p className="mt-5 text-base leading-[1.72] text-[#dcdad2] sm:text-lg">
          {article.excerpt}
        </p>

        <p className="mt-5 font-sans text-xs text-[#a8a69e]">
          Written by <strong className="font-medium text-white">{article.author}</strong> ·{" "}
          {article.authorRole}
        </p>
      </header>

      {/* Key Takeaways Box */}
      <section
        aria-label="Key takeaways"
        className="mt-8 rounded-xl border border-white/12 bg-[#111216] p-6"
      >
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f3d587]">
          Executive Summary
        </p>
        <ul className="mt-3 space-y-2.5 text-sm leading-[1.65] text-[#dcdad2]">
          {article.takeaways.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3d587]"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Article Body */}
      <article className="mt-10 space-y-10">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-[1.65rem]">
              {section.heading}
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-[1.78] text-[#dcdad2] sm:text-base">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {section.codeLines && (
              <div className="dark-panel mt-6 overflow-x-auto rounded-xl border border-white/12 bg-[#0d0e13] p-5">
                {section.codeTitle && (
                  <p className="mb-3 border-b border-white/10 pb-2.5 font-mono text-[11px] text-[#f3d587]">
                    {section.codeTitle}
                  </p>
                )}
                <pre className="font-mono text-xs leading-[1.7] text-[#dcdad2]">
                  <code>{section.codeLines.join("\n")}</code>
                </pre>
              </div>
            )}
          </section>
        ))}
      </article>

      {/* Related Reading */}
      <section className="mt-14 border-t border-white/10 pt-10">
        <p className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-[#a8a69e]">
          Continue Reading
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/docs/${item.slug}`}
              className="group rounded-xl border border-white/10 bg-[#111216] p-5 transition hover:border-amber-300/35"
            >
              <p className="font-sans text-[11px] font-medium text-[#f3d587]">
                {item.category}
              </p>
              <h3 className="mt-1.5 font-display text-base font-semibold leading-[1.35] text-white group-hover:text-[#f3d587]">
                {item.title}
              </h3>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#b5b2a8] group-hover:text-white">
                <span>Read article</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function DocArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader region="us" activePage="docs" />
      <Suspense
        fallback={
          <main className="mx-auto max-w-3xl px-5 pt-32 pb-24 sm:px-6 lg:px-8">
            <div className="h-6 w-28 rounded bg-white/10" />
            <div className="mt-6 h-12 w-3/4 rounded bg-white/10" />
            <div className="mt-6 h-36 rounded-xl bg-white/[0.04]" />
          </main>
        }
      >
        <DocArticleContent params={params} />
      </Suspense>
      <SiteFooter region="us" />
    </div>
  );
}
