"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, FileText, Play } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import {
  CASE_STUDIES,
  HOME_FAQS,
  HOME_STATS,
  SITE,
  type CaseStudy,
} from "@/lib/site-config";
import { HomeFlowFieldCanvas } from "@/components/HomeFlowFieldCanvas";
import { ParticleGlobeCanvas } from "@/components/ParticleGlobeCanvas";
import { ExecutiveConsole } from "@/components/ExecutiveConsole";
import { SeoArchitecturePreview } from "@/components/SeoArchitecturePreview";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedCounter, ScrollParallax, ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { ChapterFrame, ChapterRail } from "@/components/ScrollyEngine";
import { InteractiveCard } from "@/components/InteractiveCard";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import {
  OperatingModelSection,
  ProblemSolutionSection,
  ReportingContrastSection,
} from "@/components/HomeSections";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditForm, AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";

interface HomePageProps {
  region: RegionCode;
}

const PARTNER_LOGOS = [
  "SOLIS BOTANICALS",
  "KAIRO",
  "LEDGERFLOW",
  "VERDANT GOODS",
  "AURA ATHLETICS",
  "NORTHSTAR HEALTH",
  "MONOLITH CO",
  "PULSE COMMERCE",
];

const HOME_CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "what-we-do", label: "Model" },
  { id: "services", label: "Practices" },
  { id: "problems", label: "Solutions" },
  { id: "why-us", label: "Standard" },
  { id: "case-studies", label: "Work" },
  { id: "faq", label: "FAQ" },
  { id: "book-audit", label: "Contact" },
];

const GLOBE_REGIONS = [
  { id: "americas", label: "Americas", hubs: "New York · Los Angeles", phi: -1.45 },
  { id: "emea", label: "EMEA", hubs: "London · Dubai", phi: -0.25 },
  { id: "apac", label: "APAC", hubs: "Dhaka · Singapore · Tokyo", phi: -3.2 },
] as const;

