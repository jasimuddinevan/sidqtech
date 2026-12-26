"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  Flame,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import {
  CASE_STUDIES,
  CLIENT_REVIEWS,
  META_FAQS,
  META_PILLARS,
  REGION_PROFILES,
  ROADMAP_PHASES,
  type CaseStudy,
} from "@/lib/site-config";
import { LiquidOrbCanvas } from "@/components/LiquidOrbCanvas";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  AnimatedCounter,
  ScrollParallax,
  ScrollReveal,
  ScrollRoadmapTrack,
} from "@/components/ScrollReveal";
import { RoiCalculator } from "@/components/RoiCalculator";
import { CaseStudyModal } from "@/components/CaseStudyModal";
import { AuditForm, AuditModal } from "@/components/AuditModal";

interface MetaAdsPageProps {
  region: RegionCode;
}

const SPARK_BARS = [28, 36, 31, 48, 44, 59, 64, 72, 68, 86, 92, 100];

export function MetaAdsPage({ region }: MetaAdsPageProps) {
  const [activePillarId, setActivePillarId] = useState<string>(META_PILLARS[0].id);
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroLeftY = useTransform(heroProgress, [0, 1], [0, -40]);
  const heroRightY = useTransform(heroProgress, [0, 1], [0, 32]);
  const heroOrbScale = useTransform(heroProgress, [0, 1], [1, 1.1]);

  const profile = REGION_PROFILES[region];
  const activePillar =
    META_PILLARS.find((p) => p.id === activePillarId) ?? META_PILLARS[0];

  return (
    <div className="min-h-dvh bg-[#050508] text-[#f4f5f8]">
      <SiteHeader
        region={region}
        activePage="meta-ads"
        onBookAudit={() => setAuditOpen(true)}
      />

      <main>
        {/* ================= HERO (Asymmetric Dark Liquid Glass + Live Telemetry Panel) ================= */}
        <section
          ref={heroRef}
          className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 sm:pt-32"
        >
          <motion.div style={{ scale: heroOrbScale }} className="absolute inset-0">
            <LiquidOrbCanvas variant="meta" />
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              {/* Left Copy */}
              <motion.div
                style={{ y: heroLeftY }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <div className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200">
                  <Flame className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Meta Ads Scaling System</span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] uppercase text-indigo-300">
                    {profile.shortLabel}
                  </span>
                </div>

                <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.15rem]">
                  Turn Meta Ads into a{" "}
                  <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-emerald-200 bg-clip-text text-transparent">
                    predictable profit engine.
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  We don&apos;t guess with boosted posts or vanity platform ROAS. We engineer
                  creative testing sprints, server-side CAPI attribution, and high-speed conversion
                  funnels built to scale spend cleanly.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#050508] shadow-[0_14px_40px_-10px_rgba(255,255,255,0.35)] transition hover:bg-indigo-100"
                  >
                    <span>Get Free Ad Account Audit</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#case-studies"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    <Play className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Watch Case Studies</span>
                  </a>
                </div>

                {/* Micro Trust Strip */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    $18.4M+ ad spend managed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    9.1/10 avg. CAPI match quality
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    No long-term lock-ins
                  </span>
                </div>
              </motion.div>

              {/* Right Floating Liquid-Glass Telemetry Widget */}
              <motion.div
                style={{ y: heroRightY }}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <div className="liquid-glass-card rounded-xl !bg-[#070812]/80 p-6 backdrop-blur-2xl sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                        Account Snapshot · 90 Days
                      </p>
                      <p className="mt-0.5 font-display text-base font-semibold text-white">
                        Solis Botanicals (Scaled)
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-300">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      +192% Rev
                    </span>
                  </div>

                  {/* Primary Metric Row */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-white/8 bg-[#070812]/75 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        Blended ROAS
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-white">
                        <AnimatedCounter value={4.6} decimals={1} suffix="x" />
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-300">
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        vs. 2.4x baseline
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/8 bg-[#070812]/75 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        Cost / Acquisition
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-cyan-200">
                        <AnimatedCounter value={38} decimals={0} prefix="-" suffix="%" />
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-cyan-300">
                        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                        $24.10 avg. CPA
                      </p>
                    </div>
                  </div>

                  {/* Animated Bar Sparkline */}
                  <div className="mt-5 rounded-lg border border-white/8 bg-[#070812]/65 p-4">
                    <div className="mb-3 flex items-center justify-between text-[11px]">
                      <span className="font-mono uppercase tracking-wider text-slate-400">
                        Weekly Attributed Revenue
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
                            duration: 0.55,
                            delay: 0.3 + idx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ height: `${height}%`, transformOrigin: "bottom" }}
                          className={`flex-1 rounded-t-md ${
                            idx >= 9
                              ? "bg-gradient-to-t from-indigo-500 via-cyan-400 to-emerald-300 shadow-[0_0_16px_rgba(34,211,238,0.45)]"
                              : "bg-gradient-to-t from-indigo-600/40 to-indigo-400/75"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                    <span>CAPI Signal Health</span>
                    <span className="font-mono text-emerald-300">9.4 / 10 · DEDUPED</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= PROBLEM VS ENGINEERED SYSTEM ================= */}
        <section className="border-t border-white/6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="mx-auto max-w-3xl text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Why Most Campaigns Stall
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Stop feeding broken data to the auction.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                CPM inflation didn&apos;t break Meta Ads—outdated account structures, stale
                creatives, and weak post-click tracking did.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              {/* Old Way */}
              <ScrollReveal>
                <ScrollParallax offset={16} className="h-full">
                <div className="h-full rounded-xl border border-rose-500/20 bg-gradient-to-b from-rose-950/20 to-[#08090f] p-7 sm:p-9">
                  <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    The Typical Agency Setup
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                    Budget leaks hidden behind vanity screenshots
                  </h3>
                  <ul className="mt-6 space-y-3.5 text-sm text-slate-300">
                    {[
                      "Overlapping ad sets bidding against each other and inflating CPMs",
                      "Same 3 creatives left running until frequency spikes & CPA doubles",
                      "Browser-only pixels losing 30–40% of conversion signal after iOS updates",
                      "Cold paid traffic dumped onto slow, unfocused product homepages",
                      "Monthly PDF reports celebrating clicks instead of net profit margin",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </ScrollParallax>
              </ScrollReveal>

              {/* Vexora Way */}
              <ScrollReveal delay={0.1}>
                <ScrollParallax offset={-16} className="h-full">
                <div className="liquid-glass-card h-full rounded-xl border-indigo-400/25 bg-gradient-to-b from-indigo-950/35 to-[#080a13] p-7 sm:p-9">
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    The VEXORA Architecture
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                    One unified system engineered for scale
                  </h3>
                  <ul className="mt-6 space-y-3.5 text-sm text-slate-200">
                    {[
                      "Consolidated CBO & Advantage+ structure built for algorithmic learning",
                      "Weekly creative sprint pipeline scoring hook rate, hold rate & CVR",
                      "Server-side CAPI + CRM offline feedback driving 9.0+ match quality",
                      "Message-matched landing pages engineered for sub-second mobile load",
                      "Live MER & contribution-margin dashboards reviewed every single week",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </ScrollParallax>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE 4-PILLAR ARCHITECTURE ================= */}
        <section className="border-t border-white/6 bg-[#070810]/60 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Inside The Engine
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Four pillars behind every profitable scale.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              {/* Interactive Pillar Selector */}
              <div
                className="flex flex-col gap-3 lg:col-span-5"
                role="tablist"
                aria-label="Meta Ads architecture pillars"
              >
                {META_PILLARS.map((pillar) => {
                  const selected = pillar.id === activePillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActivePillarId(pillar.id)}
                      className={`group flex w-full items-center justify-between gap-4 rounded-lg border p-5 text-left transition ${
                        selected
                          ? "border-indigo-400/45 bg-gradient-to-r from-indigo-500/18 via-violet-500/10 to-transparent shadow-[0_0_30px_-10px_rgba(99,102,241,0.5)]"
                          : "border-white/8 bg-white/[0.02] hover:border-white/18 hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            selected ? "text-cyan-300" : "text-slate-500"
                          }`}
                        >
                          {pillar.number}
                        </span>
                        <span
                          className={`font-display text-lg font-medium ${
                            selected ? "text-white" : "text-slate-300 group-hover:text-white"
                          }`}
                        >
                          {pillar.label}
                        </span>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition ${
                          selected
                            ? "translate-x-0.5 text-cyan-300"
                            : "text-slate-600 group-hover:text-slate-300"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Active Pillar Detail Panel */}
              <div className="lg:col-span-7" role="tabpanel">
                <motion.div
                  key={activePillar.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass-card flex h-full flex-col justify-between rounded-xl p-7 sm:p-9"
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-indigo-300">
                      <BarChart3 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>Pillar {activePillar.number}</span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {activePillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                      {activePillar.description}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {activePillar.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-200">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                    {activePillar.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-md border border-white/8 bg-[#070812]/70 p-3.5"
                      >
                        <p className="font-display text-lg font-semibold text-white sm:text-xl">
                          {metric.value}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{metric.label}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE ROAS CALCULATOR ================= */}
        <section id="calculator" className="scroll-mt-24 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal>
              <RoiCalculator onBookAudit={() => setAuditOpen(true)} />
            </ScrollReveal>
          </div>
        </section>

        {/* ================= VIDEO CASE STUDIES ================= */}
        <section
          id="case-studies"
          className="scroll-mt-24 border-t border-white/6 bg-[#070810]/60 py-24 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Case Study Videos
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Watch how we unlock repeatable scale.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                Click any card to open the full video walkthrough, account bottleneck analysis, and
                exact architecture deployed.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {CASE_STUDIES.map((study, idx) => (
                <ScrollReveal key={study.id} delay={idx * 0.08}>
                  <article className="liquid-glass-card group flex h-full flex-col overflow-hidden rounded-xl transition duration-300 hover:border-white/22">
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/8 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-400"
                      style={{
                        background: `radial-gradient(circle at 24% 25%, ${study.accentFrom}60, transparent 58%), radial-gradient(circle at 80% 78%, ${study.accentTo}46, transparent 52%), #080914`,
                      }}
                    >
                      <div className="absolute inset-0 flex flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                          <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md">
                            {study.industry}
                          </span>
                          <span className="rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-md">
                            {study.duration}
                          </span>
                        </div>
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="font-display text-3xl font-semibold text-white">
                              {study.metricValue}
                            </p>
                            <p className="text-[11px] uppercase tracking-wider text-slate-200/85">
                              {study.metricLabel}
                            </p>
                          </div>
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-[#050508]">
                            <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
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
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {study.secondaryMetrics.map((m) => (
                            <div
                              key={m.label}
                              className="rounded-lg border border-white/6 bg-white/[0.025] px-2.5 py-2"
                            >
                              <p className="font-mono text-xs font-semibold text-white">
                                {m.value}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-400">{m.label}</p>
                            </div>
                          ))}
                        </div>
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
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CLIENT REVIEWS ================= */}
        <section className="py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Founder Reviews
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Built on trust and net revenue.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {CLIENT_REVIEWS.map((review, idx) => (
                <ScrollReveal key={review.author} delay={idx * 0.08}>
                  <blockquote className="liquid-glass-card flex h-full flex-col justify-between rounded-xl p-7">
                    <div>
                      <span className="inline-flex rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
                        {review.result}
                      </span>
                      <p className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                        &ldquo;{review.quote}&rdquo;
                      </p>
                    </div>
                    <footer className="mt-7 flex items-center gap-3 border-t border-white/8 pt-5">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/40 to-cyan-500/40 font-mono text-xs font-semibold text-white ring-1 ring-white/15"
                        aria-hidden="true"
                      >
                        {review.avatarInitials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{review.author}</p>
                        <p className="text-xs text-slate-400">{review.role}</p>
                      </div>
                    </footer>
                  </blockquote>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 90-DAY ROADMAP ================= */}
        <section
          id="process"
          className="scroll-mt-24 border-t border-white/6 bg-[#070810]/60 py-24 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                90-Day Scaling Roadmap
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Exactly what happens after we partner.
              </h2>
            </ScrollReveal>

            <ScrollRoadmapTrack className="mt-12">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {ROADMAP_PHASES.map((step, idx) => (
                <ScrollReveal key={step.phase} delay={idx * 0.08}>
                  <div className="liquid-glass-card relative flex h-full flex-col justify-between rounded-xl p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-300">
                          {step.phase}
                        </span>
                        <span className="font-mono text-xs text-slate-600">0{idx + 1}</span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                        {step.description}
                      </p>
                    </div>
                    <ul className="mt-6 space-y-2 border-t border-white/8 pt-4">
                      {step.deliverables.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-xs text-slate-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              ))}
            </div>
            </ScrollRoadmapTrack>
          </div>
        </section>

        {/* ================= FAQ ACCORDION (Native <details>) ================= */}
        <section id="faq" className="scroll-mt-24 py-24 sm:py-28">
          <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                Frequently Asked
              </p>
              <h2
                id="meta-faq-heading"
                className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl"
              >
                Clear answers before we talk.
              </h2>
            </ScrollReveal>

            <div className="faq-accordion mt-12 space-y-3" aria-labelledby="meta-faq-heading">
              {META_FAQS.map((faq, idx) => (
                <details key={faq.question} open={idx === 0}>
                  <summary className="text-sm sm:text-base">{faq.question}</summary>
                  <div className="px-5 pb-5 pl-[3.15rem] text-sm leading-relaxed text-slate-300">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ================= FINAL HIGH-CONVERTING CTA ================= */}
        <section id="book-audit" className="scroll-mt-24 pb-24 pt-6 sm:pb-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card relative overflow-hidden rounded-xl p-7 sm:p-10 lg:p-14">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/18 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Zero-Risk Growth Audit
                  </div>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                    Ready to scale Meta Ads like an industry leader?
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Request your bespoke account audit. You&apos;ll receive a focused video teardown
                    highlighting wasted spend, creative gaps, CAPI improvements, and a realistic
                    90-day scaling plan.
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

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </div>
  );
}
