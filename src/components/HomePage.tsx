"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, FileText, Play } from "lucide-react";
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
import { KineticStatement } from "@/components/KineticStatement";
import { OperatingTheatre } from "@/components/OperatingTheatre";
import { TriPracticeSystem } from "@/components/TriPracticeSystem";
import { BeforeAfterStage } from "@/components/BeforeAfterStage";
import { EditorialLedger } from "@/components/EditorialLedger";
import { IndustriesMotionBand } from "@/components/IndustriesMotionBand";
import { OperatorSlideStack } from "@/components/OperatorSlideStack";
import { WhatHappensNextSection } from "@/components/WhatHappensNextSection";
import { GuidedReviewForm } from "@/components/GuidedReviewForm";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedCounter, ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { InteractiveCard } from "@/components/InteractiveCard";
import { KeynoteMediaMask, StickyStack, StickyStackCard } from "@/components/StickyStack";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditModal } from "@/components/AuditModal";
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
  // Smooth scroll handoff from hero straight into the Kinetic Statement (no hard cut)
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, -28]);
  const heroGlobeY = useTransform(heroProgress, [0, 1], [0, -42]);
  const heroGlobeScale = useTransform(heroProgress, [0, 1], [1, 0.9]);
  const heroGlobeOpacity = useTransform(heroProgress, [0, 0.9], [1, 0.42]);

  const metaHref = localizedPath(region, "/meta-ads");
  const webHref = localizedPath(region, "/web-engineering");
  const aasHref = localizedPath(region, "/post-ai-application-security");
  const seoHref = localizedPath(region, "/seo-in-core-software-system");

  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <SiteHeader
        region={region}
        activePage="home"
        onBookAudit={() => setAuditOpen(true)}
      />
      <main>
        {/* ================= 1. HERO (Open Globe + 3D Ribbons + Scroll Handoff) ================= */}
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
                    className="liquid-glass-pill inline-flex items-center justify-center rounded-md border-white/15 px-6 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    Meta Ads Practice
                  </Link>
                </div>
              </motion.div>

              {/* Right Open Globe Stage */}
              <motion.div
                style={{ y: heroGlobeY, scale: heroGlobeScale, opacity: heroGlobeOpacity }}
                initial={{ opacity: 0.01, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center lg:col-span-7"
              >
                <div
                  aria-label="Global client coverage globe"
                  className="relative mx-auto h-[19rem] w-[19rem] sm:h-[25rem] sm:w-[25rem] lg:h-[clamp(24rem,58vh,32rem)] lg:w-[clamp(24rem,58vh,32rem)]"
                >
                  <ParticleGlobeCanvas
                    ambient
                    showControls={false}
                    showLabels
                    focusPhi={activeRegionObj.phi}
                  />
                </div>

                <div className="relative z-20 mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0b0c0f]/72 px-3 py-1.5 backdrop-blur-md">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-400">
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
                        className={`rounded-md border px-3 py-1 font-mono text-[11px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                          selected
                            ? "border-amber-300/45 bg-amber-300/12 text-[#f3d587]"
                            : "border-white/12 bg-[#0d0d10]/75 text-stone-300 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <span className="hidden font-mono text-[11px] text-stone-400 sm:inline">
                    {activeRegionObj.hubs}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Partner Strip + Subtle Vertical Scroll Pull Cue */}
          <div className="relative z-10 mx-auto mt-14 w-full max-w-7xl px-5 sm:px-6 lg:mt-10 lg:px-8">
            <div className="flex flex-col items-center gap-5 border-t border-white/10 pt-6">
              <div className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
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

              <a
                href="#track-record"
                aria-label="Scroll to key metrics"
                className="group hidden items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#a8a69e] transition hover:text-[#f3d587] sm:inline-flex"
              >
                <span className="relative h-6 w-[1.5px] overflow-hidden rounded-full bg-white/15">
                  <span className="scroll-cue-dot absolute left-0 top-0 h-2.5 w-full rounded-full bg-[#f3d587]" />
                </span>
                <span>Scroll to explore</span>
              </a>
            </div>
          </div>
        </section>

        {/* ================= 1b. CLEAN METRICS BAND (Moved below hero for breathing room) ================= */}
        <section
          id="track-record"
          aria-label="Key performance track record"
          className="chapter-indigo relative border-b border-white/10 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-y-10 md:grid-cols-4 md:gap-y-0">
              {HOME_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="md:border-r md:border-white/10 md:px-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                >
                  <p className="font-display text-3xl font-semibold tracking-[-0.028em] text-white tabular-nums sm:text-4xl lg:text-[2.65rem]">
                    <AnimatedCounter
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                    />
                  </p>
                  <p className="mt-2 text-xs font-medium tracking-[0.02em] text-[#b5b2a8] sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 2. KINETIC STATEMENT (Word-by-Word Scroll Illumination) ================= */}
        <KineticStatement />

        {/* ================= 3. PINNED OPERATING THEATRE (300vh GSAP Scroll-Scrub) ================= */}
        <OperatingTheatre />

        {/* ================= 4. CLOSED-LOOP TRI-PRACTICE SYSTEM + CORE SOFTWARE SEO ================= */}
        <TriPracticeSystem
          metaHref={metaHref}
          webHref={webHref}
          seoHref={seoHref}
          onRequestSeoReview={() => setAuditOpen(true)}
        />

        {/* ================= 4b. AAS PRACTICE ENTRY BAND ================= */}
        <section
          aria-label="AI-Proof Application Security practice"
          className="chapter-indigo border-y border-white/10 py-10 sm:py-12"
        >
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                Security Engineering · AAS
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                AI-Proof Application Security for revenue &amp; core software systems.
              </h2>
              <p className="mt-1.5 text-sm leading-[1.6] text-[#c8c5bc]">
                24-hour frontier AI adversarial stress testing in an isolated digital-twin sandbox
                followed by futureproof encryption and runtime logic locks.
              </p>
            </div>
            <Link
              href={aasHref}
              className="group inline-flex shrink-0 items-center gap-2 rounded-md border border-white/18 bg-white/6 px-5 py-3 text-sm font-medium text-white transition hover:border-amber-300/45 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <span>Explore AAS Protocol</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* ================= 5. BEFORE <-> AFTER TRANSFORMATION SCRUBBER ================= */}
        <BeforeAfterStage />

        {/* ================= 6. EDITORIAL HAIRLINE LEDGER ================= */}
        <EditorialLedger />

        {/* ================= 6b. WHO WE WORK WITH (Expanding Motion Panels) ================= */}
        <IndustriesMotionBand />

        {/* ================= 6c. OPERATOR BENCH (Pinned 3-Slide Sticky Stack) ================= */}
        <OperatorSlideStack />

        {/* ================= 7. SELECTED WORK (Keynote Clip-Path Stacking Deck) ================= */}
        <section
          id="case-studies"
          className="chapter-violet relative scroll-mt-24 py-24 sm:py-32"
        >
          <SectionBackdrop theme="violet" texture="rings" />
          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <ScrollReveal className="max-w-2xl">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                  Verified Case Outcomes
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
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
                    delay={i * 0.04}
                    className="rounded-xl border border-white/12 bg-[#111216] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
                  >
                    <article className="grid overflow-hidden lg:grid-cols-12">
                      <KeynoteMediaMask className="lg:col-span-5">
                        <button
                          type="button"
                          onClick={() => setSelectedStudy(study)}
                          className="group relative aspect-[16/10] h-full w-full overflow-hidden border-b border-white/10 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-300 lg:aspect-auto lg:min-h-[20rem] lg:border-b-0 lg:border-r"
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
                      </KeynoteMediaMask>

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
                                <p className="text-[11px] font-medium text-[#b5b2a8]">
                                  {m.label}
                                </p>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedStudy(study)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f3d587] transition hover:text-white"
                          >
                            <span>{study.videoUrl ? study.videoLabel : "Read Breakdown"}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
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

        {/* ================= 8. STICKY SPLIT FAQ (Borderless Hairline Accordion) ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 py-24 sm:py-32"
        >
          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                  Questions
                </p>
                <h2
                  id="home-faq-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl"
                >
                  Common questions.
                </h2>
                <p className="mt-4 text-sm leading-[1.68] text-[#c8c5bc]">
                  Straight answers on budgets, signal integrity, and timelines. Need specifics?{" "}
                  <a
                    href={`mailto:${SITE.email}`}
                    className="font-medium text-[#f3d587] underline underline-offset-4 hover:text-white"
                  >
                    {SITE.email}
                  </a>
                </p>
              </div>

              <div
                className="faq-accordion faq-hairline lg:col-span-8"
                aria-labelledby="home-faq-heading"
              >
                {HOME_FAQS.map((faq, idx) => (
                  <details key={faq.question} open={idx === 0}>
                    <summary className="text-[15px] font-medium text-white sm:text-base">
                      {faq.question}
                    </summary>
                    <div className="pb-6 pl-[2.05rem] pr-4 text-sm leading-[1.7] text-[#dbd9d1]">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 9. WHAT HAPPENS NEXT (Scroll-Scrubbed 3-Step Timeline) ================= */}
        <WhatHappensNextSection />

        {/* ================= 10. FREE REVIEW BOX (Clean Standalone Form) ================= */}
        <section
          id="book-audit"
          className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <GuidedReviewForm />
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