export function HomePage({ region }: HomePageProps) {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [activeRegion, setActiveRegion] = useState<string>("americas");
  const activeRegionObj =
    GLOBE_REGIONS.find((r) => r.id === activeRegion) ?? GLOBE_REGIONS[0];
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, -10]);
  const heroConsoleY = useTransform(heroProgress, [0, 1], [0, 8]);

  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-design");

  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader
        region={region}
        activePage="home"
        onBookAudit={() => setAuditOpen(true)}
      />
      <ChapterRail items={HOME_CHAPTERS} />

      <main>
        {/* ================= 1. HERO (3D Ribbons + Ambient Globe + Executive Console) ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-[7.5rem] pb-8 sm:pt-28 sm:pb-10"
        >
          <HomeFlowFieldCanvas />

          <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Left Editorial Positioning */}
              <motion.div
                style={{ y: heroCopyY }}
                initial={{ opacity: 0.01, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 lg:col-span-5"
              >
                <p className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                  {SITE.tagline}
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.4rem]">
                  Growth systems built for operators who read the{" "}
                  <span className="text-[#f3d587]">P&amp;L</span>.
                </h1>
                <p className="mt-5 text-[15px] leading-[1.68] text-[#dcdad2] sm:text-base">
                  {SITE.name} unites Meta Ads acquisition, core software SEO, and conversion web
                  engineering for brands measured on net contribution margin.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Get free review</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <Link
                    href={metaHref}
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md border-white/15 px-6 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    <span>Meta Ads Practice</span>
                    <ArrowUpRight className="h-4 w-4 text-[#f3d587]" aria-hidden="true" />
                  </Link>
                </div>

                {/* Compact 2x2 Key Performance Snapshot */}
                <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-6 sm:grid-cols-4 lg:grid-cols-2">
                  {HOME_STATS.map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl font-semibold text-white tabular-nums sm:text-[1.7rem]">
                        <AnimatedCounter
                          value={stat.value}
                          prefix={stat.prefix}
                          suffix={stat.suffix}
                          decimals={stat.decimals}
                        />
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#b5b2a8]">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right Layered Stage: Stripe-style Ambient Globe behind ExecutiveConsole */}
              <motion.div
                style={{ y: heroConsoleY }}
                initial={{ opacity: 0.01, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.48, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="relative lg:col-span-7"
              >
                {/* Ambient cobe Globe peeking cleanly behind upper-right rim (pins + arcs, no colliding text pills) */}
                <div
                  aria-label="Global client coverage globe"
                  className="pointer-events-auto relative mx-auto mb-[-3.5rem] h-[17rem] w-[17rem] opacity-90 sm:mb-[-4.5rem] sm:h-[21rem] sm:w-[21rem] lg:absolute lg:-right-14 lg:-top-16 lg:mb-0 lg:h-[26rem] lg:w-[26rem] lg:opacity-90"
                >
                  <ParticleGlobeCanvas
                    ambient
                    showControls={false}
                    showLabels={false}
                    focusPhi={activeRegionObj.phi}
                  />
                </div>

                {/* Compact Globe Region Switcher (positioned cleanly left, clear of globe silhouette) */}
                <div className="relative z-20 mb-2.5 flex flex-wrap items-center justify-center gap-1.5 lg:justify-start">
                  <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.1em] text-stone-400">
                    Coverage
                  </span>
                  {GLOBE_REGIONS.map((item) => {
                    const selected = item.id === activeRegion;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={item.hubs}
                        onClick={() => setActiveRegion(item.id)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                          selected
                            ? "border-amber-300/45 bg-amber-300/12 text-[#f3d587]"
                            : "border-white/12 bg-[#0d0d10]/75 text-stone-300 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <span className="ml-1 hidden font-mono text-[11px] text-stone-400 xl:inline">
                    {activeRegionObj.hubs}
                  </span>
                </div>

                <div className="relative z-10">
                  <ExecutiveConsole />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Integrated Partner Strip inside hero band */}
          <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-5 sm:px-6 lg:mt-8 lg:px-8">
            <div className="overflow-hidden border-t border-white/10 pt-5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
              <div className="animate-marquee flex w-max gap-12 whitespace-nowrap pr-12">
                {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, idx) => (
                  <span
                    key={`${logo}-${idx}`}
                    className="font-display text-xs font-medium tracking-[0.2em] text-[#b5b2a8] transition hover:text-white sm:text-sm"
                  >
                    {logo}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. OPERATING MODEL (#what-we-do + #process) ================= */}
        <OperatingModelSection />

        {/* ================= 3. PRACTICES (Warm Stone Paper Chapter) ================= */}
        <section id="services" className="chapter-platinum relative overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="platinum" texture="grid-light" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ChapterFrame>
              <ScrollReveal className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-[#0d0e11] sm:text-5xl">
                  Three practices engineered as one revenue system.
                </h2>
                <p className="mt-4 text-base leading-[1.68] text-[#36383f]">
                  Paid acquisition, core software SEO, and sub-second web engineering designed to
                  compound together rather than compete for budget.
                </p>
              </ScrollReveal>

              <div className="mt-12 grid gap-6 lg:grid-cols-12">
                <ScrollReveal className="lg:col-span-7">
                  <ScrollParallax offset={6} className="h-full">
                    <InteractiveCard className="flex h-full flex-col justify-between rounded-xl border border-stone-900/14 bg-[#0e1015] p-7 text-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.34)] sm:p-10">
                      <div>
                        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                          Active Practice
                        </p>
                        <h3 className="mt-4 font-display text-3xl font-semibold text-white sm:text-4xl">
                          Meta Ads Management
                        </h3>
                        <p className="mt-3 max-w-xl text-sm leading-[1.68] text-[#dbd9d1] sm:text-base">
                          Weekly creative testing, clean server-side tracking, landing page alignment,
                          and daily budget governance calibrated to contribution margin.
                        </p>

                        <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
                          {[
                            "Creative briefs and weekly testing sprints",
                            "Server-side CAPI and event deduplication",
                            "Offer-matched conversion landing pages",
                            "MER and contribution-margin reporting",
                          ].map((item) => (
                            <li key={item} className="flex items-start gap-2.5 text-sm text-[#f0eee6]">
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
                        <div className="flex items-center gap-7">
                          <div>
                            <p className="font-display text-xl font-semibold text-white">4.2x</p>
                            <p className="text-[11px] text-[#b5b2a8]">Blended ROAS</p>
                          </div>
                          <div className="h-8 w-px bg-white/12" aria-hidden="true" />
                          <div>
                            <p className="font-display text-xl font-semibold text-[#f3d587]">-38%</p>
                            <p className="text-[11px] text-[#b5b2a8]">Median nCAC</p>
                          </div>
                        </div>

                        <Link
                          href={metaHref}
                          className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200"
                        >
                          <span>View Practice</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </InteractiveCard>
                  </ScrollParallax>
                </ScrollReveal>

                <ScrollReveal delay={0.08} className="lg:col-span-5">
                  <ScrollParallax offset={-6} className="h-full">
                    <InteractiveCard
                      tone="light"
                      className="light-surface-card flex h-full scroll-mt-28 flex-col justify-between rounded-xl p-7 sm:p-10"
                    >
                      <div id="web-design" className="scroll-mt-28">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
                          Opening Next
                        </p>
                        <h3 className="mt-4 font-display text-2xl font-semibold text-[#0d0e11] sm:text-3xl">
                          Web Design &amp; Engineering
                        </h3>
                        <p className="mt-3 text-sm leading-[1.68] text-[#36383f]">
                          Fast marketing sites and landing systems engineered specifically for paid
                          traffic conversion, clear positioning, and clean technical SEO.
                        </p>

                        <ul className="mt-7 space-y-3 border-t border-stone-900/10 pt-6 text-sm font-medium text-[#1b1c20]">
                          <li className="border-b border-stone-900/8 pb-3">
                            Sub-second mobile page load for paid social clicks
                          </li>
                          <li className="border-b border-stone-900/8 pb-3">
                            Custom interactive visuals built without bloating LCP
                          </li>
                          <li>Structured landing templates tuned for conversion tests</li>
                        </ul>
                      </div>

                      <div className="mt-8 border-t border-stone-900/10 pt-5">
                        <Link
                          href={webHref}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0d0e11] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
                        >
                          <span>Explore Web Design</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </InteractiveCard>
                  </ScrollParallax>
                </ScrollReveal>
              </div>

              {/* 3rd Flagship Practice Preview: Advanced SEO in Core Software System */}
              <ScrollReveal delay={0.06}>
                <SeoArchitecturePreview onRequestReview={() => setAuditOpen(true)} />
              </ScrollReveal>
            </ChapterFrame>
          </div>
        </section>

        {/* ================= 4. PROBLEM -> SOLUTION DIAGNOSTIC ================= */}
        <ProblemSolutionSection />

        {/* ================= 5. STANDARD, INDUSTRIES & OPERATOR BENCH ================= */}
        <ReportingContrastSection />

        {/* ================= 6. SELECTED WORK (Sticky Stacking Deck) ================= */}
        <section
          id="case-studies"
          className="chapter-violet relative scroll-mt-24 py-24 sm:py-28"
        >
          <SectionBackdrop theme="violet" texture="rings" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <ScrollReveal className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                  Selected client accounts.
                </h2>
                <p className="mt-3 text-base text-[#dbd9d1]">
                  Measured against store revenue, acquisition cost, and net margin.
                </p>
              </ScrollReveal>
              <Link
                href={`${metaHref}#case-studies`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f3d587] transition hover:text-white"
              >
                <span>See full breakdowns</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <StickyStack className="mt-12 pb-6">
              {CASE_STUDIES.map((study, i) => (
                <StickyStackCard key={study.id} index={i} total={CASE_STUDIES.length}>
                  <InteractiveCard
                    delay={i * 0.05}
                    className="rounded-xl border border-white/12 bg-[#111216] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
                  >
                    <article className="grid overflow-hidden lg:grid-cols-12">
                      <button
                        type="button"
                        onClick={() => setSelectedStudy(study)}
                        className="group relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white lg:col-span-5 lg:aspect-auto lg:min-h-[19.5rem] lg:border-b-0 lg:border-r"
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

        {/* ================= 7. FAQ ================= */}
        <section id="faq" className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="indigo" texture="grid-dark" />
          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal>
              <h2
                id="home-faq-heading"
                className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl"
              >
                Common questions.
              </h2>
            </ScrollReveal>

            <div className="faq-accordion mt-10 space-y-3" aria-labelledby="home-faq-heading">
              {HOME_FAQS.map((faq, idx) => (
                <details key={faq.question} open={idx === 0}>
                  <summary className="text-[15px] font-medium text-white sm:text-base">
                    {faq.question}
                  </summary>
                  <div className="px-5 pb-5 pl-[3.15rem] text-sm leading-[1.68] text-[#dbd9d1]">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 8. CONTACT / REVIEW ================= */}
        <section id="book-audit" className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card rounded-xl p-7 sm:p-10 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-4xl">
                    Start with an honest account review.
                  </h2>
                  <p className="mt-4 text-sm leading-[1.68] text-[#dbd9d1] sm:text-base">
                    Send your website and current monthly spend range. You will get a concise
                    diagnostic covering tracking loss, creative bottlenecks, and realistic scale
                    headroom—or write directly to{" "}
                    <a
                      href={`mailto:${SITE.email}`}
                      className="text-[#f3d587] underline underline-offset-4 hover:text-white"
                    >
                      {SITE.email}
                    </a>
                    .
                  </p>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#070a12]/85 p-5 sm:p-7 lg:col-span-7">
                  <AuditForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta onBookAudit={() => setAuditOpen(true)} />

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </div>
  );
}
