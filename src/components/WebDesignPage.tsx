"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import {
  SITE,
  WEB_DESIGN_CAPABILITIES,
  WEB_DESIGN_FAQS,
  WEB_DESIGN_PROCESS,
  WEB_DESIGN_SYSTEMS,
} from "@/lib/site-config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { ScrollReveal } from "@/components/ScrollReveal";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ChapterRail } from "@/components/ScrollyEngine";
import { AuditForm, AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";

interface WebDesignPageProps {
  region: RegionCode;
}

const WEB_CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "web-design-systems", label: "Systems" },
  { id: "capabilities", label: "Standards" },
  { id: "process", label: "Timeline" },
  { id: "faq", label: "FAQ" },
  { id: "book-audit", label: "Waitlist" },
];

const BENCHMARKS = [
  { label: "Mobile Largest Contentful Paint", template: "3.4s – 5.2s", sidq: "0.9s – 1.1s" },
  { label: "Cumulative Layout Shift (CLS)", template: "0.18+", sidq: "0.00" },
  { label: "Conversion Event Tracking", template: "Browser pixel only", sidq: "Server CAPI + Webhooks" },
  { label: "Landing Angle Iteration", template: "Rebuilt per campaign", sidq: "Modular templates" },
];

export function WebDesignPage({ region }: WebDesignPageProps) {
  const [selectedSystemId, setSelectedSystemId] = useState<string>(WEB_DESIGN_SYSTEMS[0].id);
  const [auditOpen, setAuditOpen] = useState(false);

  const activeSystem =
    WEB_DESIGN_SYSTEMS.find((item) => item.id === selectedSystemId) ?? WEB_DESIGN_SYSTEMS[0];

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="web-design"
        onBookAudit={() => setAuditOpen(true)}
      />
      <ChapterRail items={WEB_CHAPTERS} />

      <main>
        {/* ================= 1. HERO ================= */}
        <section
          id="hero"
          className="chapter-indigo relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <p className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                  Opening Next · Cohort Waitlist
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.032em] text-white sm:text-6xl lg:text-[4rem]">
                  Web systems engineered for{" "}
                  <span className="text-[#f3d587]">paid-traffic conversion</span> and speed.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-[1.68] text-[#dcdad2] sm:text-lg">
                  {SITE.name} builds focused landing systems and flagship Next.js sites with
                  sub-second mobile loads, dual-theme clarity, and clean server-side tracking from
                  day one.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Get free review</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#web-design-systems"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    <span>Explore Architecture</span>
                  </a>
                </div>
              </motion.div>

              {/* Right Performance Spec Comparison */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <InteractiveCard className="liquid-glass-card rounded-xl border-white/12 bg-[#111216] p-6 sm:p-7">
                  <div className="border-b border-white/10 pb-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                      Engineering Benchmark
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-white">
                      Template Site vs. {SITE.name} Build
                    </p>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    {BENCHMARKS.map((row) => (
                      <div
                        key={row.label}
                        className="rounded-lg border border-white/8 bg-[#0b0c0f]/80 p-3.5"
                      >
                        <p className="text-xs font-medium text-[#d8d6ce]">{row.label}</p>
                        <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="font-mono text-[11px] text-[#a8a69e]">Typical</p>
                            <p className="mt-0.5 font-mono text-[#c4c1b8]">{row.template}</p>
                          </div>
                          <div>
                            <p className="font-mono text-[11px] text-[#f3d587]">{SITE.name}</p>
                            <p className="mt-0.5 font-mono font-semibold text-white">{row.sidq}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </InteractiveCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= 2. INTERACTIVE SYSTEM ARCHITECTURE ================= */}
        <section
          id="web-design-systems"
          className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="teal" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                  Three layers designed to work together.
                </h2>
                <p className="mt-3 text-base leading-[1.68] text-[#dbd9d1]">
                  Select any layer below to inspect the architecture, engineering stack, and target
                  performance standard.
                </p>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Web design system layers"
              >
                {WEB_DESIGN_SYSTEMS.map((sys) => {
                  const active = sys.id === activeSystem.id;
                  return (
                    <button
                      key={sys.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSystemId(sys.id)}
                      className={`rounded-md border px-4 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                        active
                          ? "border-amber-300/50 bg-[#151513] text-[#f3d587]"
                          : "border-white/12 bg-[#111216] text-[#dbd9d1] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {sys.label}
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>

            <div className="mt-10" role="tabpanel">
              <div className="liquid-glass-card rounded-xl border-white/12 bg-[#111216] p-7 sm:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSystem.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-10 lg:grid-cols-12 lg:items-center"
                  >
                    <div className="lg:col-span-7">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                        {activeSystem.label}
                      </p>
                      <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-4xl">
                        {activeSystem.title}
                      </h3>
                      <p className="mt-4 max-w-2xl text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                        {activeSystem.summary}
                      </p>

                      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                        {activeSystem.stack.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2.5 text-sm text-[#f2f0e8]"
                          >
                            <Check
                              className="h-4 w-4 shrink-0 text-[#f3d587]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid gap-3 lg:col-span-5">
                      {activeSystem.outcomes.map((outcome) => (
                        <div
                          key={outcome.label}
                          className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b0c0f]/80 px-5 py-4"
                        >
                          <span className="text-xs font-medium text-[#b5b2a8]">
                            {outcome.label}
                          </span>
                          <span className="font-display text-xl font-semibold text-[#f3d587]">
                            {outcome.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. CAPABILITIES (Warm Stone Paper Chapter) ================= */}
        <section
          id="capabilities"
          className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="platinum" texture="grid-light" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-[#0d0e11] sm:text-5xl">
                Built like a revenue asset, not a brochure.
              </h2>
              <p className="mt-3 text-base leading-[1.68] text-[#36383f]">
                Every visual choice, font scale, and interaction serves clarity, speed, and
                buyer confidence.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WEB_DESIGN_CAPABILITIES.map((cap, idx) => (
                <InteractiveCard
                  key={cap.title}
                  tone="light"
                  delay={idx * 0.05}
                  className="light-surface-card flex h-full flex-col rounded-xl p-6"
                >
                  <span className="font-mono text-[11px] font-semibold text-[#9a6b16]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0d0e11]">
                    {cap.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#36383f]">
                    {cap.description}
                  </p>
                </InteractiveCard>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 4. DELIVERY TIMELINE ================= */}
        <section
          id="process"
          className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="slate" texture="diag" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                From positioning audit to production launch.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {WEB_DESIGN_PROCESS.map((item, idx) => (
                <InteractiveCard
                  key={item.step}
                  delay={idx * 0.05}
                  className="flex h-full flex-col rounded-xl border border-white/12 bg-[#111216] p-6"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                    {item.step} · {item.phase}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                    {item.description}
                  </p>
                </InteractiveCard>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 5. FAQ ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />
          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <ScrollReveal>
              <h2
                id="web-faq-heading"
                className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl"
              >
                Common questions.
              </h2>
            </ScrollReveal>

            <div className="faq-accordion mt-10 space-y-3" aria-labelledby="web-faq-heading">
              {WEB_DESIGN_FAQS.map((faq, idx) => (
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

        {/* ================= 6. WAITLIST / REVIEW FORM ================= */}
        <section
          id="book-audit"
          className="chapter-teal relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="teal" texture="dot-dark" />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="liquid-glass-card rounded-xl p-7 sm:p-10 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-4xl">
                    Reserve early cohort access.
                  </h2>
                  <p className="mt-4 text-sm leading-[1.68] text-[#dbd9d1] sm:text-base">
                    Share your current site and timeline. Mention landing pages or a full site
                    rebuild in your notes—we reply within one business day.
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
      <MobileStickyCta onBookAudit={() => setAuditOpen(true)} label="Web Design & Engineering" />
      <AuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </div>
  );
}
