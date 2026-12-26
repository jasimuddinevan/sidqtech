"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CREATIVE_FUNNEL_ANGLES } from "@/lib/site-config";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";

/**
 * Meta Ads-exclusive interactive creative testing & funnel telemetry breakdown.
 * Gives visitors deeper paid-social substance beyond the master home page.
 */
export function MetaCreativeFunnel() {
  const [selectedId, setSelectedId] = useState<string>(CREATIVE_FUNNEL_ANGLES[0].id);
  const active =
    CREATIVE_FUNNEL_ANGLES.find((a) => a.id === selectedId) ?? CREATIVE_FUNNEL_ANGLES[0];

  return (
    <section
      id="creative-funnel"
      className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
              How creative angles flow into margin.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.68] text-[#dbd9d1] lg:col-span-5">
            Every concept is graded across hook, hold, click intent, and post-click conversion—not
            gut feel. Select an angle to inspect its funnel role.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left Angle Selector */}
          <div
            className="flex flex-col gap-3 lg:col-span-5"
            role="tablist"
            aria-label="Creative testing angles"
          >
            {CREATIVE_FUNNEL_ANGLES.map((angle, idx) => {
              const selected = angle.id === active.id;
              return (
                <button
                  key={angle.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(angle.id)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    selected
                      ? "border-amber-300/45 bg-[#151513] text-white"
                      : "border-white/10 bg-[#111216] text-[#dbd9d1] hover:border-white/25 hover:text-white"
                  }`}
                >
                  <div>
                    <p
                      className={`font-mono text-[11px] uppercase tracking-[0.12em] ${
                        selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                      }`}
                    >
                      0{idx + 1} · {angle.format}
                    </p>
                    <p className="mt-1.5 font-display text-lg font-semibold text-white">
                      {angle.title}
                    </p>
                    <p className="mt-1 text-xs leading-[1.55] text-[#c8c5bc]">
                      {angle.objective}
                    </p>
                  </div>
                  <ArrowRight
                    className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
                      selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Funnel Stage Readout */}
          <div className="lg:col-span-7" role="tabpanel">
            <div className="liquid-glass-card flex h-full flex-col justify-between rounded-xl border-white/12 bg-[#111216] p-7 sm:p-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                          {active.format}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                          {active.title}
                        </h3>
                      </div>
                      <span className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#d8d6ce]">
                        Weekly Sprint Benchmark
                      </span>
                    </div>

                    <div className="mt-6 space-y-5">
                      {active.stages.map((stage, sIdx) => (
                        <div key={stage.label}>
                          <div className="mb-1.5 flex items-baseline justify-between gap-3">
                            <span className="text-sm font-medium text-white">
                              {stage.label}
                            </span>
                            <span className="font-mono text-sm font-semibold text-[#f3d587] tabular-nums">
                              {stage.value}
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: 0.45,
                                delay: sIdx * 0.05,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{
                                width: `${stage.pct}%`,
                                transformOrigin: "left",
                              }}
                              className="h-full rounded-full bg-gradient-to-r from-stone-400 via-amber-400/85 to-[#f3d587]"
                            />
                          </div>
                          <p className="mt-1.5 text-xs text-[#b5b2a8]">{stage.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b5b2a8]">
                        Kill / Scale Rule
                      </p>
                      <p className="mt-1.5 text-xs leading-[1.6] text-[#e5e3db]">
                        {active.decisionRule}
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-300/25 bg-[#151513] p-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                        Post-Click Pairing
                      </p>
                      <p className="mt-1.5 text-xs leading-[1.6] text-[#f2f0e8]">
                        {active.landerPairing}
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
