"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Check, X } from "lucide-react";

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
 * Effortless Zero-Drag Sticky Scroll Before -> After Transformation Theatre.
 * Desktop (lg+): pins softly while scrolling steps continuously across all 4 scenarios.
 * Side-by-side layout keeps BOTH Before & After readable in a single glance—no dragging
 * required, zero clipped overlapping text.
 * Mobile (< lg): chip selector + vertical stacked Before -> After card flow.
 */
export function BeforeAfterStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bridgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const afterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const enterEl = enterRef.current;
    if (!section || !pinEl || !enterEl) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      // Soft scroll-linked entrance glide before pinning begins
      const enterTween = gsap.fromTo(
        enterEl,
        { opacity: 0.25, y: 34, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            end: "top 16%",
            scrub: 0.5,
          },
        }
      );

      const slides = slideRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      const bridges = bridgeRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      const afters = afterRefs.current.filter((el): el is HTMLDivElement => Boolean(el));

      slides.forEach((el, i) => {
        gsap.set(el, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 30,
          scale: i === 0 ? 1 : 0.98,
        });
      });
      bridges.forEach((el, i) => {
        gsap.set(el, { scaleX: i === 0 ? 1 : 0, transformOrigin: "left" });
      });
      afters.forEach((el, i) => {
        gsap.set(el, { opacity: i === 0 ? 1 : 0.45, y: i === 0 ? 0 : 10 });
      });

      const tl = gsap.timeline({ paused: true });
      const stops = [
        { from: 0, to: 1, start: 0.17, dur: 0.12 },
        { from: 1, to: 2, start: 0.44, dur: 0.12 },
        { from: 2, to: 3, start: 0.71, dur: 0.12 },
      ];

      stops.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -26, scale: 0.98, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 30, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (bridges[to]) {
          tl.fromTo(
            bridges[to],
            { scaleX: 0 },
            { scaleX: 1, duration: dur * 0.95, ease: "power2.out" },
            start + dur * 0.28
          );
        }
        if (afters[to]) {
          tl.fromTo(
            afters[to],
            { opacity: 0.42, y: 10 },
            { opacity: 1, y: 0, duration: dur * 0.9, ease: "power2.out" },
            start + dur * 0.35
          );
        }
      });
      tl.to({}, { duration: 0.17 }); // calm end hold on Vanity ROAS

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2350",
        pin: true,
        scrub: 0.55,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.23 ? 0 : p < 0.5 ? 1 : p < 0.77 ? 2 : 3;
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        tl.kill();
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
        slides.forEach((el) => gsap.set(el, { clearProps: "opacity,transform" }));
        bridges.forEach((el) => gsap.set(el, { clearProps: "transform" }));
        afters.forEach((el) => gsap.set(el, { clearProps: "opacity,transform" }));
        gsap.set(enterEl, { clearProps: "opacity,transform" });
      };
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      const enterTween = gsap.fromTo(
        enterEl,
        { opacity: 0.3, y: 24 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            end: "top 35%",
            scrub: 0.4,
          },
        }
      );
      return () => {
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
        gsap.set(enterEl, { clearProps: "opacity,transform" });
      };
    });

    return () => mm.revert();
  }, []);

  const handleSelect = (idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFractions = [0.05, 0.36, 0.63, 0.92];
      const targetY = tr.start + (stopFractions[idx] ?? 0) * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <section
      id="problems"
      ref={sectionRef}
      className="chapter-teal relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:py-0"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                Before → After Diagnostic
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                How we turn hidden leaks into net margin.
              </h2>
            </div>

            {/* 4 Effortless Scenario Pills (click to jump, or simply scroll) */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Growth leak scenarios"
            >
              {SCENARIOS.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelect(idx)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                      active
                        ? "preserve-light border-[#f3d587]/65 bg-[#f3d587]/15 text-[#f3d587]"
                        : "border-white/12 bg-white/[0.03] text-[#dbd9d1] hover:border-white/28 hover:text-white"
                    }`}
                  >
                    {item.chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continuous Horizontal Scroll Progress Rail */}
          <div
            aria-hidden="true"
            className="mt-7 hidden h-[2px] w-full overflow-hidden rounded-full bg-white/10 lg:block"
          >
            <div
              ref={progressBarRef}
              style={{
                transform: `scaleX(${(activeIndex + 1) / SCENARIOS.length})`,
                transformOrigin: "left",
              }}
              className="h-full w-full rounded-full bg-[#f3d587]"
            />
          </div>

          {/* Unified Zero-Drag Side-by-Side Stage (desktop scrub-stacked, mobile clean vertical) */}
          <div className="relative mt-6 lg:min-h-[24.5rem]">
            {SCENARIOS.map((scenario, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={scenario.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  aria-hidden={!isActive}
                  className={`${
                    isActive ? "block" : "hidden lg:block pointer-events-none"
                  } will-change-[opacity,transform] lg:absolute lg:inset-0`}
                >
                  <p className="mb-5 max-w-2xl text-sm text-[#dbd9d1] sm:text-base">
                    {scenario.headline}
                  </p>

                  <div className="dark-panel grid overflow-hidden rounded-xl border border-white/14 bg-[#101116] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.85)] lg:grid-cols-[1fr_auto_1fr]">
                    {/* BEFORE Column */}
                    <div className="flex flex-col justify-between bg-[#151112] p-6 sm:p-8 lg:p-9">
                      <div>
                        <span className="inline-flex rounded-md border border-[#dca59e]/40 bg-[#9c4a42]/18 px-2.5 py-1 font-mono text-[11px] font-medium text-[#f0d3cf]">
                          {scenario.beforeTag}
                        </span>
                        <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <p className="font-display text-4xl font-semibold text-[#dca59e] tabular-nums sm:text-5xl lg:text-6xl">
                            {scenario.beforeStat}
                          </p>
                          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8]">
                            {scenario.beforeMetricLabel}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-[#dcdad2]">
                        {scenario.beforeBullets.map((line) => (
                          <li key={line} className="flex items-start gap-2.5">
                            <X
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Center Transformation Bridge (animated arrow beam driven by scroll) */}
                    <div
                      aria-hidden="true"
                      className="relative flex items-center justify-center border-y border-white/10 bg-[#0d0e12] px-4 py-3 lg:w-20 lg:flex-col lg:border-x lg:border-y-0 lg:px-0 lg:py-0"
                    >
                      <div className="hidden h-[2px] w-full overflow-hidden bg-white/10 lg:block">
                        <div
                          ref={(el) => {
                            bridgeRefs.current[idx] = el;
                          }}
                          className="h-full w-full bg-gradient-to-r from-[#dca59e] to-[#f3d587]"
                        />
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f3d587]/45 bg-[#12110d] text-[#f3d587] lg:absolute">
                        <ArrowRight className="hidden h-4 w-4 lg:block" />
                        <ArrowDown className="h-4 w-4 lg:hidden" />
                      </span>
                    </div>

                    {/* AFTER Column */}
                    <div
                      ref={(el) => {
                        afterRefs.current[idx] = el;
                      }}
                      className="relative flex flex-col justify-between bg-[#14130f] p-6 sm:p-8 lg:p-9 will-change-[opacity,transform]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-500/70 to-[#f3d587]"
                      />
                      <div>
                        <span className="inline-flex rounded-md border border-amber-300/35 bg-amber-300/12 px-2.5 py-1 font-mono text-[11px] font-medium text-[#f3d587]">
                          {scenario.afterTag}
                        </span>
                        <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <p className="font-display text-4xl font-semibold text-[#f3d587] tabular-nums sm:text-5xl lg:text-6xl">
                            {scenario.afterStat}
                          </p>
                          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8]">
                            {scenario.afterMetricLabel}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-[#f2f0e8]">
                        {scenario.afterBullets.map((line) => (
                          <li key={line} className="flex items-start gap-2.5">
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
                </div>
              );
            })}
          </div>

          <div className="mt-5 hidden items-center justify-between text-xs text-[#b5b2a8] lg:flex">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Scroll naturally to inspect each fix
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#f3d587]">
              <span>
                {activeIndex < SCENARIOS.length - 1
                  ? `Next: ${SCENARIOS[activeIndex + 1]?.chip}`
                  : "Next: Operating Standard"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
