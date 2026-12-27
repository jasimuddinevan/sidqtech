"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeftRight, Check, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Scenario {
  id: string;
  chip: string;
  headline: string;
  beforeTag: string;
  afterTag: string;
  beforeStat: string;
  afterStat: string;
  beforeMetricLabel: string;
  afterMetricLabel: string;
  beforeBullets: readonly string[];
  afterBullets: readonly string[];
}

const SCENARIOS: readonly Scenario[] = [
  {
    id: "overlap",
    chip: "Ad Overlap",
    headline: "14 competing ad sets fighting for the same buyer.",
    beforeTag: "Before · Leaking Structure",
    afterTag: "After · Consolidated CBO",
    beforeStat: "+33%",
    afterStat: "-38%",
    beforeMetricLabel: "CPM Inflation",
    afterMetricLabel: "New-Customer CPA",
    beforeBullets: [
      "Broad, interest & lookalike bidding against each other",
      "Learning phase resets every few days",
      "Winning ads left running past fatigue",
    ],
    afterBullets: [
      "Lean 2-campaign auction architecture",
      "Clean learning volume fed to top concepts",
      "Weekly hook rotation before CPA drifts",
    ],
  },
  {
    id: "signal",
    chip: "Signal Loss",
    headline: "Browser pixels blind to 30–40% of real buyers.",
    beforeTag: "Before · Broken Attribution",
    afterTag: "After · Server-Side CAPI",
    beforeStat: "5.8/10",
    afterStat: "9.4/10",
    beforeMetricLabel: "Event Match Quality",
    afterMetricLabel: "Event Match Quality",
    beforeBullets: [
      "Ad blockers drop checkout & purchase events",
      "Optimization skewed toward returning traffic",
      "Offline sales pipeline never reaches Meta",
    ],
    afterBullets: [
      "Deduplicated server-side purchase events",
      "Hashed first-party customer parameters",
      "Daily CRM SQL stages retrain bidding",
    ],
  },
  {
    id: "landers",
    chip: "Slow Landers",
    headline: "Paid mobile clicks dying on generic home pages.",
    beforeTag: "Before · Template Storefront",
    afterTag: "After · Offer Landing System",
    beforeStat: "3.9s",
    afterStat: "0.9s",
    beforeMetricLabel: "Mobile LCP Load",
    afterMetricLabel: "Mobile LCP Load",
    beforeBullets: [
      "Message mismatch between ad hook and hero",
      "Bloated scripts stall mobile scroll & checkout",
      "Heavy nav leaks high-intent visitors away",
    ],
    afterBullets: [
      "Dedicated lander matched to each ad angle",
      "Sub-second static/SSR delivery, 0.00 CLS",
      "Single-action path to bundle or booking",
    ],
  },
  {
    id: "roas",
    chip: "Vanity ROAS",
    headline: "Platform screenshots hiding negative net margin.",
    beforeTag: "Before · Vanity Reporting",
    afterTag: "After · P&L Reconciliation",
    beforeStat: "5.9x",
    afterStat: "+31.4%",
    beforeMetricLabel: "Claimed In-App ROAS",
    afterMetricLabel: "Net Contribution Margin",
    beforeBullets: [
      "View-through double-counts repeat orders",
      "No visibility into COGS, discounts, or payback",
      "Monthly slide decks explain problems late",
    ],
    afterBullets: [
      "Blended store MER checked daily vs breakeven",
      "New-customer CPA tracked separately",
      "Weekly Monday debrief with leadership",
    ],
  },
];

/**
 * Interactive Draggable Before ↔ After Visual Transformation Stage.
 * Users literally drag the vertical gold/bronze divider across one frame to scrub
 * between broken chaos and consolidated architecture — instant visual context.
 */
