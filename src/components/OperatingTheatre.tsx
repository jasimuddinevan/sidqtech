"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    id: "diagnose",
    label: "Weeks 1–2",
    title: "Diagnose the real constraint.",
    summary:
      "Before changing bids, we audit pixel event loss, overlapping auctions, cohort payback, and post-click bounce rates.",
    output: "Breakeven & Constraint Map",
  },
  {
    id: "build",
    label: "Weeks 2–4",
    title: "Build the acquisition pipeline.",
    summary:
      "We wire server-side CAPI, launch structured weekly creative sprints, and route cold clicks to fast offer-matched pages.",
    output: "CAPI + Creative + Landers",
  },
  {
    id: "report",
    label: "Every Monday",
    title: "Report against real profit.",
    summary:
      "No vanity click PDFs. Leadership reviews store revenue, new-customer CPA, and contribution margin net of COGS and ad spend.",
    output: "Executive P&L Scorecard",
  },
  {
    id: "compound",
    label: "Days 45–90+",
    title: "Compound proven winners.",
    summary:
      "Budgets expand strictly when blended MER clears pre-agreed thresholds while fresh hooks rotate before fatigue sets in.",
    output: "Protected Scale Ramp",
  },
] as const;

const PIPELINE_PATH_CREATIVE = "M 150 62 C 190 62, 190 105, 225 105";
const PIPELINE_PATH_LANDERS = "M 150 148 C 190 148, 190 105, 225 105";
const PIPELINE_PATH_OUTPUT = "M 355 105 L 405 105";
const COMPOUND_CURVE_PATH =
  "M 0 155 C 120 150, 190 128, 280 94 C 365 62, 430 42, 520 22";

