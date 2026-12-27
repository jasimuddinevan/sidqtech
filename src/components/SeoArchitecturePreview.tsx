"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Code2, Cpu, Gauge } from "lucide-react";
import { CLOSED_LOOP_NODES, SEO_ARCHITECTURE_LAYERS } from "@/lib/site-config";

const LAYER_ICONS = {
  "crawl-render": Cpu,
  "entity-graph": Code2,
  "cwv-ci": Gauge,
} as const;

interface SeoArchitecturePreviewProps {
  onRequestReview: () => void;
}

/**
 * Full-width Core Software SEO architectural preview band inside #services.
 * Deliberately engineered like an enterprise systems brief (Cloudflare / Vercel / Stripe tone):
 * zero keyword-blog fluff, live 3-layer trace, layoutId continuity, and closed-loop positioning.
 */
export function SeoArchitecturePreview({ onRequestReview }: SeoArchitecturePreviewProps) {
  const [activeId, setActiveId] = useState<string>(SEO_ARCHITECTURE_LAYERS[0].id);
  const active =
    SEO_ARCHITECTURE_LAYERS.find((layer) => layer.id === activeId) ?? SEO_ARCHITECTURE_LAYERS[0];

  return (
    <div
      id="software-seo"
      className="light-surface-card mt-8 scroll-mt-24 overflow-hidden rounded-xl border border-stone-900/12 p-6 sm:p-9 lg:p-10"
    >
      {/* Header Row */}
      <div className="flex flex-col items-start justify-between gap-5 border-b border-stone-900/10 pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
            New Practice Preview · Technical &amp; Software-Level
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-[#0d0e11] sm:text-3xl">
            Advanced SEO inside the core software system.
          </h3>
          <p className="mt-2.5 text-sm leading-[1.68] text-[#36383f] sm:text-[15px]">
            Not monthly blog checklists. We engineer crawl efficiency, programmatic templates,
            Schema.org entity graphs, and Core Web Vitals gates directly inside your codebase.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestReview}
          className="group inline-flex shrink-0 items-center gap-2 rounded-md bg-[#0d0e11] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16]"
        >
          <span>Request Technical SEO Review</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Single-shot animated bronze trace connector across the 3 software layers */}
      <div className="relative mt-7">
        <div
          aria-hidden="true"
          className="pointer-events-none mb-3 hidden h-[2px] w-full overflow-hidden rounded-full bg-stone-900/10 lg:block"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left" }}
            className="h-full w-full bg-gradient-to-r from-stone-500 via-[#9a6b16] to-[#0d0e11]"
          />
        </div>

        {/* 3-Layer Interactive Selector */}
        <div
          className="grid gap-3 md:grid-cols-3"
          role="tablist"
          aria-label="Core software SEO architecture layers"
        >
          {SEO_ARCHITECTURE_LAYERS.map((layer) => {
            const selected = layer.id === active.id;
            const Icon = LAYER_ICONS[layer.id as keyof typeof LAYER_ICONS] ?? Cpu;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(layer.id)}
                className={`relative rounded-xl border p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                  selected
                    ? "border-[#9a6b16]/55 bg-[#fffdf7] opacity-100 shadow-[0_12px_28px_-16px_rgba(154,107,22,0.3)]"
                    : "border-stone-900/10 bg-[#f6f4ef] opacity-75 hover:border-stone-900/22 hover:opacity-100"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="seo-layer-rail"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-[#9a6b16]"
                    aria-hidden="true"
                  />
                )}

                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold tracking-[0.12em] ${
                      selected ? "text-[#9a6b16]" : "text-[#5a5c62]"
                    }`}
                  >
                    LAYER {layer.index}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${selected ? "text-[#9a6b16]" : "text-[#5a5c62]"}`}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2.5 font-display text-lg font-semibold text-[#0d0e11]">
                  {layer.title}
                </p>
                <p className="mt-1 text-xs leading-[1.55] text-[#45474e]">{layer.tagline}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Linked Architecture Detail + Spec Console */}
      <div className="mt-5 rounded-xl border border-stone-900/12 bg-[#f4f2ec] p-5 sm:p-7" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-7 lg:grid-cols-12 lg:items-center"
          >
            {/* Left Engineering Scope */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center rounded-md border border-[#9a6b16]/30 bg-[#9a6b16]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#7e550e]">
                {active.statusBadge}
              </span>
              <p className="mt-3.5 text-sm leading-[1.68] text-[#282a30] sm:text-[15px]">
                {active.summary}
              </p>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {active.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs font-medium text-[#1b1c20] sm:text-[13px]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9a6b16]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Dark Code/Telemetry Spec Panel (preserved dark contrast inside light card) */}
            <div className="dark-panel rounded-lg border border-stone-900/15 bg-[#111214] p-5 text-white lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="whitespace-nowrap font-mono text-[11px] text-[#f3d587]">
                  {active.specTitle}
                </span>
                <span className="whitespace-nowrap font-mono text-[11px] text-stone-400">
                  System Spec
                </span>
              </div>

              <div className="mt-3.5 space-y-1.5 font-mono text-xs leading-[1.6] text-stone-200">
                {active.specLines.map((line) => (
                  <p key={line} className="break-words">
                    {line}
                  </p>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                {active.telemetry.map((metric) => (
                  <div key={metric.label}>
                    <p className="whitespace-nowrap font-display text-base font-semibold text-white tabular-nums sm:text-lg">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-stone-400">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Closed-Loop Tri-Practice Strip */}
      <div className="mt-6 flex flex-col gap-3 border-t border-stone-900/10 pt-5 md:flex-row md:items-center md:justify-between">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5a5c62]">
          Closed-Loop Revenue System
        </p>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          {CLOSED_LOOP_NODES.map((node, idx) => (
            <div key={node.label} className="flex items-center gap-2.5">
              <span className="whitespace-nowrap rounded-md border border-stone-900/12 bg-white px-2.5 py-1 text-xs font-semibold text-[#0d0e11]">
                {node.label}
              </span>
              <span className="hidden text-[11px] text-[#5a5c62] xl:inline">{node.detail}</span>
              {idx < CLOSED_LOOP_NODES.length - 1 && (
                <ArrowRight className="hidden h-3.5 w-3.5 text-[#9a6b16] md:block" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
