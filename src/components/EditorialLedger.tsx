"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import {
  HOME_INDUSTRIES,
  HOME_REPORTING_CONTRAST,
  LEADERSHIP_ROLES,
} from "@/lib/site-config";

/**
 * Editorial Hairline Ledger (#why-us):
 * Deliberately breaks card-grid fatigue with borderless horizontal ledger rows,
 * an interactive industry index ribbon, and tall hairline-ruled operator columns.
 */
export function EditorialLedger() {
  const [hoveredInd, setHoveredInd] = useState<string | null>(null);

  return (
    <section
      id="why-us"
      className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
              Operating Standard
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
              Why the work compounds past month one.
            </h2>
          </div>
          <div className="flex gap-8 lg:col-span-5 lg:justify-end">
            <div>
              <p className="font-display text-3xl font-semibold text-[#0d0e11]">94%</p>
              <p className="text-xs font-medium text-[#5a5c62]">12-month retention</p>
            </div>
            <div className="h-12 w-px bg-stone-900/15" aria-hidden="true" />
            <div>
              <p className="font-display text-3xl font-semibold text-[#9a6b16]">Monday</p>
              <p className="text-xs font-medium text-[#5a5c62]">P&amp;L debrief cadence</p>
            </div>
          </div>
        </div>

        {/* Part A: Open 2-Column Split Comparison Ledger (Zero hidden toggle!) */}
        <div className="mt-14 border-t border-stone-900/15">
          <div className="grid grid-cols-1 border-b border-stone-900/12 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] md:grid-cols-12">
            <span className="font-mono text-[#9a6b16] md:col-span-6">Sidq Tech Standard</span>
            <span className="mt-1 font-mono text-[#5a5c62] md:col-span-6 md:mt-0">
              Typical Agency
            </span>
          </div>

          {HOME_REPORTING_CONTRAST.sidq.map((sidqLine, idx) => {
            const typicalLine = HOME_REPORTING_CONTRAST.typical[idx] ?? "";
            return (
              <motion.div
                key={sidqLine}
                initial={{ opacity: 0.25, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.36,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="grid grid-cols-1 gap-3 border-b border-stone-900/12 py-5 md:grid-cols-12 md:items-center md:gap-8"
              >
                <div className="flex items-start gap-3 md:col-span-6">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6b16]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium leading-[1.6] text-[#0d0e11] sm:text-[15px]">
                    {sidqLine}
                  </span>
                </div>
                <div className="flex items-start gap-3 md:col-span-6">
                  <Minus
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7d7f86]"
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-[1.6] text-[#56585f]">{typicalLine}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Part B: Interactive Industry Index Ribbon */}
        <div id="industries" className="mt-20 scroll-mt-24">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
            Who We Work With
          </p>
          <div className="mt-4 divide-y divide-stone-900/12 border-y border-stone-900/12">
            {HOME_INDUSTRIES.map((ind) => {
              const active = hoveredInd === ind.id;
              return (
                <div
                  key={ind.id}
                  onMouseEnter={() => setHoveredInd(ind.id)}
                  onMouseLeave={() => setHoveredInd(null)}
                  className={`grid grid-cols-1 gap-2 py-5 transition-colors sm:grid-cols-12 sm:items-center sm:gap-6 ${
                    active ? "bg-white/75 px-3 -mx-3 rounded-md" : ""
                  }`}
                >
                  <h3 className="font-display text-xl font-semibold text-[#0d0e11] sm:col-span-4">
                    {ind.title}
                  </h3>
                  <p className="text-sm text-[#404249] sm:col-span-5">{ind.focus}</p>
                  <p
                    className={`font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors sm:col-span-3 sm:text-right ${
                      active ? "text-[#9a6b16]" : "text-[#5a5c62]"
                    }`}
                  >
                    {ind.primaryMetric}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part C: 3 Tall Borderless Architectural Operator Columns */}
        <div id="leadership" className="mt-20 scroll-mt-24">
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                Direct Operator Model
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#0d0e11] sm:text-4xl">
                Who actually runs your account.
              </h3>
            </div>
            <p className="max-w-md text-xs leading-[1.6] text-[#56585f] sm:text-sm">
              Zero junior handoffs after onboarding. Senior operators own strategy, tracking, and
              shipped code directly.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
            {LEADERSHIP_ROLES.map((member, idx) => (
              <div
                key={member.role}
                className={`relative border-t border-stone-900/15 pt-7 md:px-7 md:first:pl-0 md:last:pr-0 ${
                  idx > 0 ? "md:border-l" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none font-display text-6xl font-semibold leading-none text-stone-900/[0.07]"
                >
                  0{idx + 1}
                </span>
                <p className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9a6b16]">
                  {member.discipline}
                </p>
                <h4 className="mt-1.5 font-display text-2xl font-semibold text-[#0d0e11]">
                  {member.role}
                </h4>
                <p className="mt-3 text-sm leading-[1.68] text-[#36383f]">{member.scope}</p>
                <p className="mt-5 font-mono text-[11px] font-medium text-[#1b1c20]">
                  {member.credential} · {member.availability}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
