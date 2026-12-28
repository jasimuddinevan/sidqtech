"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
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
  Pause,
  Play,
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
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";

gsap.registerPlugin(ScrollTrigger);

const WHY_HOOK_WORDS: readonly { text: string; accent?: boolean }[] = [
  { text: "Even" },
  { text: "industry-standard" },
  { text: "firewalls" },
  { text: "fail" },
  { text: "when" },
  { text: "autonomous", accent: true },
  { text: "AI", accent: true },
  { text: "probes", accent: true },
  { text: "your" },
  { text: "business", accent: true },
  { text: "logic", accent: true },
  { text: "every", accent: true },
  { text: "minute." },
];

const VECTOR_TO_WINDOW: Record<string, number> = {
  "api-chaining": 0,
  "race-conditions": 2,
  "prompt-hijack": 1,
  "webhook-auth": 3,
  "sdk-drift": 0,
};

const VECTOR_TO_TRACE: Record<string, number> = {
  "api-chaining": 0,
  "race-conditions": 1,
  "prompt-hijack": 2,
  "webhook-auth": 0,
  "sdk-drift": 0,
};

/* ---------- 02. Why It Matters: Kinetic Words + Slow Scroll-Scrubbed Asymmetry Cards ---------- */
export function AasWhyMattersSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = section.querySelectorAll<HTMLElement>("[data-aas-kw]");
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.16, y: 10 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 34%",
              scrub: 0.85,
            },
          }
        );
      }

      const cards = section.querySelectorAll<HTMLElement>("[data-why-card]");
      if (cards.length) {
        gsap.fromTo(
          cards,
          { opacity: 0.18, y: 34 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            stagger: 0.18,
            scrollTrigger: {
              trigger: section,
              start: "top 64%",
              end: "center 48%",
              scrub: 0.85,
            },
          }
        );
      }

      const bars = section.querySelectorAll<HTMLElement>("[data-asymmetry-bar]");
      bars.forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0.12 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: bar,
              start: "top 90%",
              end: "top 46%",
              scrub: 0.85,
            },
          }
        );
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(section.querySelectorAll("[data-aas-kw], [data-why-card]"), { opacity: 1, y: 0 });
      gsap.set(section.querySelectorAll("[data-asymmetry-bar]"), { scaleX: 1 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-it-matters"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
              01 · Why It Matters
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
              {WHY_HOOK_WORDS.map((w, idx) => (
                <span
                  key={`${w.text}-${idx}`}
                  data-aas-kw
                  className={`inline-block mr-[0.26em] will-change-[opacity,transform] ${
                    w.accent ? "text-[#9a6b16]" : ""
                  }`}
                >
                  {w.text}
                </span>
              ))}
            </h2>
          </div>
          <p className="text-[15px] leading-[1.68] text-[#36383f] lg:col-span-4">
            Autonomous models probe newly shipped APIs around the clock—leaving static scans and
            quarterly checklists behind.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {AAS_WHY_SHIFTS.map((item) => (
            <div
              key={item.id}
              data-why-card
              className="will-change-[opacity,transform]"
            >
              <InteractiveCard className="flex h-full flex-col justify-between rounded-xl border border-stone-900/12 bg-white/95 p-6 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-7">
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 03. What Is AAS: Slow Scrubbed Spec Matrix + Lens Focus ---------- */
export function WhatIsAasSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [focusLens, setFocusLens] = useState<"aas" | "legacy">("aas");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const header = section.querySelector<HTMLElement>("[data-aas-what-head]");
      if (header) {
        gsap.fromTo(
          header,
          { opacity: 0.2, y: 26 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              end: "top 40%",
              scrub: 0.85,
            },
          }
        );
      }

      const rows = section.querySelectorAll<HTMLElement>("[data-aas-diff-row]");
      if (rows.length) {
        gsap.fromTo(
          rows,
          { opacity: 0.16, x: -18 },
          {
            opacity: 1,
            x: 0,
            ease: "none",
            stagger: 0.2,
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              end: "center 45%",
              scrub: 0.85,
            },
          }
        );
      }
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(section.querySelectorAll("[data-aas-what-head], [data-aas-diff-row]"), {
        opacity: 1,
        x: 0,
        y: 0,
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="what-is-aas"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div data-aas-what-head className="lg:col-span-5 will-change-[opacity,transform]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              02 · What Is AAS
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              A futureproof security injection methodology.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#dcdad2]">
              AAS (AI-Proof Application Security) is not a passive report. We inject adversarial
              validation, field-level cryptography, and real-time behavioral guards straight into
              your running application.
            </p>

            {/* Interactive Comparison Lens Pills */}
            <div className="mt-7 inline-flex rounded-lg border border-white/12 bg-[#111216] p-1">
              <button
                type="button"
                onClick={() => setFocusLens("aas")}
                className={`rounded-md px-3.5 py-2 font-mono text-[11px] font-medium transition duration-300 ${
                  focusLens === "aas"
                    ? "preserve-light bg-white text-[#050508]"
                    : "text-[#a8a69e] hover:text-white"
                }`}
              >
                Sidq AAS Injection
              </button>
              <button
                type="button"
                onClick={() => setFocusLens("legacy")}
                className={`rounded-md px-3.5 py-2 font-mono text-[11px] font-medium transition duration-300 ${
                  focusLens === "legacy"
                    ? "bg-[#9c4a42]/25 text-[#f2dbd7]"
                    : "text-[#a8a69e] hover:text-white"
                }`}
              >
                Legacy Audit Limits
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216]">
              <div className="grid grid-cols-12 border-b border-white/10 bg-[#0b0c0f]/80 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="col-span-3 text-[#a8a69e]">Layer</span>
                <span
                  className={`col-span-4 transition-opacity duration-300 ${
                    focusLens === "legacy" ? "text-[#e5b3ac]" : "text-[#a8a69e]"
                  }`}
                >
                  Legacy Audit
                </span>
                <span
                  className={`col-span-5 transition-opacity duration-300 ${
                    focusLens === "aas" ? "text-[#f3d587]" : "text-[#a8a69e]"
                  }`}
                >
                  Sidq AAS Injection
                </span>
              </div>
              {AAS_COMPARISON.map((row) => (
                <div
                  key={row.dimension}
                  data-aas-diff-row
                  className="grid grid-cols-12 gap-3 border-b border-white/8 px-5 py-4 text-xs last:border-b-0 sm:text-sm will-change-[opacity,transform]"
                >
                  <div className="col-span-12 font-display font-semibold text-white sm:col-span-3">
                    {row.dimension}
                  </div>
                  <div
                    className={`col-span-12 transition-opacity duration-300 sm:col-span-4 ${
                      focusLens === "legacy" ? "text-[#f0d3cf] opacity-100" : "text-[#a8a69e] opacity-65"
                    }`}
                  >
                    {row.legacy}
                  </div>
                  <div
                    className={`col-span-12 flex items-start gap-2 font-medium transition-opacity duration-300 sm:col-span-5 ${
                      focusLens === "aas" ? "text-[#f2f0e8] opacity-100" : "text-[#a8a69e] opacity-55"
                    }`}
                  >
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

/* ---------- 04. AI Threat Vectors: Animated Chain + Downstream Context Sync ---------- */
export function AiThreatVectorsSection({
  selectedVectorId,
  onSelectVector,
}: {
  selectedVectorId: string;
  onSelectVector: (id: string) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const active =
    AAS_THREAT_VECTORS.find((v) => v.id === selectedVectorId) ?? AAS_THREAT_VECTORS[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = section.querySelector<HTMLElement>("[data-vectors-stage]");
      if (stage) {
        gsap.fromTo(
          stage,
          { opacity: 0.2, y: 32 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 34%",
              scrub: 0.85,
            },
          }
        );
      }
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(section.querySelectorAll("[data-vectors-stage]"), { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  const linkedWindow = AAS_STRESS_WINDOWS[VECTOR_TO_WINDOW[active.id] ?? 0];
  const linkedTrace = AAS_DECODED_TRACES[VECTOR_TO_TRACE[active.id] ?? 0];

  return (
    <section
      id="compromise-vectors"
      ref={sectionRef}
      className="chapter-slate relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div
        data-vectors-stage
        className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              03 · Post-AI Exploit Anatomy
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              How your application gets compromised in the AI era.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-[#dbd9d1]">
            Selecting any threat vector automatically synchronizes downstream Phase 4.3 stress and
            Phase 4.4 decoder views below.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Vector Selector Tabs */}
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
                  onClick={() => onSelectVector(vec.id)}
                  className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left transition duration-300 ${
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
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                      selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Animated Chain Card with SVG Flow Line */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-card flex flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8 lg:min-h-[45rem]">
              <motion.div
                key={active.id}
                initial={{ opacity: 0.35, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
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

                {/* 3-Step Chain with Animated Vertical Trace Stem */}
                <div className="relative mt-6 space-y-3 pl-5">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-5 left-1.5 top-5 w-[1.5px] overflow-hidden rounded-full bg-white/10"
                  >
                    <motion.div
                      key={`stem-${active.id}`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: "top" }}
                      className="h-full w-full bg-gradient-to-b from-[#f3d587] via-[#e5b3ac] to-[#f3d587]"
                    />
                  </div>

                  {active.chain.map((step, sIdx) => (
                    <motion.div
                      key={step.node}
                      initial={{ opacity: 0.35, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: sIdx * 0.14,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[1.16rem] top-5 h-2.5 w-2.5 rounded-full border border-[#050508] bg-[#f3d587]"
                      />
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

              {/* Cross-section sync readout strip */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 font-mono text-[10.5px] text-[#a8a69e]">
                <span>Synced → 4.3 ({linkedWindow.hours}) · 4.4 ({linkedTrace.entryPoint})</span>
                <a
                  href="#continuous-24h-assault"
                  className="text-[#f3d587] underline underline-offset-4 hover:text-white"
                >
                  Inspect downstream trace →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 05. Phase 4.1 & 4.2 GSAP Scroll-Pinned Theatre + Morphing Schematic SVG ---------- */
export function AasOffensiveEngineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const current = AAS_OFFENSIVE_PHASES[phaseIdx] ?? AAS_OFFENSIVE_PHASES[0];

  const selectPhase = (idx: number) => {
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 600);
    lastIdxRef.current = idx;
    setPhaseIdx(idx);
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFraction = idx === 0 ? 0.14 : 0.78;
      const targetY = tr.start + stopFraction * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "auto" });
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, stopFraction)})`;
      }
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const enterEl = enterRef.current;
    if (!section || !pinEl || !enterEl) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const enterTween = gsap.fromTo(
        enterEl,
        { opacity: 0.2, y: 32, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            end: "top 18%",
            scrub: 0.85,
          },
        }
      );

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1150",
        pin: true,
        scrub: 0.85,
        onUpdate: (self) => {
          if (manualLockRef.current) return;
          const p = self.progress;
          const nextIdx = p < 0.5 ? 0 : 1;
          if (nextIdx !== lastIdxRef.current) {
            lastIdxRef.current = nextIdx;
            setPhaseIdx(nextIdx);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, p)})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(enterEl, { opacity: 1, y: 0, scale: 1 });
    });

    return () => {
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      mm.revert();
    };
  }, []);

  return (
    <section
      id="offensive-engine"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] items-center py-20 lg:py-24"
      >
        <SectionBackdrop theme="indigo" texture="dot-dark" />

        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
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

              <div className="relative flex gap-4 pt-2">
                <div
                  aria-hidden="true"
                  className="hidden w-[2px] shrink-0 overflow-hidden rounded-full bg-white/10 lg:block"
                >
                  <div
                    ref={progressBarRef}
                    style={{ transform: "scaleY(0.18)", transformOrigin: "top" }}
                    className="h-full w-full rounded-full bg-[#f3d587]"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  {AAS_OFFENSIVE_PHASES.map((phase, idx) => {
                    const selected = idx === phaseIdx;
                    return (
                      <button
                        key={phase.code}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectPhase(idx)}
                        className={`w-full rounded-xl border p-5 text-left transition duration-300 ${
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
                          <span className="font-mono text-[10.5px] text-[#b5b2a8]">
                            {phase.badge}
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-lg font-semibold text-white">
                          {phase.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Detail Stage + Slow Morphing Pipeline Diagram */}
            <div className="lg:col-span-7">
              <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8 lg:min-h-[34rem]">
                <motion.div
                  key={current.code}
                  initial={{ opacity: 0.35, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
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

                  {/* Animated Architecture Flow Box */}
                  <div className="mt-5 rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
                      {phaseIdx === 0
                        ? "Live Architecture Flow · Sandbox Containment"
                        : "Live AI Loop · Adaptive Payload Synthesis"}
                    </p>
                    <div className="grid grid-cols-3 items-center gap-2 text-center font-mono text-[10.5px]">
                      <div className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-2 text-[#f2f0e8]">
                        {phaseIdx === 0 ? "Digital Twin" : "Schema Parse"}
                      </div>
                      <div className="relative h-px bg-white/15">
                        <motion.span
                          key={`dot-a-${phaseIdx}`}
                          animate={{ x: ["-40%", "40%"] }}
                          transition={{
                            repeat: Infinity,
                            duration: 2.8,
                            ease: "easeInOut",
                            repeatType: "reverse",
                          }}
                          className="absolute -top-1 left-1/2 h-2 w-2 rounded-full bg-[#f3d587]"
                        />
                        <span className="mt-1.5 block text-[9.5px] text-[#f3d587]">
                          {phaseIdx === 0 ? "Telemetry Gate" : "AI Mutate"}
                        </span>
                      </div>
                      <div className="rounded-md border border-amber-300/35 bg-amber-300/10 px-2 py-2 text-[#f3d587]">
                        {phaseIdx === 0 ? "Safe Probe" : "Chain Escalation"}
                      </div>
                    </div>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold leading-[1.2] text-white sm:text-[1.55rem]">
                    {current.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.68] text-[#dcdad2]">
                    {current.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {current.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs leading-[1.6] text-[#f2f0e8] sm:text-sm"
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const WAVE_PATHS: readonly string[] = [
  "M 0 52 C 60 50, 95 26, 160 28 C 225 30, 260 55, 320 50",
  "M 0 54 C 70 48, 120 14, 180 22 C 235 28, 275 18, 320 26",
  "M 0 50 C 45 48, 70 10, 105 44 C 140 8, 175 46, 215 12 C 255 48, 285 20, 320 42",
  "M 0 38 C 65 28, 130 22, 195 36 C 255 48, 285 18, 320 20",
];

/* ---------- 06. Phase 4.3: 24-Hour Continuous Assault + Live Telemetry Wave ---------- */
export function AasContinuous24hSection({
  windowIdx,
  onSelectWindow,
}: {
  windowIdx: number;
  onSelectWindow: (idx: number) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [inView, setInView] = useState(false);

  const windowIdxRef = useRef(windowIdx);
  useEffect(() => {
    windowIdxRef.current = windowIdx;
  }, [windowIdx]);

  const activeWindow = AAS_STRESS_WINDOWS[windowIdx] ?? AAS_STRESS_WINDOWS[0];
  const trackPct = ((windowIdx + 1) / AAS_STRESS_WINDOWS.length) * 100;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2 }
    );
    observer.observe(el);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelectorAll("[data-24h-stage]"),
        { opacity: 0.2, y: 28 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            end: "top 38%",
            scrub: 0.85,
          },
        }
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(el.querySelectorAll("[data-24h-stage]"), { opacity: 1, y: 0 });
    });

    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, []);

  useEffect(() => {
    if (!autoPlay || !inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = window.setInterval(() => {
      onSelectWindow((windowIdxRef.current + 1) % AAS_STRESS_WINDOWS.length);
    }, 6200); // Calm readable pacing
    return () => window.clearInterval(id);
  }, [autoPlay, inView, onSelectWindow]);

  return (
    <section
      id="continuous-24h-assault"
      ref={sectionRef}
      className="chapter-violet relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div
        data-24h-stage
        className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Phase 4.3 · 24-Hour Live Stress Cycle
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              24 hours of uninterrupted adversarial testing.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <p className="max-w-md text-sm leading-[1.68] text-[#dcdad2] lg:text-right">
              Race conditions, cache poisoning, and token revocation drift only surface across real
              time windows—not ten-minute automated scans.
            </p>
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              aria-label={autoPlay ? "Pause 24-hour cycle auto-play" : "Play 24-hour cycle auto-play"}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-[#dcdad2] transition hover:border-white/30 hover:text-white"
            >
              {autoPlay ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause Timeline</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play Timeline</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-10 hidden sm:block">
          <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#a8a69e]">
            <span>00h Continuous Start</span>
            <span className="text-[#f3d587]">Active Window: {activeWindow.hours}</span>
            <span>24h Hardening Handoff</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${trackPct}%` }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#f3d587]/70 to-[#f3d587]"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label="24-hour continuous attack schedule"
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {AAS_STRESS_WINDOWS.map((win, idx) => {
            const selected = idx === windowIdx;
            return (
              <button
                key={win.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setAutoPlay(false);
                  onSelectWindow(idx);
                }}
                className={`flex h-full flex-col justify-between rounded-xl border p-5 text-left transition duration-300 ${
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
                    className={`h-full rounded-full transition-all duration-500 ${
                      selected ? "bg-[#f3d587]" : "bg-white/25"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="liquid-glass-card mt-5 flex min-h-[17rem] items-center rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
          <motion.div
            key={activeWindow.id}
            initial={{ opacity: 0.35, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="grid w-full gap-6 lg:grid-cols-12 lg:items-center"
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

              {/* Live SVG Attack Wave Telemetry */}
              <div className="mt-4 rounded-lg border border-white/10 bg-[#0b0c0f]/80 px-4 py-3">
                <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#a8a69e]">
                  <span>Adversarial Pressure Curve</span>
                  <span className="text-[#f3d587]">Live Telemetry Wave</span>
                </div>
                <svg viewBox="0 0 320 62" className="h-12 w-full text-[#f3d587]" aria-hidden="true">
                  <motion.path
                    key={`wave-${windowIdx}`}
                    d={WAVE_PATHS[windowIdx] ?? WAVE_PATHS[0]}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </div>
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
        </div>
      </div>
    </section>
  );
}

/* ---------- 07. Phase 4.4: Sticky Split Decryptor synced with Vector Choice ---------- */
export function AasDecodingSection({
  traceIdx,
  onSelectTrace,
}: {
  traceIdx: number;
  onSelectTrace: (idx: number) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelectorAll("[data-decode-stage]"),
        { opacity: 0.2, y: 30 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            end: "top 38%",
            scrub: 0.85,
          },
        }
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(el.querySelectorAll("[data-decode-stage]"), { opacity: 1, y: 0 });
    });
    return () => mm.revert();
  }, []);

  const trace = AAS_DECODED_TRACES[traceIdx] ?? AAS_DECODED_TRACES[0];

  return (
    <section
      id="vulnerability-decoding"
      ref={sectionRef}
      className="chapter-slate relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <div
        data-decode-stage
        className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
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
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div
            role="tablist"
            aria-label="Decoded vulnerability traces"
            className="space-y-3 lg:sticky lg:top-28 lg:col-span-5"
          >
            {AAS_DECODED_TRACES.map((item, idx) => {
              const selected = idx === traceIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectTrace(idx)}
                  className={`w-full rounded-xl border p-5 text-left transition duration-300 ${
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

          <div className="lg:col-span-7">
            <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
              <motion.div
                key={trace.id}
                initial={{ opacity: 0.35, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Root-Cause Decoder · {trace.entryPoint}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#e5b3ac]">{trace.severity}</span>
                </div>

                <div className="relative mt-5 space-y-3 pl-5">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-5 left-1.5 top-5 w-[1.5px] overflow-hidden rounded-full bg-white/10"
                  >
                    <motion.div
                      key={`d-stem-${trace.id}`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: "top" }}
                      className="h-full w-full bg-[#f3d587]"
                    />
                  </div>

                  {trace.steps.map((st, idx) => (
                    <motion.div
                      key={st.layer}
                      initial={{ opacity: 0.35, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.12,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[1.16rem] top-5 h-2.5 w-2.5 rounded-full border border-[#050508] bg-[#f3d587]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-[#f3d587]">{st.layer}</span>
                        <span className="text-[#a8a69e]">{st.lineRef}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-[1.6] text-[#ebe9e2] sm:text-sm">
                        {st.detail}
                      </p>
                    </motion.div>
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SEAL_BADGES = [
  "AES-256 · SEALED",
  "ATOMIC · LOCKED",
  "CIRCUIT · GUARDED",
  "CI GATE · PINNED",
] as const;

/* ---------- 08. Phase 4.5: Sticky Layered Futureproof Shield ---------- */
export function AasHardeningStackSection() {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <section
      id="futureproof-hardening"
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
            Phase 4.5 · Futureproof Security Injection
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Encrypted &amp; hardened in real time inside your application.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.68] text-[#dcdad2]">
            Closing today&apos;s bugs isn&apos;t enough. As you scroll, four cryptographic and
            runtime defense layers lock sequentially into an impenetrable shield.
          </p>
        </div>

        <StickyStack className="mt-12 pb-6">
          {AAS_HARDENING_LAYERS.map((layer, idx) => {
            const selected = idx === activeLayer;
            const icons = [Lock, Binary, Activity, ShieldCheck];
            const Icon = icons[idx] ?? ShieldCheck;
            return (
              <StickyStackCard key={layer.id} index={idx} total={AAS_HARDENING_LAYERS.length}>
                <InteractiveCard
                  ariaPressed={selected}
                  onClick={() => setActiveLayer(idx)}
                  className={`rounded-xl border p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] transition duration-300 sm:p-8 ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/12 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                            {layer.layerCode}
                          </span>
                          <Icon className="h-4 w-4 text-[#f3d587]" aria-hidden="true" />
                        </div>
                        <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 font-mono text-[10px] text-[#f3d587]">
                          {SEAL_BADGES[idx]}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                        {layer.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.68] text-[#dcdad2]">
                        {layer.summary}
                      </p>
                      <p className="mt-5 font-mono text-[11px] text-[#f3d587]">
                        Guarantee: {layer.guarantee}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/95 p-5 lg:col-span-6">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#a8a69e]">
                        Controls Injected In Code
                      </p>
                      <ul className="mt-3.5 space-y-2.5">
                        {layer.controls.map((ctrl) => (
                          <li
                            key={ctrl}
                            className="flex items-start gap-2.5 text-xs leading-[1.6] text-[#ebe9e2] sm:text-sm"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                              aria-hidden="true"
                            />
                            <span>{ctrl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </InteractiveCard>
              </StickyStackCard>
            );
          })}
        </StickyStack>
      </div>
    </section>
  );
}

/* ---------- 09. Stack Coverage: Interactive Sector Focus + Scroll Scrubbing ---------- */
export function AasCoverageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedSector, setSelectedSector] = useState<string>("All");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = el.querySelectorAll<HTMLElement>("[data-cov-card]");
      if (cards.length) {
        gsap.fromTo(
          cards,
          { opacity: 0.18, y: 28 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            stagger: 0.14,
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              end: "center 52%",
              scrub: 0.85,
            },
          }
        );
      }
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(el.querySelectorAll("[data-cov-card]"), { opacity: 1, y: 0 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="coverage-governance"
      ref={sectionRef}
      className="chapter-teal relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Stack &amp; Governance
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Engineered for production stacks under strict Rules of Engagement.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-[#dcdad2]">
            Click a stack below to inspect how Layer 01–04 defenses map directly into your
            environment.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {["All", ...AAS_STACK_COVERAGE.map((c) => c.sector)].map((sec) => {
            const active = selectedSector === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSector(sec)}
                className={`rounded-md border px-3.5 py-1.5 font-mono text-[11px] transition duration-300 ${
                  active
                    ? "preserve-light border-amber-300/60 bg-white text-[#050508]"
                    : "border-white/12 bg-[#111216] text-[#c8c5bc] hover:border-white/30 hover:text-white"
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AAS_STACK_COVERAGE.map((card, idx) => {
            const highlighted = selectedSector === "All" || selectedSector === card.sector;
            return (
              <div
                key={card.sector}
                data-cov-card
                className={`will-change-[opacity,transform] transition-opacity duration-300 ${
                  highlighted ? "opacity-100" : "opacity-40"
                }`}
              >
                <InteractiveCard
                  onClick={() => setSelectedSector(card.sector)}
                  className={`flex h-full flex-col justify-between rounded-xl border p-6 transition ${
                    selectedSector === card.sector
                      ? "border-amber-300/50 bg-[#151513]"
                      : "border-white/10 bg-[#111216]"
                  }`}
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
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const AAS_ONBOARDING_STEPS = [
  {
    step: "01",
    timing: "Day 1",
    title: "Threat Brief & NDA",
    detail: "Written Rules of Engagement and strict sandbox boundaries locked upfront.",
  },
  {
    step: "02",
    timing: "Hours 0–24",
    title: "Digital-Twin Stress",
    detail: "Frontier AI runs uninterrupted 24h offensive probing without mutating customer data.",
  },
  {
    step: "03",
    timing: "Code Handoff",
    title: "Encryption Injected",
    detail: "Atomic locks, payload cryptography, and runtime breakers verified by attack replay.",
  },
] as const;

/* ---------- 10a. Scroll-Scrubbed 3-Step Pre-Audit Onboarding Rail ---------- */
export function AasOnboardingRail() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const line = lineRef.current;
    if (!wrap || !line) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 80%",
            end: "center 52%",
            scrub: 0.85,
          },
        }
      );

      gsap.fromTo(
        wrap.querySelectorAll("[data-aas-step]"),
        { opacity: 0.2, y: 20 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          stagger: 0.22,
          scrollTrigger: {
            trigger: wrap,
            start: "top 78%",
            end: "center 50%",
            scrub: 0.85,
          },
        }
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(line, { scaleX: 1 });
      gsap.set(wrap.querySelectorAll("[data-aas-step]"), { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={wrapRef} className="mb-14 border-b border-white/10 pb-12">
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[10px] hidden h-[2px] overflow-hidden rounded-full bg-white/10 md:block"
        >
          <div
            ref={lineRef}
            style={{ transform: "scaleX(0)", transformOrigin: "left" }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#f3d587]/60 to-[#f3d587]"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {AAS_ONBOARDING_STEPS.map((st) => (
            <div
              key={st.step}
              data-aas-step
              className="relative pt-7 will-change-[opacity,transform]"
            >
              <span
                aria-hidden="true"
                className="hidden h-3 w-3 rounded-full border-2 border-[#f3d587] bg-[#050508] md:absolute md:left-0 md:top-[4px] md:block"
              />
              <div className="flex items-center justify-between font-mono text-[11px] text-[#f3d587]">
                <span>STEP {st.step}</span>
                <span className="text-[#a8a69e]">{st.timing}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-white">{st.title}</h3>
              <p className="mt-1.5 text-xs leading-[1.6] text-[#c8c5bc]">{st.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
