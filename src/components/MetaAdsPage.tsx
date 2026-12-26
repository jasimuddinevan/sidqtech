"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, FileText, Play, TrendingUp } from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import {
  CASE_STUDIES,
  CLIENT_REVIEWS,
  META_FAQS,
  ROADMAP_PHASES,
  type CaseStudy,
} from "@/lib/site-config";
import { MetaSignalCanvas } from "@/components/MetaSignalCanvas";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  AnimatedCounter,
  ScrollParallax,
  ScrollReveal,
  ScrollRoadmapTrack,
} from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { ChapterFrame, ChapterRail, ScrollyPillars } from "@/components/ScrollyEngine";
import { InteractiveCard } from "@/components/InteractiveCard";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import { RoiCalculator } from "@/components/RoiCalculator";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditForm, AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { MetaCreativeFunnel } from "@/components/MetaCreativeFunnel";

interface MetaAdsPageProps {
  region: RegionCode;
}

const SPARK_BARS = [28, 36, 31, 48, 44, 59, 64, 72, 68, 86, 92, 100];

const META_CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "system", label: "Approach" },
  { id: "engine", label: "Method" },
  { id: "creative-funnel", label: "Creative" },
  { id: "calculator", label: "Economics" },
  { id: "case-studies", label: "Work" },
  { id: "process", label: "Timeline" },
  { id: "book-audit", label: "Contact" },
];