function StageVisual({ stageIndex }: { stageIndex: number }) {
  if (stageIndex === 0) {
    // Diagnose — Tracking Health & Spend Leak Map
    return (
      <div className="space-y-6 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
              Audit Diagnostic
            </p>
            <h4 className="mt-1 font-display text-[21px] font-medium tracking-[-0.015em] text-white/95">
              Signal Loss &amp; Waste Baseline
            </h4>
          </div>
          <span className="rounded-full border border-[#dca59e]/30 bg-[#9c4a42]/18 px-3 py-1 font-sans text-[11.5px] font-medium text-[#f2dbd7] backdrop-blur-sm">
            EMQ 5.8 → 9.4 Target
          </span>
        </div>

        <div className="space-y-4">
          {[
            { label: "Unattributed Browser Events", pct: 38, val: "38% missed", bad: true },
            { label: "Auction Overlap (14 Ad Sets)", pct: 29, val: "+29% CPM tax", bad: true },
            { label: "Mobile Landing Bounce (< 2s)", pct: 64, val: "3.9s LCP", bad: true },
            { label: "Margin Headroom Recovered", pct: 86, val: "Identified", bad: false },
          ].map((row, idx) => (
            <div key={row.label}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[12.5px]">
                <span className="font-normal text-[#ebe9e2]">{row.label}</span>
                <span
                  className={`font-sans font-medium tabular-nums ${
                    row.bad ? "text-[#e5b3ac]" : "text-[#f2dca2]"
                  }`}
                >
                  {row.val}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.11]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: `${row.pct}%`, transformOrigin: "left" }}
                  className={`h-full rounded-full ${
                    row.bad ? "bg-[#c87d74]" : "bg-gradient-to-r from-amber-400/90 to-[#f3d587]"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stageIndex === 1) {
    // Build — Continuous Live SVG Pipeline Diagram
    return (
      <div className="space-y-6 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
              System Architecture
            </p>
            <h4 className="mt-1 font-display text-[21px] font-medium tracking-[-0.015em] text-white/95">
              Linked Acquisition Pipeline
            </h4>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#b8d4be]/25 bg-[#b8d4be]/10 px-3 py-1 font-sans text-[11.5px] font-medium text-[#cbe1d0]">
            <span
              aria-hidden="true"
              className="svg-live-dot h-1.5 w-1.5 rounded-full bg-[#b8d4be]"
            />
            Deduplicated Flow
          </span>
        </div>

        <svg
          viewBox="0 0 560 210"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Creative Matrix and Offer Pages flow continuously into Server-Side CAPI feeding Clean Bidding"
        >
          {/* Base guide rails */}
          <path
            d={PIPELINE_PATH_CREATIVE}
            fill="none"
            stroke="rgba(243,213,135,0.24)"
            strokeWidth="1.5"
          />
          <path
            d={PIPELINE_PATH_LANDERS}
            fill="none"
            stroke="rgba(243,213,135,0.24)"
            strokeWidth="1.5"
          />
          <path
            d={PIPELINE_PATH_OUTPUT}
            fill="none"
            stroke="rgba(184,212,190,0.28)"
            strokeWidth="1.5"
          />

          {/* Continuous looping dashed stream lines */}
          <path
            d={PIPELINE_PATH_CREATIVE}
            fill="none"
            stroke="rgba(243,213,135,0.82)"
            strokeWidth="2"
            strokeLinecap="round"
            className="svg-flow-line"
          />
          <path
            d={PIPELINE_PATH_LANDERS}
            fill="none"
            stroke="rgba(243,213,135,0.82)"
            strokeWidth="2"
            strokeLinecap="round"
            className="svg-flow-line"
          />
          <path
            d={PIPELINE_PATH_OUTPUT}
            fill="none"
            stroke="rgba(184,212,190,0.9)"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="svg-flow-line"
          />

          {/* Continuous traveling signal pulses (negative begin keeps every pulse on-path at frame 0) */}
          <g className="svg-motion-only" aria-hidden="true">
            {[-0.2, -1.25].map((begin) => (
              <g key={`creative-${begin}`}>
                <circle r="6" fill="rgba(243,213,135,0.26)">
                  <animateMotion
                    dur="2.1s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_CREATIVE}
                  />
                </circle>
                <circle r="2.6" fill="#f3d587">
                  <animateMotion
                    dur="2.1s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_CREATIVE}
                  />
                </circle>
              </g>
            ))}

            {[-0.65, -1.7].map((begin) => (
              <g key={`landers-${begin}`}>
                <circle r="6" fill="rgba(243,213,135,0.26)">
                  <animateMotion
                    dur="2.1s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_LANDERS}
                  />
                </circle>
                <circle r="2.6" fill="#f3d587">
                  <animateMotion
                    dur="2.1s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_LANDERS}
                  />
                </circle>
              </g>
            ))}

            {[-0.3, -1.05].map((begin) => (
              <g key={`output-${begin}`}>
                <circle r="6.5" fill="rgba(184,212,190,0.3)">
                  <animateMotion
                    dur="1.5s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_OUTPUT}
                  />
                </circle>
                <circle r="2.8" fill="#d3ead8">
                  <animateMotion
                    dur="1.5s"
                    begin={`${begin}s`}
                    repeatCount="indefinite"
                    path={PIPELINE_PATH_OUTPUT}
                  />
                </circle>
              </g>
            ))}
          </g>

          {/* Soft translucent glass nodes */}
          <g>
            <rect
              x="8"
              y="34"
              width="142"
              height="56"
              rx="10"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.18)"
            />
            <text x="24" y="57" fill="#f2dca2" fontSize="11" fontWeight="500" fontFamily="var(--font-sans)">
              Creative
            </text>
            <text x="24" y="75" fill="#faf9f6" fontSize="12" fontWeight="500" fontFamily="var(--font-sans)">
              Weekly Sprint Matrix
            </text>
          </g>
          <g>
            <rect
              x="8"
              y="120"
              width="142"
              height="56"
              rx="10"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.18)"
            />
            <text x="24" y="143" fill="#f2dca2" fontSize="11" fontWeight="500" fontFamily="var(--font-sans)">
              Landers
            </text>
            <text x="24" y="161" fill="#faf9f6" fontSize="12" fontWeight="500" fontFamily="var(--font-sans)">
              0.9s Offer Pages
            </text>
          </g>
          <g>
            <rect
              x="225"
              y="73"
              width="130"
              height="64"
              rx="10"
              fill="rgba(243,213,135,0.1)"
              stroke="rgba(243,213,135,0.52)"
            />
            <circle cx="340" cy="87" r="2.6" fill="#f3d587" className="svg-live-dot" />
            <text x="241" y="99" fill="#f2dca2" fontSize="11" fontWeight="500" fontFamily="var(--font-sans)">
              Core Signal
            </text>
            <text x="241" y="119" fill="#ffffff" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
              Server CAPI
            </text>
          </g>
          <g>
            <rect
              x="405"
              y="73"
              width="146"
              height="64"
              rx="10"
              fill="rgba(184,212,190,0.08)"
              stroke="rgba(184,212,190,0.45)"
            />
            <circle cx="536" cy="87" r="2.6" fill="#b8d4be" className="svg-live-dot" />
            <text x="421" y="99" fill="#cbe1d0" fontSize="11" fontWeight="500" fontFamily="var(--font-sans)">
              Output
            </text>
            <text x="421" y="119" fill="#ffffff" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
              Clean Bidding
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (stageIndex === 2) {
    // Report — Platform Vanity ROAS vs Real P&L Reconciliation
    return (
      <div className="space-y-5 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
              Monday Reconciliation
            </p>
            <h4 className="mt-1 font-display text-[21px] font-medium tracking-[-0.015em] text-white/95">
              Truth vs. Platform Claims
            </h4>
          </div>
          <span className="font-sans text-[11.5px] font-normal text-[#c2bfb6]">
            Illustrative P&amp;L
          </span>
        </div>

        <div className="divide-y divide-white/10">
          {[
            { metric: "Attributed Revenue", claim: "$312K (double-counted)", truth: "$248K verified" },
            { metric: "Blended Efficiency", claim: "5.9x Platform ROAS", truth: "4.2x Store MER" },
            { metric: "New-Customer Cost", claim: "$19.20 blended", truth: "$24.10 pure nCAC" },
            { metric: "Contribution Margin", claim: "Not reported", truth: "+31.4% net profit" },
          ].map((row) => (
            <div
              key={row.metric}
              className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:items-center sm:gap-3"
            >
              <span className="text-[12.5px] font-medium text-white/95 sm:col-span-4">
                {row.metric}
              </span>
              <span className="font-sans text-[12px] text-[#b0aea6] line-through sm:col-span-4">
                {row.claim}
              </span>
              <span className="font-sans text-[12.5px] font-medium text-[#f2dca2] tabular-nums sm:col-span-4 sm:text-right">
                {row.truth}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Compound — Scale Curve SVG
  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
            Margin-Protected Scale
          </p>
          <h4 className="mt-1 font-display text-[21px] font-medium tracking-[-0.015em] text-white/95">
            90-Day Spend &amp; Profit Ramp
          </h4>
        </div>
        <span className="rounded-full border border-amber-200/30 bg-amber-200/12 px-3 py-1 font-sans text-[11.5px] font-medium text-[#f2dca2]">
          Guardrails Active
        </span>
      </div>

      <svg viewBox="0 0 520 180" className="h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="compoundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(243,213,135,0.34)" />
            <stop offset="100%" stopColor="rgba(243,213,135,0.0)" />
          </linearGradient>
        </defs>
        {[40, 85, 130].map((y) => (
          <line
            key={y}
            x1="0"
            x2="520"
            y1={y}
            y2={y}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="4 6"
          />
        ))}
        <path
          d={`${COMPOUND_CURVE_PATH} L 520 175 L 0 175 Z`}
          fill="url(#compoundGrad)"
        />
        <path
          d={COMPOUND_CURVE_PATH}
          fill="none"
          stroke="rgba(243,213,135,0.34)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={COMPOUND_CURVE_PATH}
          fill="none"
          stroke="#f3d587"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="svg-flow-line-slow"
        />
        <g className="svg-motion-only" aria-hidden="true">
          <circle r="7" fill="rgba(243,213,135,0.28)">
            <animateMotion dur="3.4s" repeatCount="indefinite" path={COMPOUND_CURVE_PATH} />
          </circle>
          <circle r="3" fill="#fef3c7">
            <animateMotion dur="3.4s" repeatCount="indefinite" path={COMPOUND_CURVE_PATH} />
          </circle>
        </g>
        <text x="8" y="144" fill="#b8b5ac" fontSize="11" fontFamily="var(--font-sans)">Day 1</text>
        <text x="235" y="114" fill="#b8b5ac" fontSize="11" fontFamily="var(--font-sans)">Day 45</text>
        <text x="458" y="16" fill="#f2dca2" fontSize="11" fontWeight="500" fontFamily="var(--font-sans)">Day 90+</text>
      </svg>

      <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
        <div>
          <p className="font-display text-lg font-medium text-white">Weekly</p>
          <p className="font-sans text-[11.5px] text-[#c2bfb6]">Hook refresh</p>
        </div>
        <div>
          <p className="font-display text-lg font-medium text-[#f2dca2]">Daily</p>
          <p className="font-sans text-[11.5px] text-[#c2bfb6]">MER guardrails</p>
        </div>
        <div>
          <p className="font-display text-lg font-medium text-[#cbe1d0]">94%</p>
          <p className="font-sans text-[11.5px] text-[#c2bfb6]">12-mo retention</p>
        </div>
      </div>
    </div>
  );
}

/**
 * True GSAP ScrollTrigger Pinned Operating Theatre (desktop lg+).
 * Scrolling seamlessly transforms ONE shared architectural stage through 01 -> 04
 * so context never breaks. Falls back cleanly to interactive vertical flow on mobile.
 */
export function OperatingTheatre() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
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
      slides.forEach((el, i) => {
        gsap.set(el, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 28,
          scale: i === 0 ? 1 : 0.98,
        });
      });

      const tl = gsap.timeline({ paused: true });
      // Normalized 0..1 timeline with calm holds and continuous scrubbed cross-glides
      const transitions = [
        { from: 0, to: 1, start: 0.17, dur: 0.13 },
        { from: 1, to: 2, start: 0.44, dur: 0.13 },
        { from: 2, to: 3, start: 0.71, dur: 0.13 },
      ];
      transitions.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -24, scale: 0.98, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 28, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.inOut" },
            start
          );
        }
      });
      tl.to({}, { duration: 0.16 }); // calm end hold on Stage 4

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2300",
        pin: true,
        scrub: 0.55,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.235 ? 0 : p < 0.505 ? 1 : p < 0.775 ? 2 : 3;
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${p})`;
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
        gsap.set(enterEl, { clearProps: "opacity,transform" });
      };
    });

    return () => mm.revert();
  }, []);

  const handleStageSelect = (idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFractions = [0.06, 0.37, 0.64, 0.92];
      const frac = stopFractions[idx] ?? 0;
      const targetY = tr.start + frac * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveIndex(idx);
  };

  const current = STAGES[activeIndex] ?? STAGES[0];

  return (
    <section
      id="what-we-do"
      ref={sectionRef}
      className="theatre-section relative bg-[#0c0d11]"
    >
      <div id="process" className="scroll-mt-24" />
      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center border-y border-white/10 py-20 lg:py-0"
      >
        <div
          ref={enterRef}
          className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            {/* Left Pinned Narrative Stepper */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                Operating System
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                One continuous path from leak to scale.
              </h2>

              <div className="relative mt-8 pl-6">
                {/* Continuous vertical scroll progress track */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-white/10"
                >
                  <div
                    ref={progressBarRef}
                    style={{
                      transform: `scaleY(${(activeIndex + 1) / STAGES.length})`,
                      transformOrigin: "top",
                    }}
                    className="h-full w-full rounded-full bg-[#f3d587] transition-transform duration-150 lg:transition-none"
                  />
                </div>

                <div className="space-y-4">
                  {STAGES.map((stage, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleStageSelect(idx)}
                        className={`block w-full text-left transition-opacity duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 ${
                          isActive ? "opacity-100" : "opacity-35 hover:opacity-75"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-500 ${
                              isActive ? "bg-[#f3d587]" : "bg-white/30"
                            }`}
                          />
                          <span className="font-display text-xl font-semibold text-white">
                            {stage.title}
                          </span>
                        </div>
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p className="pt-1.5 pl-4 text-sm leading-[1.6] text-[#dcdad2]">
                              {stage.summary}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Shared Scroll-Scrubbed Glossy Glass Stage */}
            <div className="relative lg:col-span-7">
              <div
                aria-hidden="true"
                className="glossy-aura pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(ellipse_at_28%_22%,rgba(243,213,135,0.16),rgba(200,208,225,0.06)_45%,transparent_72%)] blur-2xl"
              />
              <div className="theatre-stage dark-panel glossy-glass-stage glossy-soft-text relative overflow-hidden rounded-2xl p-6 sm:p-9">
                <div className="relative lg:min-h-[19.5rem]">
                  {STAGES.map((stage, idx) => (
                    <div
                      key={stage.id}
                      ref={(el) => {
                        slideRefs.current[idx] = el;
                      }}
                      aria-hidden={idx !== activeIndex}
                      className={`${
                        idx === activeIndex ? "flex" : "hidden lg:flex pointer-events-none"
                      } flex-col justify-center will-change-[opacity,transform] lg:absolute lg:inset-0`}
                    >
                      <StageVisual stageIndex={idx} />
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                  <span className="font-sans text-[12px] text-[#c4c1b8]">
                    {current.label} · Output: <strong className="font-medium text-white/95">{current.output}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-sans font-medium text-[#f2dca2]">
                    <span>{activeIndex < 3 ? "Keep scrolling" : "Next: Three Practices"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
