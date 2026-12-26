"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Layers,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import {
  CASE_STUDIES,
  HOME_STATS,
  REGION_PROFILES,
  SITE,
  type CaseStudy,
} from "@/lib/site-config";
import { ParticleGlobeCanvas } from "@/components/ParticleGlobeCanvas";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedCounter, ScrollParallax, ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { ChapterFrame, ChapterRail, SpotlightCard } from "@/components/ScrollyEngine";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditForm, AuditModal } from "@/components/AuditModal";

interface HomePageProps {
  region: RegionCode;
}

const PARTNER_LOGOS = [
  "SOLIS BOTANICALS",
  "KAIRO LABS",
  "LEDGERFLOW AI",
  "VERDANT GOODS",
  "AURA ATHLETICS",
  "NORTHSTAR HEALTH",
  "MONOLITH CO",
  "PULSE COMMERCE",
];

const HOME_CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "services", label: "Divisions" },
  { id: "case-studies", label: "Proof" },
  { id: "book-audit", label: "Audit" },
];

export function HomePage({ region }: HomePageProps) {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, -48]);
  const heroCopyOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.2]);
  const heroOrbScale = useTransform(heroProgress, [0, 1], [1, 1.12]);
  const heroStatsY = useTransform(heroProgress, [0, 1], [0, -24]);

  const metaHref = localizedPath(region, "/meta-ads");
  const profile = REGION_PROFILES[region];

  return (
    <div className="min-h-dvh bg-[#050508] text-[#f4f5f8]">
      <SiteHeader
        region={region}
        activePage="home"
        onBookAudit={() => setAuditOpen(true)}
      />
      <ChapterRail items={HOME_CHAPTERS} />

      <main>
        {/* ================= HERO (motion.dev-style Unobstructed Golden Particle City Globe) ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#060608] pt-20 pb-10 sm:pt-24 sm:pb-12"
        >
          <div className="noise-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

          {/* Upper Unobstructed Golden Particle City Globe Stage */}
          <motion.div
            style={{ scale: heroOrbScale }}
            className="relative mx-auto h-[22rem] w-full max-w-5xl px-2 sm:h-[29rem] lg:h-[31rem]"
          >
            <ParticleGlobeCanvas />
          </motion.div>

          {/* Lower Editorial Bar (exact motion.dev balance — zero text covering the globe!) */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-7 border-t border-white/10 pt-7 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1 text-[11px] font-medium text-amber-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d]" />
                  <span>{SITE.tagline}</span>
                  <span className="text-amber-200/40" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[10px] uppercase text-amber-300">
                    {profile.shortLabel}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]">
                  Revenue-engineered{" "}
                  <span className="bg-gradient-to-r from-amber-100 via-amber-300 to-orange-400 bg-clip-text text-transparent">
                    Meta Ads
                  </span>{" "}
                  &amp; AI-powered web systems.
                </h1>
              </div>

              <div className="lg:col-span-5">
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  We partner with ambitious brands across major global markets—pairing high-velocity
                  Meta advertising with sub-second conversion websites built for measurable profit.
                </p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={metaHref}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-6 py-3 text-sm font-semibold text-[#0a0803] shadow-[0_14px_36px_-12px_rgba(251,191,36,0.5)] transition hover:brightness-105"
                  >
                    <span>Explore Meta Ads System</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md border-amber-200/20 px-6 py-3 text-sm font-medium text-white transition hover:border-amber-300/45 hover:bg-amber-400/10"
                  >
                    <span>Book Strategy Call</span>
                    <ArrowUpRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Trust Stats Strip */}
            <motion.div
              style={{ y: heroStatsY }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
            >
              {HOME_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="liquid-glass-card rounded-lg !border-amber-200/12 !bg-[#0a0907]/80 px-4 py-3.5 text-center sm:px-5 sm:py-4"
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

        {/* ================= BRAND MARQUEE ================= */}
        <section
          aria-label="Brands we help scale"
          className="relative border-y border-white/10 bg-gradient-to-r from-[#080b19] via-[#101631] to-[#080b19] py-7"
        >
          <div className="mx-auto max-w-7xl overflow-hidden px-5 sm:px-6 lg:px-8">
            <p className="mb-5 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
              Trusted by fast-scaling e-commerce &amp; SaaS teams
            </p>
            <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              <div className="animate-marquee flex w-max gap-12 whitespace-nowrap pr-12">
                {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, idx) => (
                  <span
                    key={`${logo}-${idx}`}
                    className="font-display text-sm font-semibold tracking-[0.2em] text-slate-400/75 transition hover:text-white"
                  >
                    {logo}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= SPECIALIZED LANDING PAGES BENTO (Crisp Platinum Chapter) ================= */}
        <section id="services" className="chapter-platinum relative overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="platinum" texture="grid-light" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ChapterFrame>
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-700">
                Specialized Divisions
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-slate-950 sm:text-5xl">
                Two disciplines built to multiply each other.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                We focus deeply rather than spreading thin. Explore our flagship Meta Ads division
                today, and preview our upcoming AI-Powered Web Design studio.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              {/* Primary Flagship Card: Deep Obsidian Anchor inside Light Chapter */}
              <ScrollReveal className="lg:col-span-7">
                <ScrollParallax offset={18} className="h-full">
                <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-slate-900/10 bg-gradient-to-br from-[#0a0e1f] via-[#0d1228] to-[#080c18] p-7 text-white shadow-[0_28px_70px_-24px_rgba(15,23,42,0.42)] sm:p-9">
                  <div
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl transition duration-500 group-hover:bg-cyan-400/20"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Now Accepting Partners
                      </span>
                      <span className="font-mono text-xs text-slate-500">01 / FLAGSHIP</span>
                    </div>

                    <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
                      <Target className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <h3 className="mt-5 font-display text-3xl font-semibold text-white sm:text-4xl">
                      Meta Ads Scaling Architecture
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                      Full-funnel Facebook &amp; Instagram growth powered by weekly creative testing
                      sprints, server-side CAPI attribution, and profit-guardrail scaling rules.
                    </p>

                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {[
                        "Weekly UGC & motion creative sprints",
                        "Server-side CAPI 9.0+ event matching",
                        "Dedicated CRO offer landing pages",
                        "Contribution-margin & MER reporting",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="font-display text-xl font-semibold text-white">4.2x</p>
                        <p className="text-[11px] text-slate-400">Avg. Blended ROAS</p>
                      </div>
                      <div className="h-8 w-px bg-white/10" aria-hidden="true" />
                      <div>
                        <p className="font-display text-xl font-semibold text-white">-38%</p>
                        <p className="text-[11px] text-slate-400">Median CPA Drop</p>
                      </div>
                    </div>

                    <Link
                      href={metaHref}
                      className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#050508] transition hover:bg-indigo-100"
                    >
                      <span>Visit Meta Ads Page</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                </ScrollParallax>
              </ScrollReveal>

              {/* Secondary Card: Crisp White Architectural Card */}
              <ScrollReveal delay={0.1} className="lg:col-span-5">
                <ScrollParallax offset={-18} className="h-full">
                <div
                  id="web-design"
                  className="light-surface-card group relative flex h-full scroll-mt-28 flex-col justify-between overflow-hidden rounded-xl p-7 sm:p-9"
                >
                  <div
                    className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-violet-400/18 blur-3xl transition duration-500 group-hover:bg-indigo-400/22"
                    aria-hidden="true"
                  />
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-600/20 bg-violet-50 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-violet-700">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Launching Next
                      </span>
                      <span className="font-mono text-xs text-slate-400">02 / STUDIO</span>
                    </div>

                    <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-700">
                      <Cpu className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-semibold text-slate-950 sm:text-3xl">
                      AI-Powered Web Design
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      Flagship brand websites and high-speed conversion funnels engineered with 3D
                      liquid motion, Next.js edge speed, and AI-accelerated prototyping.
                    </p>

                    <div className="mt-6 space-y-3">
                      {[
                        {
                          icon: Zap,
                          title: "Sub-Second Edge Performance",
                          desc: "Built for mobile paid-traffic conversions.",
                        },
                        {
                          icon: Layers,
                          title: "Interactive 3D & Scroll Systems",
                          desc: "Custom WebGL shaders that command trust.",
                        },
                        {
                          icon: TrendingUp,
                          title: "Geo-Personalized Experiences",
                          desc: "Tailored US / regional funnels via edge IP.",
                        },
                      ].map((feat) => (
                        <div
                          key={feat.title}
                          className="flex items-start gap-3 rounded-lg border border-slate-900/8 bg-slate-50/90 p-3"
                        >
                          <feat.icon
                            className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{feat.title}</p>
                            <p className="text-xs text-slate-600">{feat.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 mt-8 border-t border-slate-900/10 pt-5">
                    <button
                      type="button"
                      onClick={() => setAuditOpen(true)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-900/15 bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <span>Join Priority Waitlist</span>
                      <ArrowUpRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                </ScrollParallax>
              </ScrollReveal>
            </div>
            </ChapterFrame>
          </div>
        </section>

        {/* ================= FEATURED CASE STUDIES (Deep Violet Nebula Chapter) ================= */}
        <section
          id="case-studies"
          className="chapter-violet relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="violet" texture="rings" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <ScrollReveal className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                  Selected Proof
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                  Real systems. Verified growth.
                </h2>
              </ScrollReveal>
              <Link
                href={`${metaHref}#case-studies`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 transition hover:text-white"
              >
                <span>View all Meta Ads breakdowns</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {CASE_STUDIES.map((study, i) => (
                <ScrollReveal key={study.id} delay={i * 0.08}>
                  <SpotlightCard
                    spotlightColor={`${study.accentFrom}33`}
                    className="liquid-glass-card group flex h-full flex-col rounded-xl transition duration-300 hover:border-white/25"
                  >
                  <article className="flex h-full flex-col">
                    {/* Clickable Video Thumbnail */}
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/8 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-400"
                      style={{
                        background: `radial-gradient(circle at 22% 25%, ${study.accentFrom}55, transparent 58%), radial-gradient(circle at 82% 78%, ${study.accentTo}44, transparent 52%), #080914`,
                      }}
                    >
                      <div className="absolute inset-0 flex flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                          <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md">
                            {study.industry}
                          </span>
                          <span className="rounded-full bg-black/50 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-md">
                            {study.duration}
                          </span>
                        </div>

                        <div className="flex items-end justify-between">
                          <div>
                            <p className="font-display text-3xl font-semibold text-white">
                              {study.metricValue}
                            </p>
                            <p className="text-[11px] uppercase tracking-wider text-slate-200/80">
                              {study.metricLabel}
                            </p>
                          </div>
                          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition group-hover:scale-110 group-hover:bg-white group-hover:text-[#050508]">
                            <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-white">
                          {study.client}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {study.headline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedStudy(study)}
                        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 transition hover:text-white"
                      >
                        <span>{study.videoLabel}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= FINAL AUDIT CTA (Midnight Teal Aurora Chapter) ================= */}
        <section id="book-audit" className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28">
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card relative overflow-hidden rounded-xl p-7 sm:p-10 lg:p-14">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                    Start With Clarity
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                    Get a custom growth teardown—before spending a dollar with us.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Share your site and monthly Meta spend. We&apos;ll send a concise Loom video
                    showing where budget is leaking, which creative angles to test next, and how
                    we&apos;d scale profitably.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                      3 New Partner Slots / Month
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                      24h Turnaround
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#070812]/80 p-5 sm:p-7 lg:col-span-7">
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
