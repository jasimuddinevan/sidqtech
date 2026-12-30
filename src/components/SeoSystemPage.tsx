"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import { SEO_FORM_PROPS, SEO_SYSTEM_FAQS } from "@/lib/seo-config";
import { AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SeoHeroCanvas } from "@/components/SeoHeroCanvas";
import {
  CodeUpgradeStackSection,
  InternalEntityTopologySection,
  RankingProofSection,
  RankProtectionSection,
  RenderCrawlWaterfallSection,
  SystemLevelSeoSection,
  WhyTraditionalSeoSection,
} from "@/components/SeoSystemSections";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

interface SeoSystemPageProps {
  region: RegionCode;
}

export function SeoSystemPage({ region }: SeoSystemPageProps) {
  const [auditOpen, setAuditOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="seo"
        onBookAudit={() => setAuditOpen(true)}
      />

      <main>
        {/* ================= 1. HERO (3D Core Topology) ================= */}
        <section
          id="hero"
          className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 sm:pt-32"
        >
          <SeoHeroCanvas />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <motion.div
                initial={{ opacity: 0.01, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <p className="mb-4 font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                  AI-Era Internal SEO Engineering
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-6xl lg:text-[4.1rem]">
                  Internal SEO upgraded inside your{" "}
                  <span className="text-[#f3d587]">core software system.</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-[1.68] text-[#dcdad2] sm:text-lg">
                  Surface checklists cannot outrank AI-era retrieval engines. We refactor your
                  application code, internal link architecture, edge rendering, and structured
                  schema so organic rankings compound natively.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Start Technical SEO Audit</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#system-level-seo"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    <span>Compare Architecture</span>
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0.01, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                    Code-Level Search Contract
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    Internal SEO Readiness Standard
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                        Ranking Lift
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#f3d587]">
                        +80%
                      </p>
                      <p className="mt-1 text-[11px] text-[#c8c5bc]">Vs. traditional SEO stacks</p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                        Crawler Ready
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-white">
                        165ms
                      </p>
                      <p className="mt-1 text-[11px] text-[#b8d4be]">Edge SSR + JSON-LD</p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#dcdad2]">
                    <div className="flex items-center justify-between">
                      <span>Internal Hub Depth</span>
                      <span className="font-mono font-medium text-white">Max 2 Clicks</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Layout Shift / Duplicate Bleed</span>
                      <span className="font-mono font-medium text-[#b8d4be]">0.00 CLS · 0 Loops</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= 2. WHY TRADITIONAL SEO DOESN'T WORK ANYMORE ================= */}
        <WhyTraditionalSeoSection />

        {/* ================= 3. AN UPGRADED SYSTEM-LEVEL SEO (DUAL VISUAL) ================= */}
        <SystemLevelSeoSection />

        {/* ================= 4. CODEBASE UPGRADE FOR INTERNAL SEO (STICKY STACK) ================= */}
        <CodeUpgradeStackSection />

        {/* ================= 5. EDGE RENDERING & ZERO-WASTE CRAWL WATERFALL ================= */}
        <RenderCrawlWaterfallSection />

        {/* ================= 6. INTERNAL LINKING & AI ENTITY TOPOLOGY ================= */}
        <InternalEntityTopologySection />

        {/* ================= 7. SPEED BUDGETS, GEO-ROUTING & RANK PROTECTION ================= */}
        <RankProtectionSection />

        {/* ================= 8. PROVEN +80% MORE RANKING THAN OTHERS ================= */}
        <RankingProofSection />

        {/* ================= 9. STANDALONE CONTACT CTA ================= */}
        <section
          id="book-audit"
          className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="teal" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0.01, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass-card rounded-2xl border border-white/12 p-7 sm:p-11 lg:p-14"
            >
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7">
                  <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                    Core Software Search Upgrade
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.1] text-white sm:text-4xl lg:text-[2.65rem]">
                    Let&apos;s upgrade your codebase for AI-era SEO{" "}
                    <span className="text-[#f3d587]">
                      and claim 80% stronger organic rankings.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-[1.7] text-[#dcdad2]">
                    Share your live URL and software stack in a quick scoping window. We pinpoint
                    rendering delays, internal link equity leaks, and structural gaps blocking
                    search and AI visibility.
                  </p>

                  <p className="mt-6 text-xs text-stone-300">
                    Codebase internal SEO audit
                    <span aria-hidden="true" className="mx-2 text-[#f3d587]">
                      ·
                    </span>
                    Optional 20-min engineering walkthrough right after submit
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-white/12 bg-white/[0.04] p-6 sm:p-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      Confidential Architecture Review
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white">
                      Scope Your Codebase SEO Audit
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c8c5bc]">
                      Share basic stack details first—then optionally choose a meeting time inside
                      the same window.
                    </p>

                    <button
                      type="button"
                      onClick={() => setAuditOpen(true)}
                      className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-4 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      <span>Start Technical SEO Audit</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>

                    <p className="mt-3.5 text-center text-[11px] text-stone-400">
                      Zero traffic disruption · Delivered within one business day
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= 10. SEPARATE STICKY FAQ (7 QUESTIONS) ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 overflow-x-clip border-t border-white/8 py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                  Rules &amp; Questions
                </p>
                <h2
                  id="seo-faq-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
                >
                  Common engineering questions.
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-[#c8c5bc]">
                  Clear answers on refactoring internal SEO, AI search visibility, redirect safety,
                  and rollout timelines.
                </p>
              </div>

              <div
                className="faq-accordion faq-hairline lg:col-span-8"
                aria-labelledby="seo-faq-heading"
              >
                {SEO_SYSTEM_FAQS.map((faq, idx) => (
                  <details key={faq.question} open={idx === 0}>
                    <summary className="text-[15px] font-medium text-white sm:text-base">
                      {faq.question}
                    </summary>
                    <div className="pb-5 pl-[2.05rem] pr-3 text-sm leading-[1.7] text-[#dbd9d1]">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta
        label="Core Software SEO"
        ctaLabel="Audit Codebase SEO"
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Scope Your Codebase SEO Audit"
        subtitle="Confidential architectural review delivered within one business day."
        formProps={SEO_FORM_PROPS}
      />
    </div>
  );
}
