"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, BarChart3, Layers, ShieldCheck } from "lucide-react";

interface ConsolePoint {
  label: string;
  height: number;
  detail: string;
}

interface ConsoleView {
  id: string;
  tab: string;
  title: string;
  icon: typeof BarChart3;
  chartLabel: string;
  chartUnit: string;
  kpis: {
    label: string;
    value: string;
    delta: string;
    tone: "default" | "gold" | "positive";
  }[];
  series: ConsolePoint[];
  notes: {
    tag: string;
    text: string;
  }[];
}

const CONSOLE_VIEWS: readonly ConsoleView[] = [
  {
    id: "mer",
    tab: "MER",
    title: "MER & Spend Pacing",
    icon: BarChart3,
    chartLabel: "12-Week Net Revenue Trajectory",
    chartUnit: "Weekly reconciled",
    kpis: [
      { label: "Blended MER", value: "4.2x", delta: "+0.9x vs baseline", tone: "positive" },
      { label: "Monthly Spend", value: "$184K", delta: "Within margin cap", tone: "default" },
      { label: "Contribution Margin", value: "+31.4%", delta: "Net of COGS & ads", tone: "gold" },
    ],
    series: [
      { label: "W1", height: 34, detail: "W1 · $64K rev · 2.6x MER" },
      { label: "W2", height: 38, detail: "W2 · $71K rev · 2.8x MER" },
      { label: "W3", height: 42, detail: "W3 · $79K rev · 3.0x MER" },
      { label: "W4", height: 47, detail: "W4 · $88K rev · 3.1x MER" },
      { label: "W5", height: 52, detail: "W5 · $98K rev · 3.3x MER" },
      { label: "W6", height: 58, detail: "W6 · $112K rev · 3.6x MER" },
      { label: "W7", height: 61, detail: "W7 · $118K rev · 3.7x MER" },
      { label: "W8", height: 69, detail: "W8 · $136K rev · 3.9x MER" },
      { label: "W9", height: 74, detail: "W9 · $149K rev · 4.0x MER" },
      { label: "W10", height: 82, detail: "W10 · $164K rev · 4.1x MER" },
      { label: "W11", height: 90, detail: "W11 · $179K rev · 4.2x MER" },
      { label: "W12", height: 96, detail: "W12 · $193K rev · 4.2x MER" },
    ],
    notes: [
      { tag: "Pacing", text: "Budget raised +18% after MER cleared breakeven 5 straight days." },
      { tag: "Guardrail", text: "Ad Set 04 capped automatically after frequency crossed 2.9." },
    ],
  },
  {
    id: "payback",
    tab: "Payback",
    title: "Cohort Payback Window",
    icon: Activity,
    chartLabel: "Cumulative Gross Profit Recovery",
    chartUnit: "First-order cohort",
    kpis: [
      { label: "Payback Window", value: "38 days", delta: "-24 days faster", tone: "gold" },
      { label: "Day-90 LTV:nCAC", value: "2.8x", delta: "Net gross margin", tone: "positive" },
      { label: "Bundle AOV", value: "$118", delta: "+27% lift", tone: "default" },
    ],
    series: [
      { label: "D1", height: 28, detail: "Day 1 · 42% CAC recovered" },
      { label: "D7", height: 35, detail: "Day 7 · 51% CAC recovered" },
      { label: "D14", height: 42, detail: "Day 14 · 63% CAC recovered" },
      { label: "D21", height: 50, detail: "Day 21 · 74% CAC recovered" },
      { label: "D30", height: 59, detail: "Day 30 · 88% CAC recovered" },
      { label: "D38", height: 67, detail: "Day 38 · 100% breakeven" },
      { label: "D45", height: 73, detail: "Day 45 · 112% gross profit" },
      { label: "D55", height: 78, detail: "Day 55 · 121% gross profit" },
      { label: "D65", height: 84, detail: "Day 65 · 131% gross profit" },
      { label: "D75", height: 89, detail: "Day 75 · 142% gross profit" },
      { label: "D82", height: 93, detail: "Day 82 · 151% gross profit" },
      { label: "D90", height: 98, detail: "Day 90 · 162% gross profit" },
    ],
    notes: [
      { tag: "Offer", text: "Starter 2-pack raised Day-1 margin recovery from 31% to 42%." },
      { tag: "Retention", text: "Email replenishment flow captures repeat orders before Day 45." },
    ],
  },
  {
    id: "signal",
    tab: "Signal",
    title: "Attribution & Signal Health",
    icon: ShieldCheck,
    chartLabel: "Server-Side Event Match Quality",
    chartUnit: "Rolling 12 weeks",
    kpis: [
      { label: "Purchase EMQ", value: "9.4/10", delta: "Up from 5.8", tone: "positive" },
      { label: "Recovered Events", value: "+34%", delta: "Dedup verified", tone: "gold" },
      { label: "Pixel / CAPI Sync", value: "99.2%", delta: "Live monitoring", tone: "default" },
    ],
    series: [
      { label: "W1", height: 54, detail: "W1 · EMQ 5.8 · Browser only" },
      { label: "W2", height: 60, detail: "W2 · EMQ 6.4 · Audit complete" },
      { label: "W3", height: 68, detail: "W3 · EMQ 7.3 · CAPI deployed" },
      { label: "W4", height: 76, detail: "W4 · EMQ 8.1 · Event IDs live" },
      { label: "W5", height: 81, detail: "W5 · EMQ 8.6 · Email hashing" },
      { label: "W6", height: 85, detail: "W6 · EMQ 8.9 · Dedup tuned" },
      { label: "W7", height: 88, detail: "W7 · EMQ 9.1 · CRM feed live" },
      { label: "W8", height: 90, detail: "W8 · EMQ 9.2 · Stable" },
      { label: "W9", height: 92, detail: "W9 · EMQ 9.3 · Verified" },
      { label: "W10", height: 93, detail: "W10 · EMQ 9.3 · Verified" },
      { label: "W11", height: 95, detail: "W11 · EMQ 9.4 · Verified" },
      { label: "W12", height: 96, detail: "W12 · EMQ 9.4 · Clean signal" },
    ],
    notes: [
      { tag: "CAPI", text: "Server purchase events deduplicated with browser pixel IDs." },
      { tag: "CRM", text: "Offline SQL stages return daily to retrain auction bidding." },
    ],
  },
  {
    id: "creative",
    tab: "Creative",
    title: "Creative Velocity & Hooks",
    icon: Layers,
    chartLabel: "Weekly Tested Concepts & Win Rate",
    chartUnit: "Sprint output",
    kpis: [
      { label: "Concepts / Mo", value: "36", delta: "Weekly batching", tone: "default" },
      { label: "Avg. 3s Hook", value: "43.8%", delta: "+12.4 pts", tone: "gold" },
      { label: "Winner Hit Rate", value: "28%", delta: "Above breakeven", tone: "positive" },
    ],
    series: [
      { label: "B1", height: 42, detail: "Batch 1 · 31% hook · 1 winner" },
      { label: "B2", height: 49, detail: "Batch 2 · 34% hook · 2 winners" },
      { label: "B3", height: 46, detail: "Batch 3 · 33% hook · 1 winner" },
      { label: "B4", height: 58, detail: "Batch 4 · 37% hook · 3 winners" },
      { label: "B5", height: 63, detail: "Batch 5 · 39% hook · 2 winners" },
      { label: "B6", height: 70, detail: "Batch 6 · 41% hook · 3 winners" },
      { label: "B7", height: 66, detail: "Batch 7 · 40% hook · 2 winners" },
      { label: "B8", height: 76, detail: "Batch 8 · 42% hook · 3 winners" },
      { label: "B9", height: 82, detail: "Batch 9 · 43% hook · 4 winners" },
      { label: "B10", height: 85, detail: "Batch 10 · 43% hook · 3 winners" },
      { label: "B11", height: 91, detail: "Batch 11 · 44% hook · 4 winners" },
      { label: "B12", height: 94, detail: "Batch 12 · 44% hook · 4 winners" },
    ],
    notes: [
      { tag: "Sprint", text: "Founder demo & split comparison angles lead cold acquisition." },
      { tag: "Fatigue", text: "3 fresh opening hooks queued every Monday before CPA drifts." },
    ],
  },
];