export function BeforeAfterStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [split, setSplit] = useState<number>(48);
  const [mobileView, setMobileView] = useState<"before" | "after">("after");

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  useEffect(() => {
    const section = sectionRef.current;
    const enterEl = enterRef.current;
    if (!section || !enterEl) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.fromTo(
        enterEl,
        { opacity: 0.25, y: 34, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            end: "top 24%",
            scrub: 0.5,
          },
        }
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(enterEl, { clearProps: "opacity,transform" });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="problems"
      ref={sectionRef}
      className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-32"
    >
      <div
        ref={enterRef}
        className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
      >
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
              Before ↔ After Diagnostic
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Drag to see how we turn leaks into margin.
            </h2>
          </div>

          {/* 4 Diagnostic Chips */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Growth leak scenarios"
          >
            {SCENARIOS.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setScenarioId(item.id);
                    setSplit(46);
                  }}
                  className={`relative rounded-md border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                    active
                      ? "preserve-light border-[#f3d587]/60 bg-[#f3d587]/15 text-[#f3d587]"
                      : "border-white/12 bg-white/[0.03] text-[#dbd9d1] hover:border-white/28 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ba-chip-ring"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-[#f3d587]/50"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item.chip}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm text-[#dbd9d1] sm:text-base">{scenario.headline}</p>

        {/* Mobile clean Before / After toggle (< 640px — zero clipped overlapping words) */}
        <div className="mt-6 sm:hidden">
          <div
            className="mb-4 inline-flex rounded-md border border-white/12 bg-white/[0.04] p-1"
            role="tablist"
            aria-label="Compare before and after"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "before"}
              onClick={() => setMobileView("before")}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold transition ${
                mobileView === "before"
                  ? "bg-[#9c4a42] text-white"
                  : "text-[#dbd9d1]"
              }`}
            >
              Before
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "after"}
              onClick={() => setMobileView("after")}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold transition ${
                mobileView === "after"
                  ? "bg-[#f3d587] text-[#0b0c0f]"
                  : "text-[#dbd9d1]"
              }`}
            >
              After
            </button>
          </div>

          <div
            className={`dark-panel rounded-xl border border-white/14 p-6 shadow-xl ${
              mobileView === "before" ? "bg-[#161213]" : "bg-[#14130f]"
            }`}
          >
            <span
              className={`inline-flex rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium ${
                mobileView === "before"
                  ? "border-[#dca59e]/40 bg-[#9c4a42]/18 text-[#f0d3cf]"
                  : "border-amber-300/35 bg-amber-300/12 text-[#f3d587]"
              }`}
            >
              {mobileView === "before" ? scenario.beforeTag : scenario.afterTag}
            </span>
            <p
              className={`mt-4 font-display text-5xl font-semibold tabular-nums ${
                mobileView === "before" ? "text-[#dca59e]" : "text-[#f3d587]"
              }`}
            >
              {mobileView === "before" ? scenario.beforeStat : scenario.afterStat}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8]">
              {mobileView === "before"
                ? scenario.beforeMetricLabel
                : scenario.afterMetricLabel}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#e8e6de]">
              {(mobileView === "before" ? scenario.beforeBullets : scenario.afterBullets).map(
                (line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    {mobileView === "before" ? (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
                    ) : (
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{line}</span>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        {/* Tablet & Desktop Unified Draggable Split Stage (sm+) */}
        <div className="ba-stage dark-panel relative mt-7 hidden min-h-[21.5rem] overflow-hidden rounded-xl border border-white/14 bg-[#101116] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.85)] select-none sm:block">
          {/* Base Layer (AFTER — Sidq Tech Architecture) */}
          <div className="ba-after flex h-full min-h-[24rem] flex-col justify-between bg-[#14130f] p-7 sm:min-h-[21.5rem] sm:p-10">
            <div className="ml-auto w-full max-w-lg sm:text-right">
              <span className="inline-flex rounded-md border border-amber-300/35 bg-amber-300/12 px-2.5 py-1 font-mono text-[11px] font-medium text-[#f3d587]">
                {scenario.afterTag}
              </span>
              <p className="mt-4 font-display text-5xl font-semibold text-[#f3d587] tabular-nums sm:text-6xl">
                {scenario.afterStat}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8]">
                {scenario.afterMetricLabel}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#f2f0e8]">
                {scenario.afterBullets.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 sm:flex-row-reverse sm:text-right"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Clipped Overlay Layer (BEFORE — Leaking Account) */}
          <div
            className="ba-before pointer-events-none absolute inset-0 flex flex-col justify-between bg-[#161213] p-7 sm:p-10"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <div className="w-full max-w-lg">
              <span className="inline-flex rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/18 px-2.5 py-1 font-mono text-[11px] font-medium text-[#f0d3cf]">
                {scenario.beforeTag}
              </span>
              <p className="mt-4 font-display text-5xl font-semibold text-[#dca59e] tabular-nums sm:text-6xl">
                {scenario.beforeStat}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8]">
                {scenario.beforeMetricLabel}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#dcdad2]">
                {scenario.beforeBullets.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Vertical Draggable Divider Handle */}
          <div
            aria-hidden="true"
            style={{ left: `${split}%` }}
            className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#f3d587] shadow-[0_0_20px_rgba(243,213,135,0.65)]"
          >
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f3d587] bg-[#0d0e11] text-[#f3d587] shadow-lg">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>

          {/* Accessible range slider spanning entire frame for smooth mouse, touch & keyboard control */}
          <input
            type="range"
            min={12}
            max={88}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label={`Drag to compare Before and After for ${scenario.chip}`}
            className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        {/* Quick-jump buttons for accessibility & effortless reading (sm+) */}
        <div className="mt-4 hidden items-center justify-between text-xs text-[#b5b2a8] sm:flex">
          <button
            type="button"
            onClick={() => setSplit(82)}
            className="font-mono text-[11px] uppercase tracking-[0.12em] transition hover:text-[#f0d3cf]"
          >
            Inspect Before
          </button>
          <span className="hidden font-mono text-[11px] sm:inline">
            Drag divider horizontally ({split}%)
          </span>
          <button
            type="button"
            onClick={() => setSplit(18)}
            className="font-mono text-[11px] uppercase tracking-[0.12em] transition hover:text-[#f3d587]"
          >
            Inspect After
          </button>
        </div>
      </div>
    </section>
  );
}
