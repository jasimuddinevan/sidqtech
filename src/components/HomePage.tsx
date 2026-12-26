"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Play } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import { CASE_STUDIES, HOME_STATS, type CaseStudy } from "@/lib/site-config";
import { ParticleGlobeCanvas } from "@/components/ParticleGlobeCanvas";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedCounter, ScrollParallax, ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { ChapterFrame, ChapterRail, SpotlightCard } from "@/components/ScrollyEngine";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditForm, AuditModal } from "@/components/AuditModal";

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
  { id: "services", label: "Practice" },
  { id: "case-studies", label: "Work" },
  { id: "book-audit", label: "Contact" },
];

export function HomePage({ region }: HomePageProps) {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, -44]);
  const heroCopyOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.2]);
  const heroOrbScale = useTransform(heroProgress, [0, 1], [1, 1.08]);
  const heroStatsY = useTransform(heroProgress, [0, 1], [0, -20]);

  const metaHref = localizedPath(region, "/meta-ads");

  return (
    <div className="min-h-dvh bg-[#080808] text-[#f4f5f8]">
      <SiteHeader
        region={region}
        activePage="home"
        onBookAudit={() => setAuditOpen(true)}
      />
      <ChapterRail items={HOME_CHAPTERS} />

      <main>
        {/* ================= HERO ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#080808] pt-20 pb-10 sm:pt-24 sm:pb-12"
        >
          {/* Unobstructed Golden Particle City Globe (seamless #080808 matching motion.dev) */}
          <motion.div
            style={{ scale: heroOrbScale }}
            className="relative mx-auto h-[23rem] w-full max-w-6xl sm:h-[30rem] lg:h-[32rem]"
          >
            <ParticleGlobeCanvas />
          </motion.div>

          {/* Editorial Bottom Bar */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-7 border-t border-white/10 pt-7 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-7">
                <h1 className="font-display text-3xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.65rem]">
                  Paid social and web systems built for{" "}
                  <span className="text-amber-300">unit economics</span>.
                </h1>
              </div>

              <div className="lg:col-span-5">
                <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  We run Meta Ads acquisition, server-side tracking, and conversion-focused web
                  builds for operators who judge marketing by net margin.
                </p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={metaHref}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-amber-300 px-6 py-3 text-sm font-semibold text-[#0a0803] transition hover:bg-amber-200"
                  >
                    <span>Meta Ads Practice</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md border-white/15 px-6 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    <span>Request Review</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Core Numbers */}
            <motion.div
              style={{ y: heroStatsY }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
            >
              {HOME_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="liquid-glass-card rounded-lg !border-white/10 !bg-[#0a0907]/82 px-4 py-3.5 text-center sm:px-5 sm:py-4"
                >
                  <p className="font-display text-2xl font-semibold text-white sm:text-3xl">
                    <AnimatedCounter
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                    />
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= CLIENT STRIP ================= */}
        <section
          aria-label="Selected clients"
          className="relative border-y border-white/10 bg-[#0b0d16] py-6"
        >
          <div className="mx-auto max-w-7xl overflow-hidden px-5 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
              <div className="animate-marquee flex w-max gap-14 whitespace-nowrap pr-14">
                {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, idx) => (
                  <span
                    key={`${logo}-${idx}`}
                    className="font-display text-sm font-medium tracking-[0.18em] text-slate-400/80 transition hover:text-white"
                  >
                    {logo}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRACTICE AREAS (Platinum Light Chapter) ================= */}
        <section id="services" className="chapter-platinum relative overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="platinum" texture="grid-light" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ChapterFrame>
              <ScrollReveal className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-5xl">
                  Two practices built around commercial outcomes.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  We keep our scope narrow on purpose: profitable paid acquisition on Meta today,
                  and a dedicated web engineering division opening next.
                </p>
              </ScrollReveal>

              <div className="mt-12 grid gap-6 lg:grid-cols-12">
                {/* Flagship Practice: Meta Ads */}
                <ScrollReveal className="lg:col-span-7">
                  <ScrollParallax offset={16} className="h-full">
                    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-900/12 bg-[#0a0d17] p-7 text-white shadow-[0_28px_70px_-24px_rgba(15,23,42,0.4)] sm:p-10">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300">
                          Active Practice
                        </p>

                        <h3 className="mt-4 font-display text-3xl font-semibold text-white sm:text-4xl">
                          Meta Ads Management
                        </h3>
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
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
                            <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                        <div className="flex items-center gap-7">
                          <div>
                            <p className="font-display text-xl font-semibold text-white">4.2x</p>
                            <p className="text-[11px] text-slate-400">Blended ROAS</p>
                          </div>
                          <div className="h-8 w-px bg-white/10" aria-hidden="true" />
                          <div>
                            <p className="font-display text-xl font-semibold text-white">-38%</p>
                            <p className="text-[11px] text-slate-400">Median nCAC</p>
                          </div>
                        </div>

                        <Link
                          href={metaHref}
                          className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-slate-200"
                        >
                          <span>View Practice</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </ScrollParallax>
                </ScrollReveal>

                {/* Upcoming Practice: Web Engineering */}
                <ScrollReveal delay={0.08} className="lg:col-span-5">
                  <ScrollParallax offset={-16} className="h-full">
                    <div
                      id="web-design"
                      className="light-surface-card flex h-full scroll-mt-28 flex-col justify-between rounded-xl p-7 sm:p-10"
                    >
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">
                          Opening Next
                        </p>

                        <h3 className="mt-4 font-display text-2xl font-semibold text-slate-950 sm:text-3xl">
                          Web Design &amp; Engineering
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          Fast marketing sites and landing systems engineered specifically for paid
                          traffic conversion, clear positioning, and clean technical SEO.
                        </p>

                        <ul className="mt-7 space-y-3 border-t border-slate-900/10 pt-6 text-sm text-slate-800">
                          <li className="border-b border-slate-900/8 pb-3">
                            Sub-second mobile page load for paid social clicks
                          </li>
                          <li className="border-b border-slate-900/8 pb-3">
                            Custom interactive visuals built without bloating LCP
                          </li>
                          <li>
                            Regional routing and structured landing templates
                          </li>
                        </ul>
                      </div>

                      <div className="mt-8 border-t border-slate-900/10 pt-5">
                        <button
                          type="button"
                          onClick={() => setAuditOpen(true)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          <span>Join Waitlist</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </ScrollParallax>
                </ScrollReveal>
              </div>
            </ChapterFrame>
          </div>
        </section>

        {/* ================= SELECTED WORK (Sticky Stacking Deck) ================= */}
        <section
          id="case-studies"
          className="chapter-violet relative scroll-mt-24 py-24 sm:py-28"
        >
          <SectionBackdrop theme="violet" texture="rings" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <ScrollReveal className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                  Selected client accounts.
                </h2>
                <p className="mt-3 text-base text-slate-300">
                  Measured against store revenue, acquisition cost, and net margin.
                </p>
              </ScrollReveal>
              <Link
                href={`${metaHref}#case-studies`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 transition hover:text-white"
              >
                <span>See full breakdowns</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <StickyStack className="mt-12 pb-6">
              {CASE_STUDIES.map((study, i) => (
                <StickyStackCard key={study.id} index={i} total={CASE_STUDIES.length}>
                  <SpotlightCard
                    spotlightColor="rgba(217, 164, 65, 0.1)"
                    className="rounded-xl border border-white/10 bg-[#111114] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)]"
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
                        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-200">
                              {study.industry}
                            </span>
                            <span className="font-mono text-[11px] text-slate-300">
                              {study.duration}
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
                              <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                        <div>
                          <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                            {study.client}
                          </h3>
                          <p className="mt-3 text-base leading-relaxed text-slate-200">
                            {study.headline}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-slate-400">
                            {study.summary}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
                          <div className="grid grid-cols-3 gap-6">
                            {study.secondaryMetrics.map((m) => (
                              <div key={m.label}>
                                <p className="font-display text-lg font-semibold text-white sm:text-xl">
                                  {m.value}
                                </p>
                                <p className="text-[11px] text-slate-400">{m.label}</p>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedStudy(study)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition hover:text-amber-300"
                          >
                            <span>{study.videoLabel}</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </StickyStackCard>
              ))}
            </StickyStack>
          </div>
        </section>

        {/* ================= CONTACT / REVIEW ================= */}
        <section id="book-audit" className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card rounded-xl p-7 sm:p-10 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                    Start with an honest account review.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Send your website and current monthly spend range. You will get a concise
                    diagnostic covering tracking loss, creative bottlenecks, and realistic scale
                    headroom.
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

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </div>
  );
}