export function MetaAdsPage({ region }: MetaAdsPageProps) {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroLeftY = useTransform(heroProgress, [0, 1], [0, -12]);
  const heroRightY = useTransform(heroProgress, [0, 1], [0, 8]);
  const heroOrbScale = useTransform(heroProgress, [0, 1], [1, 1.03]);

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="meta-ads"
        onBookAudit={() => setAuditOpen(true)}
      />
      <ChapterRail items={META_CHAPTERS} />

      <main>
        {/* ================= HERO (3D Signal Topology) ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 sm:pt-32"
        >
          <motion.div style={{ scale: heroOrbScale }} className="absolute inset-0">
            <MetaSignalCanvas />
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <motion.div
                style={{ y: heroLeftY }}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-6xl lg:text-[4.25rem]">
                  Meta Ads managed to{" "}
                  <span className="text-[#f3d587]">contribution margin</span>, not vanity ROAS.
                </h1>

                <p className="mt-6 max-w-xl text-base leading-[1.68] text-[#dcdad2] sm:text-lg">
                  We pair weekly creative testing, server-side attribution, and focused landing
                  pages so growing brands can raise monthly spend without losing efficiency.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-slate-200"
                  >
                    <span>Get free review</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#case-studies"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    <FileText className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                    <span>Review Client Work</span>
                  </a>
                </div>
              </motion.div>

              {/* Right Snapshot Panel */}
              <motion.div
                style={{ y: heroRightY }}
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.72, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <InteractiveCard className="liquid-glass-card rounded-xl border-white/12 bg-[#101115]/90 p-6 backdrop-blur-2xl sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-400">
                        90-Day Account Record
                      </p>
                      <p className="mt-0.5 font-display text-base font-semibold text-white">
                        Solis Botanicals
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-200">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      +192% Rev
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-white/8 bg-[#09090b]/85 p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                        Blended ROAS
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-white">
                        <AnimatedCounter value={4.6} decimals={1} suffix="x" />
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#b8cbb8]">
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        From 2.4x baseline
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/8 bg-[#09090b]/85 p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                        New-Customer CPA
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#e8c97a]">
                        <AnimatedCounter value={38} decimals={0} prefix="-" suffix="%" />
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-stone-300">
                        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                        $24.10 avg. nCAC
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-lg border border-white/8 bg-[#09090b]/80 p-4">
                    <div className="mb-3 flex items-center justify-between text-[11px]">
                      <span className="font-mono uppercase tracking-wider text-stone-400">
                        Weekly Revenue
                      </span>
                      <span className="font-mono font-medium text-white">$218K/mo Spend</span>
                    </div>
                    <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
                      {SPARK_BARS.map((height, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ scaleY: 0.15, opacity: 0.3 }}
                          animate={{ scaleY: 1, opacity: 1 }}
                          transition={{
                            duration: 0.65,
                            delay: 0.25 + idx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ height: `${height}%`, transformOrigin: "bottom" }}
                          className={`flex-1 rounded-t-sm ${
                            idx >= 9
                              ? "bg-gradient-to-t from-amber-500/80 to-amber-200"
                              : "bg-stone-600/75"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-[#b5b2a8]">
                    <span>CAPI Event Match Quality</span>
                    <span className="font-mono font-medium text-[#b8d4be]">9.4 / 10</span>
                  </div>
                </InteractiveCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= PROBLEM VS PRACTICE ================= */}
        <section id="system" className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="indigo" texture="grid-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ChapterFrame>
              <ScrollReveal className="max-w-3xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                  Why spend efficiency breaks as budgets rise.
                </h2>
                <p className="mt-4 text-base leading-[1.68] text-[#dbd9d1]">
                  Rising CPMs rarely kill an account on their own. Fragmented structure, slow
                  creative turnover, and incomplete conversion data usually do.
                </p>
              </ScrollReveal>

              <div className="mt-12 grid gap-6 lg:grid-cols-2">
                <ScrollReveal>
                  <ScrollParallax offset={5} className="h-full">
                    <InteractiveCard className="h-full rounded-xl border border-white/12 bg-[#131418] p-7 sm:p-9">
                      <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#dca59e]">
                        Common Account Issues
                      </h3>
                      <ul className="mt-6 space-y-4 text-sm leading-[1.6] text-[#dcdad2]">
                        {[
                          "Overlapping ad sets bidding on the same audience and inflating CPM",
                          "Winning creatives left running until frequency climbs and CPA doubles",
                          "Browser-only pixels missing 30 to 40% of real purchase events",
                          "Paid clicks routed to slow home pages instead of offer-specific landers",
                          "Monthly reports built around click metrics instead of net profit",
                        ].map((point) => (
                          <li key={point} className="flex items-start gap-3 border-b border-white/8 pb-3.5 last:border-b-0 last:pb-0">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#dca59e]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </InteractiveCard>
                  </ScrollParallax>
                </ScrollReveal>

                <ScrollReveal delay={0.08}>
                  <ScrollParallax offset={-5} className="h-full">
                    <InteractiveCard className="h-full rounded-xl border border-amber-300/25 bg-[#161513] p-7 sm:p-9">
                      <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                        How We Operate
                      </h3>
                      <ul className="mt-6 space-y-4 text-sm leading-[1.6] text-[#f2f0e8]">
                        {[
                          "Consolidated CBO and Advantage+ structure designed for clean learning",
                          "Weekly creative sprints governed by hook rate, hold rate, and CVR",
                          "Server-side CAPI and CRM offline events returning clean buyer signals",
                          "Fast mobile landing pages matched directly to each ad angle",
                          "Weekly MER and contribution-margin pacing reviewed directly with leadership",
                        ].map((point) => (
                          <li key={point} className="flex items-start gap-3 border-b border-white/10 pb-3.5 last:border-b-0 last:pb-0">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </InteractiveCard>
                  </ScrollParallax>
                </ScrollReveal>
              </div>
            </ChapterFrame>
          </div>
        </section>

        {/* ================= STICKY SCROLLYTELLING 4-PILLAR ENGINE ================= */}
        <section id="engine" className="chapter-teal relative scroll-mt-16 py-24 sm:py-28">
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                  Four operating pillars.
                </h2>
                <p className="mt-3 text-base text-[#dbd9d1]">
                Creative testing, tracking integrity, landing conversion, and margin governance.
              </p>
            </ScrollReveal>

            <ScrollyPillars />
          </div>
        </section>

        {/* ================= CREATIVE & FUNNEL BREAKDOWN ================= */}
        <MetaCreativeFunnel />

        {/* ================= MARGIN & SPEND CALCULATOR (Platinum Light Chapter) ================= */}
        <section
          id="calculator"
          className="chapter-platinum relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="platinum" texture="grid-light" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ChapterFrame>
              <ScrollReveal>
                <RoiCalculator tone="light" onBookAudit={() => setAuditOpen(true)} />
              </ScrollReveal>
            </ChapterFrame>
          </div>
        </section>

        {/* ================= SELECTED CASE STUDIES (Sticky Stacking Cards) ================= */}
        <section
          id="case-studies"
          className="chapter-violet relative scroll-mt-24 py-24 sm:py-28"
        >
          <SectionBackdrop theme="violet" texture="rings" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                Recent account outcomes.
              </h2>
              <p className="mt-3 text-base text-[#dbd9d1]">
                Select any account to review the full constraint, execution, and tracked result.
              </p>
            </ScrollReveal>

            <StickyStack className="mt-12 pb-6">
              {CASE_STUDIES.map((study, idx) => (
                <StickyStackCard key={study.id} index={idx} total={CASE_STUDIES.length}>
                  <InteractiveCard
                    delay={idx * 0.05}
                    className="rounded-xl border border-white/12 bg-[#111216] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
                  >
                    <article className="grid overflow-hidden lg:grid-cols-12">
                      <button
                        type="button"
                        onClick={() => setSelectedStudy(study)}
                        className="group relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white lg:col-span-5 lg:aspect-auto lg:min-h-[20rem] lg:border-b-0 lg:border-r"
                      >
                        <Image
                          src={study.imageUrl}
                          alt={study.client}
                          fill
                          sizes="(max-width: 1024px) 100vw, 42vw"
                          className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/35 to-[#09090b]/35"
                        />
                        <div className="photo-overlay relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-200">
                              {study.industry}
                            </span>
                            <span className="font-mono text-[11px] text-slate-300">
                              {study.videoUrl ? study.duration : "Case Study"}
                            </span>
                          </div>
                          <div className="flex items-end justify-between">
                            <div>
                              <p className="font-display text-4xl font-semibold text-white sm:text-5xl">
                                {study.metricValue}
                              </p>
                              <p className="mt-1 text-xs uppercase tracking-wider text-slate-200/85">
                                {study.metricLabel}
                              </p>
                            </div>
                            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/12 text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-white group-hover:text-[#050508]">
                              {study.videoUrl ? (
                                <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                              ) : (
                                <FileText className="h-5 w-5" aria-hidden="true" />
                              )}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                        <div>
                          <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                            {study.client}
                          </h3>
                          <p className="mt-3 text-base leading-[1.6] text-[#f2f0e8]">
                            {study.headline}
                          </p>
                          <p className="mt-3 text-sm leading-[1.68] text-[#bcb9af]">
                            {study.summary}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-wrap items-end justify-between gap-6 border-t border-white/12 pt-6">
                          <div className="grid grid-cols-3 gap-6">
                            {study.secondaryMetrics.map((m) => (
                              <div key={m.label}>
                                <p className="font-display text-lg font-semibold text-white sm:text-xl">
                                  {m.value}
                                </p>
                                <p className="text-[11px] font-medium text-[#b5b2a8]">{m.label}</p>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedStudy(study)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f3d587] transition hover:text-white"
                          >
                            <span>{study.videoUrl ? study.videoLabel : "Read Breakdown"}</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </InteractiveCard>
                </StickyStackCard>
              ))}
            </StickyStack>
          </div>
        </section>

        {/* ================= CLIENT REFERENCES ================= */}
        <section className="chapter-slate relative overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="slate" texture="diag" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Client references.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {CLIENT_REVIEWS.map((review, idx) => (
                <InteractiveCard
                  key={review.author}
                  delay={idx * 0.06}
                  className="liquid-glass-card flex h-full flex-col rounded-xl border-white/12 bg-[#13151a]"
                >
                  <blockquote className="flex h-full flex-col justify-between p-7">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#f3d587]">
                        {review.result}
                      </p>
                      <p className="mt-4 text-[15px] leading-[1.68] text-[#ebe9e1]">
                        &ldquo;{review.quote}&rdquo;
                      </p>
                    </div>
                    <footer className="mt-7 border-t border-white/12 pt-5">
                      <p className="text-sm font-semibold text-white">{review.author}</p>
                      <p className="text-xs text-[#b5b2a8]">{review.role}</p>
                    </footer>
                  </blockquote>
                </InteractiveCard>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 90-DAY EXECUTION TIMELINE (Platinum Light Chapter) ================= */}
        <section
          id="process"
          className="chapter-platinum relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="platinum" texture="dot-light" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-[#0d0e11] sm:text-5xl">
                First 90 days.
              </h2>
            </ScrollReveal>

            <ScrollRoadmapTrack tone="light" className="mt-12">
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {ROADMAP_PHASES.map((step, idx) => (
                  <InteractiveCard
                    key={step.phase}
                    delay={idx * 0.06}
                    tone="light"
                    className="light-surface-card flex h-full flex-col justify-between rounded-xl p-6"
                  >
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                        {step.phase}
                      </p>
                      <h3 className="mt-3 font-display text-xl font-semibold text-[#0d0e11]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.65] text-[#36383f]">
                        {step.description}
                      </p>
                    </div>
                    <ul className="mt-6 space-y-2 border-t border-stone-900/10 pt-4">
                      {step.deliverables.map((item) => (
                        <li key={item} className="text-xs font-semibold text-[#1e2024]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </InteractiveCard>
                ))}
              </div>
            </ScrollRoadmapTrack>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className="chapter-indigo relative scroll-mt-24 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="indigo" texture="grid-dark" />
          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal>
              <h2
                id="meta-faq-heading"
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl"
              >
                Common questions.
              </h2>
            </ScrollReveal>

            <div className="faq-accordion mt-10 space-y-3" aria-labelledby="meta-faq-heading">
              {META_FAQS.map((faq, idx) => (
                <details key={faq.question} open={idx === 0}>
                  <summary className="text-[15px] font-medium text-white sm:text-base">{faq.question}</summary>
                  <div className="px-5 pb-5 pl-[3.15rem] text-sm leading-[1.68] text-[#dbd9d1]">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CONTACT / REVIEW ================= */}
        <section
          id="book-audit"
          className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="aurora" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card rounded-xl p-7 sm:p-10 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-4xl">
                    Request an account review.
                  </h2>
                  <p className="mt-4 text-sm leading-[1.68] text-[#dbd9d1] sm:text-base">
                    Share your storefront and monthly Meta spend. We will reply with a practical
                    diagnostic covering wasted spend, signal loss, and next-step priorities.
                  </p>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#070812]/85 p-5 sm:p-7 lg:col-span-7">
                  <AuditForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta onBookAudit={() => setAuditOpen(true)} label="Contribution-Margin Meta Ads" />

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </div>
  );
}
