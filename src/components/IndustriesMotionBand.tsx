"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { HOME_INDUSTRIES } from "@/lib/site-config";

/**
 * Interactive Expanding Motion Panels for "Who We Work With".
 * Desktop (lg+): 4 linked panels where hovering/clicking smoothly expands the active panel
 * to spotlight its acquisition math while calmly compressing the siblings.
 * Mobile (< lg): crisp vertical tap-to-expand cards.
 */
export function IndustriesMotionBand() {
  const [activeId, setActiveId] = useState<string>(HOME_INDUSTRIES[0].id);

  return (
    <section
      id="industries"
      className="chapter-platinum relative scroll-mt-16 overflow-hidden border-t border-stone-900/10 py-20 sm:py-24"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
              Who We Work With
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-4xl">
              Tailored acquisition math for each model.
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-[1.6] text-[#5a5c62] sm:text-sm">
            Hover or select any category to inspect the metrics that govern budget decisions.
          </p>
        </div>

        {/* Desktop Expanding Accordion Panels */}
        <div className="mt-10 hidden gap-3 lg:flex lg:min-h-[19rem]">
          {HOME_INDUSTRIES.map((ind, idx) => {
            const active = ind.id === activeId;
            const metrics = ind.primaryMetric.split("·").map((m) => m.trim());

            return (
              <motion.button
                key={ind.id}
                type="button"
                aria-pressed={active}
                onMouseEnter={() => setActiveId(ind.id)}
                onFocus={() => setActiveId(ind.id)}
                onClick={() => setActiveId(ind.id)}
                initial={{ opacity: 0.2, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ flex: active ? 2.25 : 1 }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border p-6 text-left transition-[flex,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                  active
                    ? "dark-panel border-[#9a6b16]/55 bg-[#0e0f13] text-white shadow-[0_24px_60px_-24px_rgba(14,15,19,0.55)]"
                    : "border-stone-900/12 bg-white/90 text-[#0d0e11] hover:border-stone-900/28"
                }`}
              >
                {/* Animated top accent rule */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2px] origin-left bg-[#f3d587] transition-transform duration-500 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />

                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-opacity ${
                      active ? "text-[#f3d587] opacity-100" : "text-[#5a5c62] opacity-70"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-[#f3d587]" : "bg-[#9a6b16]/50"
                      }`}
                    />
                    {active ? "Active Focus" : "Inspect"}
                  </span>
                </div>

                <div className="mt-8">
                  <h3
                    className={`font-display font-semibold tracking-[-0.025em] transition-all duration-300 ${
                      active ? "text-2xl text-white" : "text-lg text-[#0d0e11]"
                    }`}
                  >
                    {ind.title}
                  </h3>

                  <p
                    className={`mt-2.5 text-sm leading-[1.62] transition-opacity duration-300 ${
                      active ? "text-[#dcdad2] opacity-100" : "line-clamp-2 text-[#4c4e55] opacity-85"
                    }`}
                  >
                    {active ? ind.description : ind.focus}
                  </p>
                </div>

                <div
                  className={`mt-6 border-t pt-4 ${
                    active ? "border-white/12" : "border-stone-900/10"
                  }`}
                >
                  {active ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {metrics.map((metric) => (
                        <span
                          key={metric}
                          className="preserve-light rounded-md border border-[#f3d587]/35 bg-[#f3d587]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#f3d587]"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="truncate font-mono text-[11px] font-semibold text-[#9a6b16]">
                      {ind.primaryMetric}
                    </p>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Mobile / Tablet Clean Stacked Motion Cards */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">
          {HOME_INDUSTRIES.map((ind, idx) => {
            const active = ind.id === activeId;
            return (
              <motion.button
                key={ind.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveId(ind.id)}
                initial={{ opacity: 0.25, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-xl border p-5 text-left transition-colors ${
                  active
                    ? "dark-panel border-[#9a6b16]/55 bg-[#0e0f13] text-white"
                    : "border-stone-900/12 bg-white text-[#0d0e11]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      active ? "text-[#f3d587]" : "text-[#9a6b16]"
                    }`}
                  >
                    {ind.primaryMetric}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? "bg-[#f3d587]" : "bg-[#9a6b16]/40"
                    }`}
                  />
                </div>
                <h3
                  className={`mt-3 font-display text-xl font-semibold ${
                    active ? "text-white" : "text-[#0d0e11]"
                  }`}
                >
                  {ind.title}
                </h3>
                <p
                  className={`mt-1.5 text-sm leading-[1.6] ${
                    active ? "text-[#dcdad2]" : "text-[#404249]"
                  }`}
                >
                  {active ? ind.description : ind.focus}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
