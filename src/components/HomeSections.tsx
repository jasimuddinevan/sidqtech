"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Minus } from "lucide-react";
import {
  HOME_HOOK_PILLARS,
  HOME_INDUSTRIES,
  HOME_PROBLEM_SOLUTIONS,
  HOME_PROCESS_STEPS,
  HOME_REPORTING_CONTRAST,
  LEADERSHIP_ROLES,
} from "@/lib/site-config";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";

/* ---------- 1. Unified Operating Model (#what-we-do + #process) ---------- */
export function OperatingModelSection() {
  const [activeId, setActiveId] = useState<string>(HOME_HOOK_PILLARS[0].id);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const active =
    HOME_HOOK_PILLARS.find((p) => p.id === activeId) ?? HOME_HOOK_PILLARS[0];
  const activePhase = HOME_PROCESS_STEPS[phaseIdx] ?? HOME_PROCESS_STEPS[0];
  const progressPct = ((phaseIdx + 1) / HOME_PROCESS_STEPS.length) * 100;

  return (
    <section
      id="what-we-do"
      className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
              Most agencies sell activity. We take responsibility for acquisition economics.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.68] text-[#dbd9d1] lg:col-span-5">
            Paid media only compounds when diagnosis, execution, and reporting work as one linked
            system. Select any stage below to see how it connects to the next.
          </p>
        </ScrollReveal>

        {/* Connected 3-card framework with scroll-drawn connector & focus dimming */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-1/2 hidden h-px -translate-y-1/2 overflow-hidden bg-white/10 lg:block"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "left" }}
              className="h-full w-full bg-gradient-to-r from-stone-500/40 via-[#f3d587]/80 to-stone-500/40"
            />
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {HOME_HOOK_PILLARS.map((pillar, idx) => {
              const selected = pillar.id === active.id;
              return (
                <div key={pillar.id} className="relative h-full">
                  <InteractiveCard
                    delay={idx * 0.06}
                    ariaPressed={selected}
                    onClick={() => setActiveId(pillar.id)}
                    className={`flex h-full flex-col justify-between rounded-xl border p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-7 ${
                      selected
                        ? "border-amber-300/50 bg-[#151513] opacity-100"
                        : "border-white/12 bg-[#111216] opacity-75 hover:border-white/25 hover:opacity-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-xs font-semibold tracking-[0.14em] ${
                            selected ? "text-[#f3d587]" : "text-[#b5b2a8]"
                          }`}
                        >
                          {pillar.step}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b5b2a8]">
                          {pillar.metric}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-semibold text-white sm:text-2xl">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                        {pillar.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                      <span className={selected ? "font-medium text-[#f3d587]" : "text-[#b5b2a8]"}>
                        {pillar.output}
                      </span>
                      <ArrowRight
                        className={`h-3.5 w-3.5 transition-transform ${
                          selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </InteractiveCard>

                  {/* Context bridge caret connecting active card straight to detail panel */}
                  {selected && (
                    <motion.span
                      layoutId="framework-caret"
                      transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                      className="pointer-events-none mx-auto hidden h-3 w-[2px] bg-[#f3d587] lg:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Linked framework readout */}
        <div className="mt-5 rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0.01, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                opacity: 0.01,
                y: -8,
                transition: { duration: 0.24, ease: "easeIn" },
              }}
              className="grid gap-4 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-3">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                  Stage {active.step} · {active.metric}
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {active.output}
                </p>
              </div>
              <p className="text-sm leading-[1.7] text-[#e5e3db] sm:text-[15px] lg:col-span-9">
                {active.detail}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Compact Working Cadence merged directly into Operating Model */}
        <div id="process" className="mt-14 scroll-mt-24 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                Working Cadence
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-white sm:text-3xl">
                Four-phase execution sequence.
              </h3>
            </div>
            <p className="font-mono text-xs text-[#f3d587]">
              Phase 0{phaseIdx + 1} / 0{HOME_PROCESS_STEPS.length}
            </p>
          </div>

          <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[#f3d587]"
            />
          </div>

          <div
            className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            role="tablist"
            aria-label="Working cadence phases"
          >
            {HOME_PROCESS_STEPS.map((item, idx) => {
              const reached = idx <= phaseIdx;
              const current = idx === phaseIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  onClick={() => setPhaseIdx(idx)}
                  className={`rounded-xl border p-4 text-left transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    current
                      ? "border-amber-300/45 bg-[#151513] text-white"
                      : "border-white/10 bg-[#111216] text-[#dbd9d1] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${
                        current ? "text-[#f3d587]" : "text-[#b5b2a8]"
                      }`}
                    >
                      {item.phase}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        reached ? "bg-[#f3d587]" : "bg-white/20"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 font-display text-base font-semibold text-white">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhase.step}
                initial={{ opacity: 0.01, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0.01,
                  y: -8,
                  transition: { duration: 0.24, ease: "easeIn" },
                }}
                className="grid gap-5 lg:grid-cols-12 lg:items-center"
              >
                <p className="text-sm leading-[1.68] text-[#e5e3db] lg:col-span-6">
                  {activePhase.summary}
                </p>
                <ul className="grid gap-2.5 sm:grid-cols-3 lg:col-span-6">
                  {activePhase.deliverables.map((del) => (
                    <li
                      key={del}
                      className="flex items-start gap-2 rounded-lg border border-white/8 bg-[#0b0c0f]/80 px-3 py-2.5 text-xs leading-[1.45] text-[#f2f0e8]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                        aria-hidden="true"
                      />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Interactive Problem -> Solution Diagnostic ---------- */
export function ProblemSolutionSection() {
  const [selectedId, setSelectedId] = useState<string>(HOME_PROBLEM_SOLUTIONS[0].id);
  const current =
    HOME_PROBLEM_SOLUTIONS.find((item) => item.id === selectedId) ?? HOME_PROBLEM_SOLUTIONS[0];

  return (
    <section id="problems" className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
      <SectionBackdrop theme="teal" texture="dot-dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
            How we untangle common growth leaks.
          </h2>
          <p className="mt-3 text-base leading-[1.68] text-[#dbd9d1]">
            Click any bottleneck to inspect what usually causes it and how we fix it operationally.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Problem Selector Stack */}
          <div className="flex flex-col gap-3 lg:col-span-5" role="tablist" aria-label="Growth problems">
            {HOME_PROBLEM_SOLUTIONS.map((item, idx) => {
              const active = item.id === current.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setSelectedId(item.id)}
                  className={`relative flex w-full items-start justify-between gap-4 overflow-hidden rounded-xl border p-5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? "border-amber-300/50 bg-[#151513] text-white opacity-100"
                      : "border-white/10 bg-[#111216] text-[#dbd9d1] opacity-78 hover:border-white/25 hover:text-white hover:opacity-100"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="problem-indicator"
                      transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                      className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-[#f3d587]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 font-mono text-xs font-semibold ${
                        active ? "text-[#f3d587]" : "text-[#a8a69e]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-medium leading-[1.5] sm:text-[15px]">
                      {item.problem}
                    </span>
                  </div>
                  <ArrowRight
                    className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
                      active ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                    }`}
                    aria-hidden="true"
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Linked Solution Readout Card */}
          <div className="lg:col-span-7" role="tabpanel">
            <div className="flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-7 sm:p-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0.01, y: 12 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0.01,
                    y: -8,
                    transition: { duration: 0.24, ease: "easeIn" },
                  }}
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#dca59e]">
                      Symptom
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold text-white">
                      {current.symptom}
                    </p>

                    <div className="mt-7 grid gap-5 sm:grid-cols-2">
                      <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-5">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#b5b2a8]">
                          Root Cause
                        </p>
                        <p className="mt-2.5 text-sm leading-[1.68] text-[#dcdad2]">
                          {current.cause}
                        </p>
                      </div>

                      <div className="rounded-lg border border-amber-300/25 bg-[#151513] p-5">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3d587]">
                          How Sidq Tech Fixes It
                        </p>
                        <p className="mt-2.5 text-sm leading-[1.68] text-[#f2f0e8]">
                          {current.fix}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b5b2a8]">
                        {current.metricLabel}
                      </p>
                      <p className="mt-0.5 font-display text-lg font-semibold text-[#f3d587]">
                        {current.metricValue}
                      </p>
                    </div>
                    <a
                      href="#book-audit"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition hover:text-[#f3d587]"
                    >
                      <span>Check this on your account</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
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

/* ---------- 3. Connected 4-Stage Process ---------- */
export function ProcessFlowSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const progressPct = ((activeIdx + 1) / HOME_PROCESS_STEPS.length) * 100;

  return (
    <section id="process" className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
      <SectionBackdrop theme="slate" texture="diag" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
              Our working cadence.
            </h2>
            <p className="mt-3 text-base leading-[1.68] text-[#dbd9d1]">
              Every engagement follows the same four-stage progression. Click any phase to trace
              what gets delivered and when.
            </p>
          </div>
          <p className="font-mono text-xs text-[#f3d587]">
            Phase 0{activeIdx + 1} / 0{HOME_PROCESS_STEPS.length}
          </p>
        </ScrollReveal>

        {/* Interactive connected progress rail */}
        <div className="mt-10 hidden h-[2px] w-full overflow-hidden rounded-full bg-white/10 lg:block">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-[#f3d587]"
          />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {HOME_PROCESS_STEPS.map((item, idx) => {
            const reached = idx <= activeIdx;
            const current = idx === activeIdx;
            return (
              <InteractiveCard
                key={item.step}
                delay={idx * 0.05}
                ariaPressed={current}
                onClick={() => setActiveIdx(idx)}
                className={`flex h-full flex-col justify-between rounded-xl border p-6 transition-colors ${
                  current
                    ? "border-amber-300/45 bg-[#151513]"
                    : reached
                      ? "border-white/20 bg-[#131418]"
                      : "border-white/10 bg-[#111216] hover:border-white/22"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${
                        current ? "text-[#f3d587]" : "text-[#b5b2a8]"
                      }`}
                    >
                      {item.phase}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full transition-colors ${
                        reached ? "bg-[#f3d587]" : "bg-white/20"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                    {item.summary}
                  </p>
                </div>

                <ul className="mt-6 space-y-2 border-t border-white/10 pt-4">
                  {item.deliverables.map((del) => (
                    <li
                      key={del}
                      className={`flex items-start gap-2 text-xs leading-[1.5] ${
                        current ? "text-[#f2f0e8]" : "text-[#c4c1b8]"
                      }`}
                    >
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          reached ? "text-[#f3d587]" : "text-[#a8a69e]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </InteractiveCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Why Our Work Succeeds + Compact Industries + Operator Bench ---------- */
export function ReportingContrastSection() {
  const [view, setView] = useState<"sidq" | "typical">("sidq");

  return (
    <section id="why-us" className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
      <SectionBackdrop theme="platinum" texture="dot-light" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-[#0d0e11] sm:text-5xl">
              Why the work holds up past month one.
            </h2>
            <p className="mt-4 text-base leading-[1.68] text-[#36383f]">
              Most retention problems come from misaligned reporting. When both sides look at real
              contribution margin every Monday, decisions stay calm and compounding.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-900/12 pt-6">
              <div>
                <p className="font-display text-2xl font-semibold text-[#0d0e11]">94%</p>
                <p className="mt-0.5 text-xs font-medium text-[#5a5c62]">
                  12-month client retention
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#9a6b16]">Weekly</p>
                <p className="mt-0.5 text-xs font-medium text-[#5a5c62]">
                  Written &amp; recorded debrief
                </p>
              </div>
            </div>
          </ScrollReveal>

          <div className="lg:col-span-7">
            <InteractiveCard
              tone="light"
              className="light-surface-card rounded-xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#5a5c62]">
                  Weekly Reporting Comparison
                </p>

                <div
                  className="inline-flex rounded-md border border-stone-900/12 bg-[#f3f1ec] p-1"
                  role="tablist"
                  aria-label="Compare reporting styles"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "sidq"}
                    onClick={() => setView("sidq")}
                    className={`relative rounded px-3 py-1.5 text-xs font-semibold transition-colors duration-500 ${
                      view === "sidq"
                        ? "preserve-light text-white"
                        : "text-[#494b52] hover:text-[#0d0e11]"
                    }`}
                  >
                    {view === "sidq" && (
                      <motion.span
                        layoutId="reporting-toggle-pill"
                        transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                        className="absolute inset-0 rounded bg-[#0d0e11]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="preserve-light relative z-10">Sidq Tech</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "typical"}
                    onClick={() => setView("typical")}
                    className={`relative rounded px-3 py-1.5 text-xs font-semibold transition-colors duration-500 ${
                      view === "typical"
                        ? "preserve-light text-white"
                        : "text-[#494b52] hover:text-[#0d0e11]"
                    }`}
                  >
                    {view === "typical" && (
                      <motion.span
                        layoutId="reporting-toggle-pill"
                        transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                        className="absolute inset-0 rounded bg-[#0d0e11]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="preserve-light relative z-10">Typical Agency</span>
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.ul
                  key={view}
                  initial={{ opacity: 0.01, y: 12 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0.01,
                    y: -8,
                    transition: { duration: 0.24, ease: "easeIn" },
                  }}
                  className="mt-6 space-y-4"
                >
                  {(view === "sidq"
                    ? HOME_REPORTING_CONTRAST.sidq
                    : HOME_REPORTING_CONTRAST.typical
                  ).map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-3 border-b border-stone-900/8 pb-4 last:border-b-0 last:pb-0"
                    >
                      {view === "sidq" ? (
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6b16]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Minus
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8c91]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`text-sm leading-[1.6] sm:text-[15px] ${
                          view === "sidq" ? "font-medium text-[#15161a]" : "text-[#4c4e55]"
                        }`}
                      >
                        {line}
                      </span>
                    </li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </InteractiveCard>
          </div>
        </div>

        {/* Folded-in compact Industries strip */}
        <div
          id="industries"
          className="mt-16 scroll-mt-24 border-t border-stone-900/12 pt-10"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
            Who We Work With
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOME_INDUSTRIES.map((ind) => (
              <div
                key={ind.id}
                className="rounded-lg border border-stone-900/10 bg-white/85 p-5 shadow-[0_8px_24px_-16px_rgba(18,19,22,0.14)]"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9a6b16]">
                  {ind.primaryMetric}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#0d0e11]">
                  {ind.title}
                </h3>
                <p className="mt-1.5 text-xs leading-[1.6] text-[#404249]">
                  {ind.focus}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Role-based Leadership / Senior Operator Bench (no invented names) */}
        <div id="leadership" className="mt-14 scroll-mt-24 border-t border-stone-900/12 pt-10">
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                Direct Operator Model
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#0d0e11] sm:text-3xl">
                Who actually runs your account.
              </h3>
            </div>
            <p className="max-w-md text-xs leading-[1.6] text-[#5a5c62] sm:text-sm">
              Every active client works directly with senior leads—never handed off to junior
              account coordinators after onboarding.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {LEADERSHIP_ROLES.map((member) => (
              <InteractiveCard
                key={member.role}
                tone="light"
                className="light-surface-card flex h-full flex-col justify-between rounded-xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-stone-900/10 pb-3.5">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9a6b16]">
                      {member.discipline}
                    </span>
                    <span className="text-[11px] font-medium text-[#5a5c62]">
                      {member.availability}
                    </span>
                  </div>
                  <h4 className="mt-4 font-display text-xl font-semibold text-[#0d0e11]">
                    {member.role}
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#36383f]">
                    {member.scope}
                  </p>
                </div>
                <p className="mt-5 border-t border-stone-900/10 pt-3.5 font-mono text-[11px] font-medium text-[#1b1c20]">
                  {member.credential}
                </p>
              </InteractiveCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. Who We Work With ---------- */
export function IndustriesSection() {
  return (
    <section id="industries" className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28">
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
            Who we work with.
          </h2>
          <p className="mt-3 text-base leading-[1.68] text-[#dbd9d1]">
            Different business models require different acquisition math. We adapt tracking,
            creative, and landing strategy to the metric that actually drives cash flow.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_INDUSTRIES.map((ind, idx) => (
            <InteractiveCard
              key={ind.id}
              delay={idx * 0.05}
              className="flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-6"
            >
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3d587]">
                  {ind.primaryMetric}
                </p>
                <h3 className="mt-3.5 font-display text-xl font-semibold text-white">
                  {ind.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                  {ind.description}
                </p>
              </div>
              <p className="mt-6 border-t border-white/10 pt-4 text-xs font-medium text-[#c4c1b8]">
                {ind.focus}
              </p>
            </InteractiveCard>
          ))}
        </div>
      </div>
    </section>
  );
}
