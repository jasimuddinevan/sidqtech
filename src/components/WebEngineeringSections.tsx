"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check } from "lucide-react";
import {
  AGI_DEVELOPMENT_PILLARS,
  AI_ERA_ARCHITECTURE_CARDS,
  ENCODED_SEO_MODES,
  GLOBAL_EDGE_NODES,
  POST_AI_SECURITY_CARDS,
  SCALABLE_WEB_SYSTEMS,
  TELEMETRY_CRAFT_PILLARS,
} from "@/lib/web-engineering-config";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import { useTheme } from "@/components/ThemeProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable GSAP ScrollTrigger sticky progression hook (scrub: 1.0, no progress bar clutter).
 * Automatically advances active index while pinned on desktop (lg+) and preserves click-to-jump.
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
        scrub: 1.0,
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
            scrub: 0.75,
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

/* ---------- Section 2: The AI Era Deserves a New Web Architecture ---------- */
export function AiEraArchitectureSection() {
  return (
    <section
      id="ai-era-architecture"
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <ScrollReveal>
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                AI-Era Engineering Thesis
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
                The AI era deserves a new web architecture.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
                Legacy web software was built strictly for single human clicks. Today your
                application must serve instant buyer interfaces, autonomous AI agents, and massive
                multi-region concurrency inside one resilient core.
              </p>
            </ScrollReveal>
          </div>

          <div className="space-y-6 lg:col-span-7">
            {AI_ERA_ARCHITECTURE_CARDS.map((card, idx) => (
              <ScrollReveal key={card.tag} delay={idx * 0.06}>
                <InteractiveCard className="liquid-glass-card rounded-2xl border border-white/12 p-7 sm:p-8">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                    {card.tag}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.68] text-[#dcdad2] sm:text-[15px]">
                    {card.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {card.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-xs leading-[1.6] text-[#c8c5bc] sm:text-sm"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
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

/* ---------- Section 3: Core Scalable Web Systems (Auto-Scroll + Blueprint) ---------- */
export function ScalableWebSystemsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const active = SCALABLE_WEB_SYSTEMS[activeIdx] ?? SCALABLE_WEB_SYSTEMS[0];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: SCALABLE_WEB_SYSTEMS.length,
    scrollLength: 1850,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="web-systems"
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
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                Core Web Architecture
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
                Four scalable web systems engineered inside one standard.
              </h2>
              <p className="mt-3 text-sm leading-[1.68] text-[#dbd9d1] sm:text-base">
                Scroll or select any platform class below to inspect its edge execution blueprint
                and production guarantees.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Scalable web engineering platforms"
            >
              {SCALABLE_WEB_SYSTEMS.map((sys, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={sys.id}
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
                    {sys.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8" role="tabpanel">
            <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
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
                  className="grid gap-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-7">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {active.category}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-4xl">
                      {active.title}
                    </h3>
                    <p className="mt-3.5 max-w-2xl text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                      {active.summary}
                    </p>

                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {active.capabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-center gap-2.5 text-sm text-[#f2f0e8]"
                        >
                          <Check
                            className="h-4 w-4 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4 lg:col-span-5">
                    <div className="dark-panel rounded-xl border border-white/12 bg-[#0d0e13] p-5">
                      <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-stone-400">
                        {active.blueprintTitle}
                      </p>
                      <pre className="overflow-x-auto font-mono text-xs leading-[1.75] text-[#e6e4dc]">
                        {active.blueprintLines.join("\n")}
                      </pre>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {active.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-3"
                        >
                          <p className="font-display text-lg font-semibold text-[#f3d587]">
                            {spec.value}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#c8c5bc]">{spec.label}</p>
                        </div>
                      ))}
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

/* ---------- Section 4: Global Edge Execution & Extreme Concurrency (Auto-Scroll Topology) ---------- */
export function GlobalEdgeScaleSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const active = GLOBAL_EDGE_NODES[activeIdx] ?? GLOBAL_EDGE_NODES[0];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: GLOBAL_EDGE_NODES.length,
    scrollLength: 1850,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="global-scale"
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
              Distributed Scale Infrastructure
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
              Global edge delivery architected for extreme concurrency.
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
              Scroll or select any global execution tier below to see how distributed edge compute
              keeps response latency sub-100ms across continents and traffic surges.
            </p>
          </div>

          <div
            className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            role="tablist"
            aria-label="Global edge regions"
          >
            {GLOBAL_EDGE_NODES.map((node, idx) => {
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
                      layoutId="global-edge-rail"
                      transition={{ type: "spring", stiffness: 210, damping: 28, mass: 0.9 }}
                      className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-[#f3d587]"
                      aria-hidden="true"
                    />
                  )}
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#f3d587]">
                    {node.hubs}
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold text-white">
                    {node.region}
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
                  className="grid gap-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-7">
                    <span className="inline-block rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 font-mono text-[11px] font-medium text-[#f3d587]">
                      {active.latency}
                    </span>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {active.region}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                      {active.summary}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 lg:col-span-5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      Edge Guarantees
                    </p>
                    <ul className="mt-4 space-y-3">
                      {active.guarantees.map((g) => (
                        <li
                          key={g}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#f2f0e8]"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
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

/* ---------- Section 5: AGI Contribution in System Development (Opaque StickyStack) ---------- */
export function AgiSystemDevelopmentSection() {
  return (
    <section
      id="agi-system-development"
      className="chapter-violet relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-3xl">
          <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
            Autonomous Engineering Synergy
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-5xl">
            AGI contribution inside every layer of system development.
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
            Frontier AI systems collaborate continuously with our senior software architects—raising
            code precision, stress verification, and execution speed without sacrificing human
            engineering judgment.
          </p>
        </ScrollReveal>

        <StickyStack className="mt-12 pb-6">
          {AGI_DEVELOPMENT_PILLARS.map((pillar, idx) => (
            <StickyStackCard
              key={pillar.title}
              index={idx}
              total={AGI_DEVELOPMENT_PILLARS.length}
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
                      {pillar.impactLabel}
                    </p>
                    <p className="mt-1 font-display text-3xl font-semibold text-[#f3d587]">
                      {pillar.impactValue}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
                      {pillar.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#dbd9d1]"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{b}</span>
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

/* ---------- Section 6: First-Party Telemetry & Interface Craftsmanship ---------- */
export function TelemetryCraftSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);

  return (
    <section
      id="telemetry-craft"
      className="chapter-slate relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
              Measurement &amp; Craft
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              First-party server telemetry paired with dual-theme UI precision.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.68] text-[#dbd9d1] lg:col-span-5">
            Clean revenue attribution and instant interface responsiveness are engineered together
            from the first commit—never patched with heavy third-party scripts.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {TELEMETRY_CRAFT_PILLARS.map((item, idx) => {
            const selected = idx === selectedIdx;
            return (
              <InteractiveCard
                key={item.id}
                delay={idx * 0.06}
                ariaPressed={selected}
                onClick={() => setSelectedIdx(idx)}
                className={`flex h-full flex-col justify-between rounded-xl border p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-7 ${
                  selected
                    ? "border-amber-300/50 bg-[#151513] opacity-100"
                    : "border-white/12 bg-[#111216] opacity-85 hover:border-white/25 hover:opacity-100"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {item.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[#b8d4be]">{item.metric}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                    {item.description}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs text-[#c8c5bc]">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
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

/* ---------- Section 7: How We Encode SEO Inside Software Systems (+40% Faster & Stronger Ranking) ---------- */
const SEO_MODE_KEYS = ["encoded", "standard"] as const;

export function EncodedSeoAdvantageSection({ seoHref }: { seoHref: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const modeKey = SEO_MODE_KEYS[activeIdx] ?? "encoded";
  const active = ENCODED_SEO_MODES[modeKey];

  const selectIndex = usePinnedScrollTabs({
    sectionRef,
    pinRef,
    enterRef,
    count: SEO_MODE_KEYS.length,
    scrollLength: 1150,
    onIndexChange: setActiveIdx,
  });

  return (
    <section
      id="encoded-seo"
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
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                Software-Encoded Search Growth
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-white sm:text-4xl lg:text-[2.75rem]">
                SEO encoded directly in software—earning{" "}
                <span className="text-[#f3d587]">40% more ranking</span> faster.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-[#dbd9d1]">
                Instead of treating SEO as an afterthought after launch, our web builds encode clean
                HTML structure, automatic internal link authority, and verified product schema right
                into the codebase so Google and AI engines rank your site faster and higher.
              </p>

              <div
                className="mt-7 inline-flex rounded-lg border border-white/12 bg-white/[0.04] p-1"
                role="tablist"
                aria-label="Inspect encoded software SEO vs post-launch surface setup"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={modeKey === "encoded"}
                  onClick={() => selectIndex(0)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    modeKey === "encoded"
                      ? "preserve-light bg-white text-[#050508]"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  Encoded in Software
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={modeKey === "standard"}
                  onClick={() => selectIndex(1)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    modeKey === "standard"
                      ? "preserve-light bg-white text-[#050508]"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  Surface Setup
                </button>
              </div>

              <div className="mt-6">
                <Link
                  href={seoHref}
                  className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#f3d587] underline underline-offset-4 transition-colors duration-300 hover:text-white"
                >
                  <span>Explore Core Software SEO Practice</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="liquid-glass-card rounded-2xl border border-white/12 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                      Search Index &amp; Discovery Velocity
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-white">
                      {active.label}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors duration-500 ${
                      modeKey === "encoded"
                        ? "border-amber-300/35 bg-amber-300/10 text-[#f3d587]"
                        : "border-white/12 bg-white/[0.04] text-[#c8c5bc]"
                    }`}
                  >
                    {active.badge}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={modeKey}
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
                    className="mt-5 space-y-5"
                  >
                    <p className="text-sm leading-[1.68] text-[#dcdad2]">{active.summary}</p>

                    <div className="space-y-4">
                      {active.bars.map((bar, barIdx) => (
                        <div key={bar.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-white">{bar.label}</span>
                            <span
                              className={`font-mono font-semibold ${
                                modeKey === "encoded" ? "text-[#b8d4be]" : "text-stone-400"
                              }`}
                            >
                              {bar.value}%
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${bar.value}%` }}
                              transition={{
                                duration: 0.72,
                                delay: barIdx * 0.07,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`h-full rounded-full ${
                                modeKey === "encoded"
                                  ? "bg-gradient-to-r from-[#f3d587] to-[#b8d4be]"
                                  : "bg-stone-500/65"
                              }`}
                            />
                          </div>
                          <p className="text-[11px] text-[#c8c5bc]">{bar.note}</p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                      <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3.5">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                          Ranking Lift
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold text-[#f3d587]">
                          {active.rankingGain}
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3.5">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                          Crawler Indexing
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold text-white">
                          {active.indexSpeed}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Section 8: Post-AI Security Appliance & Application Hardening (Sticky Scroll Wave) ---------- */
export function PostAiSecuritySection({ aasHref }: { aasHref: string }) {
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
            scrub: 0.85,
          },
        }
      );

      const count = POST_AI_SECURITY_CARDS.length;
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
        end: "+=1450",
        pin: true,
        scrub: 0.85,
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
            scrub: 0.75,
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
      const frac =
        POST_AI_SECURITY_CARDS.length > 1 ? idx / (POST_AI_SECURITY_CARDS.length - 1) : 0;
      const targetY = tr.start + frac * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="post-ai-security"
      ref={sectionRef}
      className="chapter-violet relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="violet" texture="rings" />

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
                Post-AI Security Compliance &amp; Hardening
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Hard security and futuristic encryption engineered inside every app.
              </h2>
            </div>
            <div className="space-y-3 lg:col-span-5">
              <p className="text-[15px] leading-[1.68] text-[#dbd9d1]">
                Every web platform ships fortified against autonomous AI exploit probing, payload
                harvesting, and state bypasses from the moment it reaches production.
              </p>
              <Link
                href={aasHref}
                className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#f3d587] underline underline-offset-4 transition-colors duration-300 hover:text-white"
              >
                <span>Explore Post-AI Application Security (AAS)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-14">
            <div className="grid gap-5 lg:grid-cols-3">
              {POST_AI_SECURITY_CARDS.map((card, idx) => {
                const selected = idx === selectedIdx;
                return (
                  <button
                    key={card.id}
                    ref={(el) => {
                      cardWrapRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectCard(idx)}
                    className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border p-6 text-left transition-colors duration-500 will-change-transform focus-visible:outline-2 focus-visible:outline-amber-300 sm:p-7 ${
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
                          {card.tag}
                        </span>
                        <span className="font-mono text-[11px] text-[#b8d4be]">
                          {card.metric}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-semibold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.65] text-[#dcdad2]">
                        {card.description}
                      </p>
                    </div>

                    <ul className="relative z-10 mt-5 space-y-2 border-t border-white/10 pt-4">
                      {card.bullets.map((b) => (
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
