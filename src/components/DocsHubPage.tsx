"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import {
  DOC_CATEGORIES,
  type DocArticle,
  type DocCategory,
} from "@/lib/docs-articles";

interface DocsHubPageProps {
  articles: readonly DocArticle[];
}

/**
 * Editorial Docs / Blog Hub Index (`/docs`).
 * Designed for calm engineering & operator readability (Vercel / Stripe Press style)
 * and backed cleanly by D1 + static fallback data passed from the server route.
 */
export function DocsHubPage({ articles }: DocsHubPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | DocCategory>("All");
  const [query, setQuery] = useState("");

  const featuredArticle: DocArticle | undefined =
    articles.find((a) => a.featured) ?? articles[0];

  const q = query.trim().toLowerCase();
  const filteredArticles = articles.filter((article) => {
    const catMatch =
      selectedCategory === "All" || article.category === selectedCategory;
    const textMatch =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  const showLeadHighlight =
    selectedCategory === "All" && !query.trim() && featuredArticle;

  const gridArticles = showLeadHighlight
    ? filteredArticles.filter((a) => a.slug !== featuredArticle.slug)
    : filteredArticles;

  return (
    <main className="mx-auto max-w-6xl px-5 pt-32 pb-24 sm:px-6 lg:px-8">
      {/* Editorial Hero Header */}
      <div className="border-b border-white/10 pb-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-sans text-[12px] font-medium tracking-[0.04em] text-[#f3d587]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sidq Tech · Docs &amp; Field Notes</span>
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Architecture notes on margin, signal, and web systems.
            </h1>
            <p className="mt-4 text-sm leading-[1.7] text-[#c8c5bc] sm:text-base">
              Practical playbooks written directly by the operators running paid acquisition,
              server-side CAPI pipelines, Next.js storefronts, and application security.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8a69e]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles or topics..."
              aria-label="Search docs articles"
              className="w-full rounded-lg border border-white/12 bg-white/[0.04] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-[#8c8a82] focus:border-[#f3d587]/55 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter articles by discipline"
        >
          {DOC_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md border px-3.5 py-1.5 font-sans text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  active
                    ? "preserve-light border-[#f3d587]/60 bg-[#f3d587]/14 text-[#f3d587]"
                    : "border-white/12 bg-white/[0.03] text-[#c8c5bc] hover:border-white/25 hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Lead Essay */}
      {showLeadHighlight && (
        <section aria-label="Featured article" className="mt-12">
          <Link
            href={`/docs/${featuredArticle.slug}`}
            className="interactive-depth-card interactive-action-card group block rounded-2xl border border-white/12 bg-[#111216] p-7 transition hover:border-amber-300/35 sm:p-10"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-3 font-sans text-xs">
                  <span className="font-medium text-[#f3d587]">
                    {featuredArticle.category}
                  </span>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#a8a69e]">{featuredArticle.publishedAt}</span>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#a8a69e]">{featuredArticle.readTime}</span>
                </div>

                <h2 className="mt-3.5 font-display text-2xl font-semibold tracking-[-0.025em] text-white transition-colors group-hover:text-[#f3d587] sm:text-4xl">
                  {featuredArticle.title}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                  {featuredArticle.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#b5b2a8]">
                  <span className="font-medium text-white">{featuredArticle.author}</span>
                  <span>{featuredArticle.authorRole}</span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#09090b]/85 p-6 lg:col-span-4">
                <div>
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a69e]">
                    Key Takeaways
                  </p>
                  <ul className="mt-3 space-y-2.5 text-xs leading-[1.55] text-[#dcdad2]">
                    {featuredArticle.takeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3d587]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#f3d587]">
                  <span>Read article</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Editorial Article Grid */}
      <section aria-label="All articles" className="mt-10">
        {filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111216] p-12 text-center">
            <p className="font-display text-lg font-medium text-white">
              No matching articles found.
            </p>
            <p className="mt-2 text-sm text-[#a8a69e]">
              Try clearing your search or selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setQuery("");
              }}
              className="mt-5 rounded-md border border-white/15 px-4 py-2 text-xs font-medium text-[#f3d587] hover:border-white/30"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {gridArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/docs/${article.slug}`}
                className="interactive-depth-card interactive-action-card group flex flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-6 transition hover:border-amber-300/35 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs">
                    <span className="font-medium text-[#f3d587]">{article.category}</span>
                    <span className="text-[#a8a69e]">
                      {article.publishedAt} · {article.readTime}
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-display text-xl font-semibold leading-[1.3] tracking-[-0.02em] text-white transition-colors group-hover:text-[#f3d587] sm:text-[1.35rem]">
                    {article.title}
                  </h3>

                  <p className="mt-3 text-sm leading-[1.68] text-[#c8c5bc]">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="text-[#a8a69e]">{article.author}</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#f3d587]">
                    <span>Read article</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Subtle Bottom Strip linking to Free Account Review */}
      <section className="mt-16 rounded-xl border border-white/10 bg-[#101116] p-7 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-9">
        <div className="max-w-xl">
          <p className="font-sans text-xs font-medium text-[#f3d587]">
            Apply this to your stack
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-white">
            Want our operators to inspect your funnel or architecture?
          </h2>
          <p className="mt-2 text-sm leading-[1.65] text-[#c8c5bc]">
            Share your URL and get a practical diagnostic outlining wasted spend, signal loss,
            and engineering bottlenecks within one business day.
          </p>
        </div>
        <Link
          href="/us#book-audit"
          className="mt-5 inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 sm:mt-0"
        >
          <span>Get free review</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
