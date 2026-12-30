"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, X } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CODE_PROTECTION_PILLARS,
  CODE_UPGRADE_PILLARS,
  INTERNAL_TOPOLOGY_NODES,
  RANKING_PROOF_SERIES,
  RANKING_PROOF_STATS,
  SYSTEM_COMPARISON_STAGES,
  WATERFALL_DATA,
  WHY_TRADITIONAL_SEO_FAILS,
} from "@/lib/seo-config";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import { useTheme } from "@/components/ThemeProvider";

gsap.registerPlugin(ScrollTrigger);

const subscribeClient = () => () => {};

/**
 * Shared GSAP ScrollTrigger hook powering sticky scroll-scrubbed step progression
 * across multi-tab interactive sections on desktop (lg+), with smooth click-to-jump
 * and clean fallbacks on mobile or reduced-motion viewports.
 */
function usePinnedScrollTabs({
  sectionRef,
  pinRef,
  enterRef,
  count,
  scrollLength,
  onIndexChange,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  pinRef: React.RefObject<HTMLDivElement | null>;
  enterRef: React.RefObject<HTMLDivElement | null>;
  count: number;
  scrollLength: number;
  onIndexChange: (index: number) => void;
}) {
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const onIndexChangeRef = useRef(onIndexChange);

  useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  }, [onIndexChange]);

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const enterEl = enterRef.current;
    if (!section || !pinEl || !enterEl || count < 2) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const enterTween = gsap.fromTo(
        enterEl,
        { opacity: 0.25, y: 32, scale: 0.985 },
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
        end: `+=${scrollLength}`,
        pin: true,
        scrub: 0.85,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.min(count - 1, Math.floor(p * count * 0.999));
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            onIndexChangeRef.current(idx);
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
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
            end: "top 24%",
            scrub: 0.45,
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
  }, [sectionRef, pinRef, enterRef, count, scrollLength]);

  const selectIndex = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    lastIdxRef.current = clamped;
    onIndexChangeRef.current(clamped);

    const trigger = triggerRef.current;
    if (trigger && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const centerProgress = count > 1 ? (clamped + 0.35) / count : 0;
      const targetY =
        trigger.start + Math.min(0.96, centerProgress) * (trigger.end - trigger.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return selectIndex;
}

/* ---------- Section 2: Why Traditional SEO Doesn't Work Anymore ---------- */
export function WhyTraditionalSeoSection() {
  return (
    <section
      id="why-traditional"
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <ScrollReveal>
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                The Structural Shift
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
                Why traditional SEO doesn&apos;t work anymore.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
                In the AI search era, retrofitting meta plugins and isolated blog posts on top of an
                unoptimized application codebase hits a hard ceiling. Search and retrieval engines
                judge internal code quality first.
              </p>
            </ScrollReveal>
          </div>

          <div className="space-y-6 lg:col-span-7">
            {WHY_TRADITIONAL_SEO_FAILS.map((item, idx) => (
              <ScrollReveal key={item.tag} delay={idx * 0.06}>
                <InteractiveCard className="liquid-glass-card rounded-2xl border border-white/12 p-7 sm:p-8">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dca59e]">
                    {item.tag}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.68] text-[#dcdad2] sm:text-[15px]">
                    {item.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {item.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-xs leading-[1.6] text-[#c8c5bc] sm:text-sm"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#dca59e]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </InteractiveCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Section 3: Upgraded System-Level SEO (Sticky Scroll-Driven Dual Visual) ---------- */
export function SystemLevelSeoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeStage = SYSTEM_COMPARISON_STAGES[activeIdx] ?? SYSTEM_COMPARISON_STAGES[0];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: SYSTEM_COMPARISON_STAGES.length,
    scrollLength: 1850,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="system-level-seo"
      ref={sectionRef}
      className="chapter-teal relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="teal" texture="dot-dark" />

      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-10"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                System Upgrade
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-4xl lg:text-[2.75rem]">
                An upgraded system-level search engine optimization.
              </h2>
              <p className="mt-3 text-sm leading-[1.65] text-[#dbd9d1] sm:text-base">
                Scroll or select any stage below to step through how surface marketing plugins
                compare against upgraded internal software SEO.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Compare traditional vs system-level SEO layers"
            >
              {SYSTEM_COMPARISON_STAGES.map((stage, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={stage.label}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectIndex(idx)}
                    className={`rounded-md border px-3.5 py-2 font-mono text-xs font-medium transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      selected
                        ? "preserve-light border-amber-300/60 bg-white text-[#050508]"
                        : "border-white/12 bg-white/[0.04] text-stone-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dual Architectural Contrast Visual */}
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {/* Left Visual: Traditional Surface SEO */}
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#111216]/95 p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#dca59e]">
                    Traditional Surface SEO
                  </span>
                  <span className="font-mono text-[11px] text-[#c8c5bc]">
                    External Plugin Layer
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {SYSTEM_COMPARISON_STAGES.map((stage, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={stage.label}
                        type="button"
                        onClick={() => selectIndex(idx)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? "border-[#dca59e]/45 bg-[#9c4a42]/12"
                            : "border-white/8 bg-white/[0.02] opacity-65 hover:opacity-100"
                        }`}
                      >
                        <X
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#dca59e]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-sm font-semibold text-white">
                              {stage.traditionalLabel}
                            </p>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400">
                              {stage.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#c8c5bc]">
                            {stage.traditionalDetail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-white/8 bg-white/[0.02] px-4 py-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-stone-400">
                  <span>Signal Strength Through Code</span>
                  <span className="text-[#dca59e]">Throttled at Render Layer</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    animate={reducedMotion ? undefined : { width: "36%" }}
                    initial={{ width: "36%" }}
                    className="h-full rounded-full bg-[#dca59e]/75"
                  />
                </div>
              </div>
            </div>

            {/* Right Visual: Upgraded Core Software Internal SEO */}
            <div className="liquid-glass-card flex h-full flex-col justify-between rounded-2xl border border-amber-300/30 p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                    Core Software Internal SEO
                  </span>
                  <span className="font-mono text-[11px] text-[#b8d4be]">
                    Compiled in Codebase
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {SYSTEM_COMPARISON_STAGES.map((stage, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={stage.label}
                        type="button"
                        onClick={() => selectIndex(idx)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? "border-amber-300/50 bg-amber-300/12"
                            : "border-white/10 bg-white/[0.03] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-sm font-semibold text-white">
                              {stage.coreLabel}
                            </p>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#f3d587]">
                              {stage.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#dcdad2]">
                            {stage.coreDetail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-amber-300/25 bg-amber-300/8 px-4 py-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-stone-300">
                  <span>Active Stage: {activeStage.label}</span>
                  <span className="text-[#b8d4be]">Clean End-to-End Propagation</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    key={activeStage.label}
                    initial={{ width: "35%" }}
                    animate={{ width: `${Math.min(100, 62 + (activeIdx + 1) * 9.5)}%` }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#f3d587] to-[#b8d4be]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Section 4: Upgrading Application Code for Internal SEO (Sticky Stack) ---------- */
export function CodeUpgradeStackSection() {
  return (
    <section
      id="internal-code-upgrade"
      className="chapter-violet relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-3xl">
          <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
            Core Engineering Refactor
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
            How we upgrade software source code for internal SEO.
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
            Each layer below pins directly inside application components, routing config, and
            data serialization—turning search performance into a permanent software property.
          </p>
        </ScrollReveal>

        <StickyStack className="mt-12 pb-6">
          {CODE_UPGRADE_PILLARS.map((pillar, idx) => (
            <StickyStackCard
              key={pillar.title}
              index={idx}
              total={CODE_UPGRADE_PILLARS.length}
            >
              <div className="rounded-2xl border border-white/12 bg-[#111216] p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] sm:p-10">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-8">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {pillar.eyebrow}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                      {pillar.summary}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 lg:col-span-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      {pillar.metricsLabel}
                    </p>
                    <p className="mt-1 font-display text-3xl font-semibold text-[#f3d587]">
                      {pillar.metricsValue}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
                      {pillar.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#dbd9d1]"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </StickyStackCard>
          ))}
        </StickyStack>
      </div>
    </section>
  );
}

/* ---------- Section 5: Render & Crawl Architecture (Scroll-Driven Toggle Waterfall) ---------- */
const WATERFALL_MODES = ["core", "legacy"] as const;

export function RenderCrawlWaterfallSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const mode = WATERFALL_MODES[activeIdx] ?? "core";
  const active = WATERFALL_DATA[mode];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: WATERFALL_MODES.length,
    scrollLength: 1150,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="render-crawl"
      ref={sectionRef}
      className="chapter-slate relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-10"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                Crawler Mechanics
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-4xl">
                How Googlebot and AI crawlers parse your app on byte one.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
                When competitors force bots through client JavaScript hydration, crawl queues
                stall. Scroll or toggle below to compare byte-one Edge SSR HTML against legacy
                client bundles.
              </p>

              <div
                className="mt-7 inline-flex rounded-lg border border-white/12 bg-white/[0.04] p-1"
                role="tablist"
                aria-label="Compare crawler waterfall modes"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "core"}
                  onClick={() => selectIndex(0)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    mode === "core"
                      ? "preserve-light bg-white text-[#050508]"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  Core Software SSR
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "legacy"}
                  onClick={() => selectIndex(1)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    mode === "legacy"
                      ? "preserve-light bg-white text-[#050508]"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  Legacy Client JS
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      Request Trace Simulation
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-white">
                      {active.label}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors duration-500 ${
                      mode === "core"
                        ? "border-amber-300/35 bg-amber-300/10 text-[#f3d587]"
                        : "border-[#dca59e]/35 bg-[#9c4a42]/12 text-[#dca59e]"
                    }`}
                  >
                    {active.indexStatus}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0.01, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                    }}
                    exit={{
                      opacity: 0.01,
                      y: -10,
                      transition: { duration: 0.24, ease: "easeIn" },
                    }}
                    className="mt-6 space-y-5"
                  >
                    {active.steps.map((bar, barIdx) => (
                      <div key={bar.step} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">{bar.step}</span>
                          <span
                            className={`font-mono font-semibold ${
                              bar.status === "fast" ? "text-[#b8d4be]" : "text-[#dca59e]"
                            }`}
                          >
                            +{bar.timingMs}ms
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.widthPct}%` }}
                            transition={{
                              duration: 0.72,
                              delay: barIdx * 0.07,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`h-full rounded-full ${
                              bar.status === "fast"
                                ? "bg-gradient-to-r from-[#f3d587] to-[#b8d4be]"
                                : "bg-[#dca59e]/80"
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-[#c8c5bc]">{bar.note}</p>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                  <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      First Byte (TTFB)
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-white">
                      {active.ttfb}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      Full Indexable Ready
                    </p>
                    <p
                      className={`mt-1 font-display text-2xl font-semibold ${
                        mode === "core" ? "text-[#f3d587]" : "text-[#dca59e]"
                      }`}
                    >
                      {active.crawlerReady}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Section 6: Internal Linking & AI Entity Topology (Sticky Scroll-Driven) ---------- */
export function InternalEntityTopologySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const active = INTERNAL_TOPOLOGY_NODES[activeIdx] ?? INTERNAL_TOPOLOGY_NODES[0];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: INTERNAL_TOPOLOGY_NODES.length,
    scrollLength: 1850,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="internal-topology"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-10"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="max-w-3xl">
            <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
              Internal Authority &amp; AI Search
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
              Built to feed both Google rankings and AI retrieval engines.
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
              Scroll or select any internal architecture layer to see how typed linking routes and
              compiled JSON-LD entities compound visibility across organic search and AI answer
              models.
            </p>
          </div>

          <div
            className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            role="tablist"
            aria-label="Internal SEO entity layers"
          >
            {INTERNAL_TOPOLOGY_NODES.map((node, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectIndex(idx)}
                  className={`relative rounded-xl border p-5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    selected
                      ? "border-amber-300/60 bg-[#151513] shadow-sm"
                      : "border-white/12 bg-[#111216] opacity-80 hover:border-white/25 hover:opacity-100"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="internal-topology-pill"
                      transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                      className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-[#f3d587]"
                      aria-hidden="true"
                    />
                  )}
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#f3d587]">
                    {node.role}
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold text-white">
                    {node.label}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6" role="tabpanel">
            <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0.01, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0.01,
                    y: -10,
                    transition: { duration: 0.24, ease: "easeIn" },
                  }}
                  className="grid gap-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-7">
                    <span className="inline-block rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 font-mono text-[11px] font-medium text-[#f3d587]">
                      {active.outcomeMetric}
                    </span>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {active.label}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                      {active.summary}
                    </p>
                  </div>

                  <div className="dark-panel rounded-xl border border-white/12 bg-[#0d0e13] p-5 lg:col-span-5">
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      Code-Level Contract
                    </p>
                    <pre className="overflow-x-auto font-mono text-xs leading-[1.75] text-[#e6e4dc]">
                      {active.codeSnippet.join("\n")}
                    </pre>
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

/* ---------- Section 7: Speed Budgets, Geo-Routing & Zero-Regression Rank Lock (Sticky Left-to-Right Scroll Wave) ---------- */
export function RankProtectionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const cardWrapRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardGlowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const theme = useTheme();
  const isLight = theme === "light";

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const enterEl = enterRef.current;
    if (!section || !pinEl || !enterEl) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const enterTween = gsap.fromTo(
        enterEl,
        { opacity: 0.25, y: 32, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            end: "top 18%",
            scrub: 0.5,
          },
        }
      );

      const count = CODE_PROTECTION_PILLARS.length;
      const applyWave = (p: number) => {
        for (let i = 0; i < count; i += 1) {
          const cardEl = cardWrapRefs.current[i];
          const glowEl = cardGlowRefs.current[i];
          const center = count > 1 ? i / (count - 1) : 0;
          const dist = Math.abs(p - center);
          const norm = Math.min(1, dist / 0.48);
          const weight = Math.pow(Math.cos(norm * (Math.PI / 2)), 2);

          if (cardEl) {
            const liftY = -14 * weight;
            const scaleVal = 0.985 + 0.04 * weight;
            cardEl.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`;
            cardEl.style.opacity = (0.68 + 0.32 * weight).toFixed(3);
          }
          if (glowEl) {
            glowEl.style.opacity = weight.toFixed(3);
          }
        }
      };

      applyWave(0);

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1400",
        pin: true,
        scrub: 0.45,
        onUpdate: (self) => {
          const p = self.progress;
          applyWave(p);
          const idx = Math.min(count - 1, Math.round(p * (count - 1)));
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setSelectedIdx(idx);
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
        gsap.set(enterEl, { clearProps: "opacity,transform" });
        cardWrapRefs.current.forEach((el) => {
          if (el) {
            el.style.transform = "";
            el.style.opacity = "";
          }
        });
        cardGlowRefs.current.forEach((el) => {
          if (el) el.style.opacity = "";
        });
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
            end: "top 24%",
            scrub: 0.45,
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

  const handleSelectCard = (idx: number) => {
    lastIdxRef.current = idx;
    setSelectedIdx(idx);
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const frac = CODE_PROTECTION_PILLARS.length > 1 ? idx / (CODE_PROTECTION_PILLARS.length - 1) : 0;
      const targetY = tr.start + frac * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="rank-protection"
      ref={sectionRef}
      className="chapter-teal relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="teal" texture="dot-dark" />

      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-10"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                System Guardrails
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Code-locked speed, clean geo-routing, and rank protection.
              </h2>
            </div>
            <p className="text-[15px] leading-[1.68] text-[#dbd9d1] lg:col-span-5">
              Every gain stays locked across deployments—and high-intent organic traffic pairs directly
              with our Web Engineering shell and Meta Ads acquisition loop.
            </p>
          </div>

          <div className="mt-14">
            <div className="grid gap-5 lg:grid-cols-3">
              {CODE_PROTECTION_PILLARS.map((pillar, idx) => {
                const selected = idx === selectedIdx;
                return (
                  <button
                    key={pillar.id}
                    ref={(el) => {
                      cardWrapRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectCard(idx)}
                    className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border p-6 text-left transition-colors duration-200 will-change-transform focus-visible:outline-2 focus-visible:outline-amber-300 sm:p-7 ${
                      selected
                        ? "border-amber-300/60 bg-[#151513] shadow-[0_24px_60px_-24px_rgba(243,213,135,0.22)]"
                        : "border-white/12 bg-[#111216]"
                    }`}
                  >
                    <div
                      ref={(el) => {
                        cardGlowRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      style={{
                        opacity: idx === 0 ? 1 : 0,
                        background: isLight
                          ? "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(154, 107, 22, 0.14), transparent 72%)"
                          : "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(243, 213, 135, 0.16), transparent 72%)",
                      }}
                      className="pointer-events-none absolute inset-0"
                    />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                          {pillar.tag}
                        </span>
                        <span className="font-mono text-[11px] text-[#b8d4be]">
                          {pillar.metric}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                        {pillar.description}
                      </p>
                    </div>

                    <ul className="relative z-10 mt-5 space-y-2 border-t border-white/10 pt-4">
                      {pillar.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-[#c8c5bc]">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Section 8: +80% Proven Ranking Dominance vs Industry Alternatives ---------- */
function RankingTooltip({
  active,
  payload,
  label,
  isLight,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: string; value?: number; color?: string }>;
  label?: string;
  isLight: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={`rounded-lg border px-3.5 py-2.5 text-xs shadow-lg ${
        isLight
          ? "border-stone-900/15 bg-white text-[#0d0e11]"
          : "border-white/15 bg-[#111216] text-white"
      }`}
    >
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider opacity-75">
        {label}
      </p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <p key={entry.name} className="flex items-center justify-between gap-4 font-mono">
            <span>{entry.name}:</span>
            <span className="font-semibold">{entry.value}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function RankingProofSection() {
  const theme = useTheme();
  const isLight = theme === "light";
  const isClient = useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );

  const primaryStroke = isLight ? "#9a6b16" : "#f3d587";
  const secondaryStroke = isLight ? "#64748b" : "#71717a";
  const gridStroke = isLight ? "rgba(18, 19, 22, 0.1)" : "rgba(255, 255, 255, 0.08)";
  const tickColor = isLight ? "#5a5c62" : "#a8a69e";

  return (
    <section
      id="ranking-proof"
      className="chapter-violet relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="lg:col-span-5">
            <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
              Proven Industry Edge
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
              Our new SEO system proves{" "}
              <span className="text-[#f3d587]">80% more ranking</span> than competitors.
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
              When competitors waste crawl budget on slow client JavaScript shells and brittle
              marketing plugins, our upgraded codebase SEO consistently claims up to 80% more
              high-intent rankings across the market.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {RANKING_PROOF_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/12 bg-white/[0.03] px-5 py-4"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-2xl font-semibold text-[#f3d587]">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                      {stat.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#c8c5bc]">{stat.detail}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-7">
            <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                    Indexed Commercial Ranking Reach (6-Month Trajectory)
                  </p>
                  <p className="mt-0.5 font-display text-lg font-semibold text-white">
                    Our New SEO System vs. Competitors
                  </p>
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[#f3d587]">
                    <span className="h-2 w-2 rounded-full bg-[#f3d587]" aria-hidden="true" />
                    Core System (180)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-stone-400">
                    <span className="h-2 w-2 rounded-full bg-stone-500" aria-hidden="true" />
                    Competitors (100)
                  </span>
                </div>
              </div>

              <div className="h-[290px] w-full">
                {isClient ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={[...RANKING_PROOF_SERIES]}
                      margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="seoCoreGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={primaryStroke} stopOpacity={0.34} />
                          <stop offset="95%" stopColor={primaryStroke} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="seoLegacyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={secondaryStroke} stopOpacity={0.2} />
                          <stop offset="95%" stopColor={secondaryStroke} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: tickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 200]}
                        tick={{ fill: tickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<RankingTooltip isLight={isLight} />} />
                      <Area
                        type="monotone"
                        dataKey="legacySeo"
                        name="Competitors"
                        stroke={secondaryStroke}
                        strokeWidth={2}
                        fill="url(#seoLegacyGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="coreSystem"
                        name="Core Software SEO"
                        stroke={primaryStroke}
                        strokeWidth={2.6}
                        fill="url(#seoCoreGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.03]" />
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
