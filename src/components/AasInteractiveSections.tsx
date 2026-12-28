"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  Binary,
  Check,
  Clock,
  Cpu,
  Lock,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  AAS_COMPARISON,
  AAS_DECODED_TRACES,
  AAS_HARDENING_LAYERS,
  AAS_OFFENSIVE_PHASES,
  AAS_STACK_COVERAGE,
  AAS_STRESS_WINDOWS,
  AAS_THREAT_VECTORS,
  AAS_WHY_SHIFTS,
} from "@/lib/aas-config";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";

gsap.registerPlugin(ScrollTrigger);

/* ---------- 02. Why It Matters (#why-it-matters) ---------- */
export function AasWhyMattersSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const bars = section.querySelectorAll<HTMLElement>("[data-asymmetry-bar]");
      bars.forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0.14 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: bar,
              start: "top 88%",
              end: "top 48%",
              scrub: 0.45,
            },
          }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-it-matters"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
              01 · Why It Matters
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
              AI is getting offensive faster than security teams can patch.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.68] text-[#36383f] lg:col-span-5">
            Even industry-standard architecture and perimeter firewalls are being compromised
            because autonomous models probe logic continuously while security audits remain static.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {AAS_WHY_SHIFTS.map((item, idx) => (
            <InteractiveCard
              key={item.id}
              delay={idx * 0.05}
              className="flex h-full flex-col justify-between rounded-xl border border-stone-900/12 bg-white/90 p-6 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between border-b border-stone-900/10 pb-3.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                    {item.label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#7f2a23]">
                    {item.exposurePct}% missed by static tools
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5a5c62]">
                      Pre-AI Assumption
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-[#23252b]">
                      {item.legacyTitle}
                    </p>
                    <p className="mt-1 text-xs leading-[1.6] text-[#4c4f57]">
                      {item.legacyDetail}
                    </p>
                  </div>

                  <div className="border-t border-stone-900/10 pt-4">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#9a6b16]">
                      Post-AI Reality
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-[#0d0e11]">
                      {item.postAiTitle}
                    </p>
                    <p className="mt-1 text-xs leading-[1.6] text-[#36383f]">
                      {item.postAiDetail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-900/10">
                  <div
                    data-asymmetry-bar
                    style={{ width: `${item.exposurePct}%`, transformOrigin: "left" }}
                    className="h-full rounded-full bg-gradient-to-r from-[#9a6b16] to-[#b42318]"
                  />
                </div>
              </div>
            </InteractiveCard>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 03. What Is AAS (#what-is-aas) ---------- */
export function WhatIsAasSection() {
  return (
    <section
      id="what-is-aas"
      className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              02 · What Is AAS
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              A futureproof security injection methodology.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#dcdad2]">
              AAS (AI-Proof Application Security) is not a one-off checkbox audit. We combine
              autonomous adversarial testing with direct architectural hardening—encrypting your
              system with futureproof cryptography and real-time behavioral guards.
            </p>
          </ScrollReveal>

          <div className="lg:col-span-7">
            <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216]">
              <div className="grid grid-cols-12 border-b border-white/10 bg-[#0b0c0f]/80 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="col-span-3 text-[#a8a69e]">Layer</span>
                <span className="col-span-4 text-[#a8a69e]">Legacy Audit</span>
                <span className="col-span-5 text-[#f3d587]">Sidq AAS Injection</span>
              </div>
              {AAS_COMPARISON.map((row) => (
                <div
                  key={row.dimension}
                  className="grid grid-cols-12 gap-3 border-b border-white/8 px-5 py-4 text-xs last:border-b-0 sm:text-sm"
                >
                  <div className="col-span-12 font-display font-semibold text-white sm:col-span-3">
                    {row.dimension}
                  </div>
                  <div className="col-span-12 text-[#a8a69e] sm:col-span-4">{row.legacy}</div>
                  <div className="col-span-12 flex items-start gap-2 font-medium text-[#f2f0e8] sm:col-span-5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]" aria-hidden="true" />
                    <span>{row.aas}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 04. AI Threat Vectors Interactive Explorer (#compromise-vectors) ---------- */
export function AiThreatVectorsSection() {
  const [selectedId, setSelectedId] = useState<string>(AAS_THREAT_VECTORS[0].id);
  const active =
    AAS_THREAT_VECTORS.find((v) => v.id === selectedId) ?? AAS_THREAT_VECTORS[0];

  return (
    <section
      id="compromise-vectors"
      className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
            03 · Post-AI Exploit Anatomy
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            How your application gets compromised in the AI era.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.68] text-[#dbd9d1]">
            Inspect five real-world exploit chains offensive AI models construct when applications
            rely solely on perimeter rules.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Fixed-proportion Left Vector Selector Tabs (zero resize jump) */}
          <div
            role="tablist"
            aria-label="AI exploit vectors"
            className="flex flex-col gap-2.5 lg:col-span-5"
          >
            {AAS_THREAT_VECTORS.map((vec) => {
              const selected = vec.id === active.id;
              return (
                <button
                  key={vec.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(vec.id)}
                  className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left transition ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/10 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <span
                      className={`font-mono text-[10.5px] uppercase tracking-[0.14em] ${
                        selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                      }`}
                    >
                      {vec.tag}
                    </span>
                    <p className="mt-1 font-display text-base font-semibold text-white">
                      {vec.title}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Animated Exploit Chain Readout */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-card min-h-[34rem] rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                        {active.tag} · Active Chain Simulation
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                        {active.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-[1.68] text-[#dcdad2]">{active.summary}</p>

                  {/* 3-Step Animated Exploit Path */}
                  <div className="mt-6 space-y-3">
                    {active.chain.map((step, sIdx) => (
                      <motion.div
                        key={step.node}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.26, delay: sIdx * 0.06 }}
                        className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                            {step.node}
                          </span>
                          <span className="rounded-full border border-[#dca59e]/30 bg-[#9c4a42]/18 px-2.5 py-0.5 font-mono text-[10.5px] text-[#f0d3cf]">
                            {step.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-[1.6] text-[#ebe9e2] sm:text-sm">
                          {step.action}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#dca59e]/25 bg-[#9c4a42]/10 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#e5b3ac]">
                        Business Exposure
                      </p>
                      <p className="mt-1 text-xs leading-[1.55] text-[#f5ecea]">
                        {active.realImpact}
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-300/25 bg-amber-300/8 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#f3d587]">
                        AAS Defense Lock
                      </p>
                      <p className="mt-1 text-xs leading-[1.55] text-[#f2f0e8]">
                        {active.defenseLock}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 05. Phase 4.1 & 4.2 Sticky Split-Stage (#offensive-engine) ---------- */
export function AasOffensiveEngineSection() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const current = AAS_OFFENSIVE_PHASES[phaseIdx] ?? AAS_OFFENSIVE_PHASES[0];

  return (
    <section
      id="offensive-engine"
      className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="dot-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Header + Equal-Sized Phase Selector Cards */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                04 · How We Perform AAS
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Real offensive pressure—safely sandboxed, AI-amplified.
              </h2>
              <p className="mt-3 text-sm leading-[1.68] text-[#dcdad2]">
                We test attack paths even threat actors and conventional scanners never think of.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {AAS_OFFENSIVE_PHASES.map((phase, idx) => {
                const selected = idx === phaseIdx;
                return (
                  <button
                    key={phase.code}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPhaseIdx(idx)}
                    className={`w-full rounded-xl border p-5 text-left transition ${
                      selected
                        ? "border-amber-300/45 bg-[#151513]"
                        : "border-white/10 bg-[#111216] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${
                          selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                        }`}
                      >
                        {phase.code}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#b5b2a8]">{phase.badge}</span>
                    </div>
                    <p className="mt-1.5 font-display text-lg font-semibold text-white">
                      {phase.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Primary Detail Stage */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                      {phaseIdx === 0 ? (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Cpu className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {current.code} · {current.label}
                      </span>
                    </span>
                    <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 font-mono text-[10.5px] text-[#f3d587]">
                      {current.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold leading-[1.2] text-white sm:text-[1.65rem]">
                    {current.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-[15px]">
                    {current.summary}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {current.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm leading-[1.6] text-[#f2f0e8]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 06. Phase 4.3: 24-Hour Continuous Assault (#continuous-24h-assault) ---------- */
export function AasContinuous24hSection() {
  const [windowIdx, setWindowIdx] = useState(0);
  const activeWindow = AAS_STRESS_WINDOWS[windowIdx] ?? AAS_STRESS_WINDOWS[0];

  return (
    <section
      id="continuous-24h-assault"
      className="chapter-violet relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Phase 4.3 · 24-Hour Live Stress Cycle
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              24 hours of uninterrupted adversarial testing.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-[#dcdad2]">
            Race conditions, cache poisoning, and token revocation drift only surface across real
            time windows—not ten-minute automated scans.
          </p>
        </ScrollReveal>

        {/* Interactive 24h Scrub Timeline Tabs */}
        <div
          role="tablist"
          aria-label="24-hour continuous attack schedule"
          className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {AAS_STRESS_WINDOWS.map((win, idx) => {
            const selected = idx === windowIdx;
            return (
              <button
                key={win.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setWindowIdx(idx)}
                className={`flex h-full flex-col justify-between rounded-xl border p-5 text-left transition ${
                  selected
                    ? "border-amber-300/45 bg-[#151513]"
                    : "border-white/10 bg-[#111216] hover:border-white/25"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className={selected ? "text-[#f3d587]" : "text-[#a8a69e]"}>
                      {win.hours}
                    </span>
                    <Clock
                      className={`h-3.5 w-3.5 ${
                        selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 font-display text-base font-semibold text-white">
                    {win.phase}
                  </p>
                </div>
                <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: selected ? "100%" : "25%" }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected ? "bg-[#f3d587]" : "bg-white/25"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Time Window Telemetry Panel */}
        <div className="liquid-glass-card mt-5 rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeWindow.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-6 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                  {activeWindow.hours} · {activeWindow.phase}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  {activeWindow.headline}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-[#dcdad2]">
                  {activeWindow.summary}
                </p>
              </div>

              <div className="space-y-3 lg:col-span-5">
                <div className="grid grid-cols-2 gap-3">
                  {activeWindow.telemetry.map((t) => (
                    <div
                      key={t.metric}
                      className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-3.5"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
                        {t.metric}
                      </p>
                      <p className="mt-1 font-display text-base font-semibold text-white">
                        {t.reading}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#f3d587]">
                    Surfaces Isolated
                  </p>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[#ebe9e2]">
                    {activeWindow.surfacesCaught.join(" · ")}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------- 07. Phase 4.4: Decoding Bottlenecks & Loopholes (#vulnerability-decoding) ---------- */
export function AasDecodingSection() {
  const [traceIdx, setTraceIdx] = useState(0);
  const trace = AAS_DECODED_TRACES[traceIdx] ?? AAS_DECODED_TRACES[0];

  return (
    <section
      id="vulnerability-decoding"
      className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Phase 4.4 · Vulnerability Decoding
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Decoding every bottleneck, loophole, and chain.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-[#dcdad2]">
            Zero false-positive alert fatigue. We reconstruct exact exploit paths down to the module,
            middleware assumption, and database isolation line.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Trace Picker */}
          <div
            role="tablist"
            aria-label="Decoded vulnerability traces"
            className="space-y-3 lg:col-span-5"
          >
            {AAS_DECODED_TRACES.map((item, idx) => {
              const selected = idx === traceIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTraceIdx(idx)}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/10 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#f3d587]">{item.entryPoint}</span>
                    <span className="rounded border border-[#dca59e]/35 bg-[#9c4a42]/18 px-2 py-0.5 text-[10px] text-[#f0d3cf]">
                      {item.severity}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-base font-semibold text-white">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Decoded Call-Graph Readout */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={trace.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                      <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Root-Cause Decoder · {trace.entryPoint}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#e5b3ac]">{trace.severity}</span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {trace.steps.map((st) => (
                      <div
                        key={st.layer}
                        className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="text-[#f3d587]">{st.layer}</span>
                          <span className="text-[#a8a69e]">{st.lineRef}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-[1.6] text-[#ebe9e2] sm:text-sm">
                          {st.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-xs sm:text-sm">
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#e5b3ac]">
                        Decoded Bottleneck:{" "}
                      </span>
                      <span className="text-[#f5ecea]">{trace.bottleneck}</span>
                    </div>
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#f3d587]">
                        Verified Fix:{" "}
                      </span>
                      <span className="text-[#f2f0e8]">{trace.fixSummary}</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 08. Phase 4.5: Applying Futureproof Encryption & Defense (#futureproof-hardening) ---------- */
export function AasHardeningStackSection() {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <section
      id="futureproof-hardening"
      className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
            Phase 4.5 · Futureproof Security Injection
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Encrypted &amp; hardened in real time inside your application.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.68] text-[#dcdad2]">
            Closing today&apos;s bugs isn&apos;t enough. We inject four layered cryptographic and
            runtime defenses built to hold as offensive AI grows stronger.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {AAS_HARDENING_LAYERS.map((layer, idx) => {
            const selected = idx === activeLayer;
            const icons = [Lock, Binary, Activity, ShieldCheck];
            const Icon = icons[idx] ?? ShieldCheck;
            return (
              <InteractiveCard
                key={layer.id}
                delay={idx * 0.05}
                ariaPressed={selected}
                onClick={() => setActiveLayer(idx)}
                className={`flex h-full flex-col justify-between rounded-xl border p-6 transition sm:p-7 ${
                  selected
                    ? "border-amber-300/45 bg-[#151513]"
                    : "border-white/10 bg-[#111216] hover:border-white/25"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {layer.layerCode}
                    </span>
                    <Icon className="h-4 w-4 text-[#f3d587]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-white">
                    {layer.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">{layer.summary}</p>

                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                    {layer.controls.map((ctrl) => (
                      <li
                        key={ctrl}
                        className="flex items-start gap-2 text-xs leading-[1.55] text-[#ebe9e2]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                          aria-hidden="true"
                        />
                        <span>{ctrl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-[#f3d587]">
                  Guarantee: {layer.guarantee}
                </p>
              </InteractiveCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- 09. Stack Coverage & Rules of Engagement (#coverage-governance) ---------- */
export function AasCoverageSection() {
  return (
    <section
      id="coverage-governance"
      className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Stack &amp; Governance
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Engineered for production stacks under strict Rules of Engagement.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-[#dcdad2]">
            Mutual NDA, explicit target boundaries, rollback safety, and zero customer-data
            exfiltration before any test begins.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AAS_STACK_COVERAGE.map((card, idx) => (
            <InteractiveCard
              key={card.sector}
              delay={idx * 0.05}
              className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#111216] p-6"
            >
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#f3d587]">
                  Coverage 0{idx + 1}
                </p>
                <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                  {card.sector}
                </h3>
                <p className="mt-2.5 text-xs leading-[1.65] text-[#dcdad2]">{card.scope}</p>
              </div>
              <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-[#a8a69e]">
                {card.stack}
              </p>
            </InteractiveCard>
          ))}
        </div>
      </div>
    </section>
  );
}