/**
 * Stripe / Linear inspired Executive Acquisition Console for the home hero.
 * Zero WebGL bloat, instant LCP, zero hydration flash in Dark & Light modes.
 */
export function ExecutiveConsole() {
  const [activeId, setActiveId] = useState<string>(CONSOLE_VIEWS[0].id);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const view = CONSOLE_VIEWS.find((v) => v.id === activeId) ?? CONSOLE_VIEWS[0];
  const Icon = view.icon;
  const activeBar = hoveredIdx !== null ? view.series[hoveredIdx] : view.series[view.series.length - 1];

  return (
    <div className="console-shell relative overflow-hidden rounded-xl border border-white/12 bg-[#101114]/88 shadow-[0_28px_72px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl">
      {/* Subtle window chrome */}
      <div className="console-topbar flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/16" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/16" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/16" />
          </div>
          <span className="console-chrome-text font-mono text-[11px] font-medium tracking-[0.04em] text-stone-300">
            Sidq OS · Acquisition View
          </span>
        </div>

        <span className="console-badge rounded-md border border-amber-300/25 bg-amber-300/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#f3d587]">
          Sample View
        </span>
      </div>

      {/* Interactive Tabs (overflow-hidden wrapper prevents shimmer from spawning native scrollbar) */}
      <div className="console-hint-shimmer relative overflow-hidden border-b border-white/10">
        <div
          className="console-tabs no-scrollbar flex gap-1 overflow-x-auto px-3 py-2 sm:px-4"
          role="tablist"
          aria-label="Acquisition dashboard views"
        >
          {CONSOLE_VIEWS.map((item) => {
            const isActive = item.id === view.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveId(item.id);
                  setHoveredIdx(null);
                }}
                className={`console-tab relative shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  isActive ? "console-tab-active text-white" : "text-stone-400 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="console-active-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="console-tab-pill absolute inset-0 rounded-md bg-white/[0.08] ring-1 ring-amber-300/35"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.tab}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Dashboard Body */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={view.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="tabpanel"
          >
            {/* Title */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[#f3d587]" aria-hidden="true" />
                <p className="font-display text-sm font-semibold text-white sm:text-base">
                  {view.title}
                </p>
              </div>
              <span className="font-mono text-[11px] text-stone-400">{view.chartUnit}</span>
            </div>

            {/* KPI Row (clean horizontal rows on narrow mobile, 3-up grid on tablet/desktop) */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
              {view.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="console-well flex items-center justify-between gap-3 rounded-lg border border-white/8 bg-[#0b0c0f]/85 px-3.5 py-2.5 sm:block sm:p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] text-stone-400">{kpi.label}</p>
                    <p
                      className={`mt-0.5 truncate text-[11px] sm:hidden ${
                        kpi.tone === "positive" ? "text-[#b8d4be]" : "text-stone-400"
                      }`}
                    >
                      {kpi.delta}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 font-display text-lg font-semibold tabular-nums sm:mt-1 sm:text-2xl ${
                      kpi.tone === "gold" ? "text-[#f3d587]" : "text-white"
                    }`}
                  >
                    {kpi.value}
                  </p>
                  <p
                    className={`mt-0.5 hidden truncate text-[11px] sm:block ${
                      kpi.tone === "positive" ? "text-[#b8d4be]" : "text-stone-400"
                    }`}
                  >
                    {kpi.delta}
                  </p>
                </div>
              ))}
            </div>

            {/* Interactive Chart Well */}
            <div className="console-well mt-4 rounded-lg border border-white/8 bg-[#0b0c0f]/85 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono uppercase tracking-[0.08em] text-stone-400">
                  {view.chartLabel}
                </span>
                <span className="console-readout font-mono font-medium text-[#f3d587] tabular-nums">
                  {activeBar.detail}
                </span>
              </div>

              <div
                className="console-chart relative flex h-32 items-end gap-1.5 sm:h-36 sm:gap-2"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Faint horizontal reference lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-dashed border-white/[0.06]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/[0.06]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-3/4 border-t border-dashed border-white/[0.06]"
                />

                {view.series.map((bar, idx) => {
                  const isHighlighted =
                    hoveredIdx === idx || (hoveredIdx === null && idx >= view.series.length - 3);
                  return (
                    <button
                      key={bar.label}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      aria-label={bar.detail}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end focus-visible:outline-none"
                    >
                      <motion.span
                        initial={{ scaleY: 0.15, opacity: 0.35 }}
                        animate={{ scaleY: 1, opacity: 1 }}
                        transition={{
                          duration: 0.42,
                          delay: idx * 0.025,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ height: `${bar.height}%`, transformOrigin: "bottom" }}
                        className={`w-full rounded-t-[3px] transition-colors duration-200 ${
                          isHighlighted
                            ? "console-bar-active bg-gradient-to-t from-amber-500/80 to-[#f3d587]"
                            : "console-bar bg-stone-600/65 group-hover:bg-stone-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex justify-between font-mono text-[11px] text-stone-500">
                <span>{view.series[0].label}</span>
                <span>{view.series[Math.floor(view.series.length / 2)].label}</span>
                <span>{view.series[view.series.length - 1].label}</span>
              </div>
            </div>

            {/* Operator Notes */}
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {view.notes.map((note) => (
                <div
                  key={note.tag}
                  className="console-well flex items-start gap-2.5 rounded-lg border border-white/8 bg-[#0b0c0f]/75 px-3 py-2.5"
                >
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#f3d587]">
                    {note.tag}
                  </span>
                  <p className="text-[11px] leading-[1.5] text-stone-300">{note.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
