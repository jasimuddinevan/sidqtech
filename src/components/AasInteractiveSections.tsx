"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check } from "lucide-react";
import {
  AI_OFFENSE_CARDS,
  COMPROMISE_CARDS,
  DECODING_CARDS,
  FUTUREPROOF_SECURITY_CARDS,
  SANDBOX_CARDS,
  WHAT_AAS_CARDS,
} from "@/lib/aas-config";
import {
  AasInjectionFlowGraph,
  AiOffenseBarChart,
  Continuous24hStreamChart,
  DecodedCallFlowGraph,
  HardeningResilienceChart,
  LiveEscalationChart,
  SandboxTwinFlowGraph,
  ThreatRadarChart,
} from "@/components/AasLiveVisuals";
import { InteractiveCard } from "@/components/InteractiveCard";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";

gsap.registerPlugin(ScrollTrigger);

/* ---------- 1. Why It Matters: Kinetic Word-by-Word Illumination + Parallax Chart Lift ---------- */
const WHY_WORDS: readonly { text: string; accent?: boolean }[] = [
  { text: "AI" },
  { text: "is" },
  { text: "getting" },
  { text: "more", accent: true },
  { text: "powerful", accent: true },
  { text: "and", accent: true },
  { text: "dangerous", accent: true },
  { text: "every" },
  { text: "minute." },
  { text: "Is" },
  { text: "your" },
  { text: "application" },
  { text: "really" },
  { text: "safe?" },
  { text: "Even" },
  { text: "industry-level" },
  { text: "architecture" },
  { text: "is" },
  { text: "questionable", accent: true },
  { text: "today." },
];

export function AasWhyMattersSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const chartWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = section.querySelectorAll<HTMLSpanElement>("[data-aas-kw]");
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.14, y: 12 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              end: "center 45%",
              scrub: 0.55,
            },
          }
        );
      }

      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ruleRef.current,
              start: "top 86%",
              end: "top 52%",
              scrub: 0.45,
            },
          }
        );
      }

      if (chartWrapRef.current) {
        gsap.fromTo(
          chartWrapRef.current,
          { y: 44, scale: 0.96, opacity: 0.35 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: chartWrapRef.current,
              start: "top 90%",
              end: "top 40%",
              scrub: 0.5,
            },
          }
        );
      }
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(section.querySelectorAll("[data-aas-kw]"), { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-it-matters"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b16] sm:text-sm">
          Why It Matters
        </p>

        <h2 className="mt-6 font-display text-[clamp(2rem,4.3vw,3.65rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-[#0d0e11]">
          {WHY_WORDS.map((w, i) => (
            <span
              key={`${w.text}-${i}`}
              data-aas-kw
              className={`mr-[0.26em] inline-block will-change-[opacity,transform] ${
                w.accent ? "text-[#9a6b16]" : ""
              }`}
            >
              {w.text}
            </span>
          ))}
        </h2>

        <p className="mt-6 max-w-2xl text-base leading-[1.7] text-[#36383f] sm:text-lg">
          Perimeter checks catch old signatures while modern automated attacks probe quietly inside
          normal traffic—sometimes compromising production apps without triggering a single crash.
        </p>

        <div
          ref={ruleRef}
          aria-hidden="true"
          style={{ transformOrigin: "left" }}
          className="mt-10 h-px w-full bg-gradient-to-r from-[#9a6b16]/70 via-stone-900/20 to-transparent will-change-transform"
        />

        <div ref={chartWrapRef} className="mt-10 will-change-[transform,opacity]">
          <LiveEscalationChart />
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. What Is AAS: 3D Perspective Tilt-In Theatre + Opposite Hairline Slides ---------- */
export function WhatIsAasSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        stage,
        { rotateX: 11, scale: 0.93, y: 46, opacity: 0.35, transformPerspective: 1200 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top 92%",
            end: "top 38%",
            scrub: 0.55,
          },
        }
      );

      const leftNote = section.querySelector<HTMLElement>("[data-aas-note='0']");
      const rightNote = section.querySelector<HTMLElement>("[data-aas-note='1']");
      if (leftNote) {
        gsap.fromTo(
          leftNote,
          { x: -30, opacity: 0.2 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: leftNote,
              start: "top 92%",
              end: "top 60%",
              scrub: 0.45,
            },
          }
        );
      }
      if (rightNote) {
        gsap.fromTo(
          rightNote,
          { x: 30, opacity: 0.2 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: rightNote,
              start: "top 92%",
              end: "top 60%",
              scrub: 0.45,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="what-is-aas"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-32"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
            What Is AAS
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            A futureproof security injection methodology for your application.
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-[#dcdad2] sm:text-lg">
            AAS (AI-Proof Application Security) attacks, decodes, and fortifies your real software
            system—replacing static annual reports with active protection.
          </p>
        </div>

        <div
          ref={stageRef}
          style={{ transformOrigin: "50% 0%" }}
          className="mt-12 will-change-[transform,opacity]"
        >
          <AasInjectionFlowGraph />
        </div>

        <div className="mt-12 grid gap-8 border-t border-white/12 pt-10 md:grid-cols-2">
          {WHAT_AAS_CARDS.map((item, idx) => (
            <div
              key={item.tag}
              data-aas-note={idx}
              className="space-y-3 will-change-[transform,opacity]"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                {item.tag}
              </p>
              <h3 className="font-display text-2xl font-semibold text-white">{item.title}</h3>
              <p className="text-sm leading-[1.7] text-[#dcdad2] sm:text-[15px]">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. AI-Era Exposure: GSAP Pinned Expanding Horizontal Motion Panels ---------- */
export function AiThreatVectorsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const pinEl = pinRef.current;
    if (!pinEl) return;

    const count = COMPROMISE_CARDS.length;
    const applyFlex = (p: number) => {
      for (let i = 0; i < count; i++) {
        const el = panelRefs.current[i];
        if (!el) continue;
        const center = count > 1 ? i / (count - 1) : 0;
        const dist = Math.abs(p - center);
        const norm = Math.min(1, dist / (1 / (count - 1)));
        const weight = Math.pow(Math.cos(norm * (Math.PI / 2)), 2);
        el.style.flexGrow = (1 + 1.15 * weight).toFixed(3);
      }
    };

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      applyFlex(0);

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1450",
        pin: true,
        scrub: 0.55,
        onUpdate: (self) => {
          if (manualLockRef.current) return;
          const p = self.progress;
          applyFlex(p);
          const idx = Math.min(count - 1, Math.round(p * (count - 1)));
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveIdx(idx);
          }
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${Math.max(0.06, p)})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        panelRefs.current.forEach((el) => {
          if (el) el.style.flexGrow = "";
        });
      };
    });

    return () => {
      mm.revert();
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  const handleSelect = (idx: number) => {
    const count = COMPROMISE_CARDS.length;
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 500);

    lastIdxRef.current = idx;
    setActiveIdx(idx);

    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      panelRefs.current.forEach((el, i) => {
        if (el) el.style.flexGrow = i === idx ? "2.15" : "1";
      });
      const frac = count > 1 ? idx / (count - 1) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.06, frac)})`;
      }
      const tr = triggerRef.current;
      if (tr) {
        const targetY = tr.start + frac * (tr.end - tr.start);
        window.scrollTo({ top: targetY, behavior: "auto" });
      }
    }
  };

  return (
    <section
      id="compromise-vectors"
      ref={sectionRef}
      className="chapter-slate relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] items-center py-20 lg:py-24"
      >
        <SectionBackdrop theme="slate" texture="diag" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                AI-Era Exposure
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                How your application can be compromised right now.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-[#dcdad2]">
                Scroll to expand each attack surface—automated models chain ordinary endpoints,
                timing windows, and prompts into full breaches.
              </p>
            </div>
            <div className="lg:col-span-6">
              <ThreatRadarChart />
            </div>
          </div>

          {/* Scrubbed Scroll Progress Bar */}
          <div
            aria-hidden="true"
            className="mt-8 hidden h-[2px] w-full overflow-hidden rounded-full bg-white/10 lg:block"
          >
            <div
              ref={barRef}
              style={{ transform: "scaleX(0.08)", transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[#f3d587]"
            />
          </div>

          {/* Pinned Expanding Horizontal Panels */}
          <div className="mt-5 flex flex-col gap-4 lg:flex-row">
            {COMPROMISE_CARDS.map((card, idx) => {
              const expanded = idx === activeIdx;
              return (
                <button
                  key={card.tag}
                  ref={(el) => {
                    panelRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={expanded}
                  onClick={() => handleSelect(idx)}
                  style={{
                    transition:
                      "flex-grow 0.4s cubic-bezier(0.22,1,0.36,1), border-color 0.25s ease, background-color 0.25s ease",
                  }}
                  className={`flex min-h-[14.5rem] flex-1 flex-col justify-between rounded-xl border p-6 text-left sm:p-7 ${
                    expanded
                      ? "border-amber-300/50 bg-[#151513]"
                      : "border-white/12 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                        {card.tag}
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          expanded ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.65] text-[#dcdad2]">{card.summary}</p>
                  </div>

                  {expanded && (
                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5">
                      {card.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2 text-xs text-[#ebe9e2] sm:text-sm"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3d587]"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4a. Sandbox & Controlled Live: Opposing Dual Slide-In + Isolation Bridge ---------- */
export function AasSandboxSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      if (leftCardRef.current) {
        gsap.fromTo(
          leftCardRef.current,
          { x: -48, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 34%",
              scrub: 0.5,
            },
          }
        );
      }
      if (rightCardRef.current) {
        gsap.fromTo(
          rightCardRef.current,
          { x: 48, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 34%",
              scrub: 0.5,
            },
          }
        );
      }
      if (bridgeRef.current) {
        gsap.fromTo(
          bridgeRef.current,
          { scaleY: 0, opacity: 0.2 },
          {
            scaleY: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              end: "top 32%",
              scrub: 0.45,
            },
          }
        );
      }
      if (flowRef.current) {
        gsap.fromTo(
          flowRef.current,
          { y: 36, opacity: 0.3, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: flowRef.current,
              start: "top 92%",
              end: "top 52%",
              scrub: 0.5,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="sandbox-testing"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-32"
    >
      <SectionBackdrop theme="indigo" texture="dot-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              Controlled Attack Execution
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Real attacks on a sandbox and guarded live surface.
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.7] text-[#dcdad2]">
            Isolated Digital-Twin Sandbox first + Strictly Scoped, Non-Destructive Live Probes.
          </p>
        </div>

        {/* Opposing Slide-In Dual Cards Joined by Scroll-Drawn Isolation Divider */}
        <div className="relative mt-10 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div
            ref={bridgeRef}
            aria-hidden="true"
            style={{ transformOrigin: "top" }}
            className="pointer-events-none absolute top-4 bottom-4 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-amber-300/70 via-[#f3d587] to-amber-300/20 lg:block"
          />

          <div ref={leftCardRef} className="will-change-[transform,opacity]">
            <InteractiveCard
              className="flex h-full flex-col justify-between rounded-xl border border-amber-300/35 bg-[#151513] p-7 sm:p-8"
            >
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                  {SANDBOX_CARDS[0].tag}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                  {SANDBOX_CARDS[0].title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-[15px]">
                  {SANDBOX_CARDS[0].summary}
                </p>
              </div>
              <ul className="mt-6 space-y-2 border-t border-white/10 pt-4">
                {SANDBOX_CARDS[0].points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-[#ebe9e2]">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#f3d587]" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </InteractiveCard>
          </div>

          <div ref={rightCardRef} className="will-change-[transform,opacity]">
            <InteractiveCard
              className="flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-7 sm:p-8"
            >
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                  {SANDBOX_CARDS[1].tag}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                  {SANDBOX_CARDS[1].title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-[15px]">
                  {SANDBOX_CARDS[1].summary}
                </p>
              </div>
              <ul className="mt-6 space-y-2 border-t border-white/10 pt-4">
                {SANDBOX_CARDS[1].points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-[#ebe9e2]">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#f3d587]" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </InteractiveCard>
          </div>
        </div>

        <div ref={flowRef} className="mt-8 will-change-[transform,opacity]">
          <SandboxTwinFlowGraph />
        </div>
      </div>
    </section>
  );
}

/* ---------- 4b. Powerful AI Model Offense: GSAP Pinned Sticky Split Console ---------- */
export function AasAiOffenseSection() {
  const pinRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const chartScaleRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const pinEl = pinRef.current;
    if (!pinEl) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1000",
        pin: true,
        scrub: 0.45,
        onUpdate: (self) => {
          if (manualLockRef.current) return;
          const p = self.progress;
          const nextIdx = p < 0.5 ? 0 : 1;
          if (nextIdx !== lastIdxRef.current) {
            lastIdxRef.current = nextIdx;
            setSelectedIdx(nextIdx);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${Math.max(0.12, p)})`;
          }
          if (chartScaleRef.current) {
            const s = 0.96 + p * 0.05;
            chartScaleRef.current.style.transform = `scale(${s.toFixed(3)})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        if (chartScaleRef.current) chartScaleRef.current.style.transform = "";
      };
    });

    return () => {
      mm.revert();
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  const handleSelect = (idx: number) => {
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 500);
    lastIdxRef.current = idx;
    setSelectedIdx(idx);

    const frac = idx === 0 ? 0.14 : 0.82;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${frac})`;
    }
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      window.scrollTo({ top: tr.start + frac * (tr.end - tr.start), behavior: "auto" });
    }
  };

  return (
    <section
      id="ai-model-offense"
      className="chapter-slate relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] items-center py-20 lg:py-24"
      >
        <SectionBackdrop theme="slate" texture="grid-dark" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                AI Offensive Engine
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Spending powerful AI models to run real attacks on your app.
              </h2>

              <div className="mt-7 flex gap-4">
                <div
                  aria-hidden="true"
                  className="hidden w-[2px] shrink-0 overflow-hidden rounded-full bg-white/10 lg:block"
                >
                  <div
                    ref={progressBarRef}
                    style={{ transform: "scaleY(0.18)", transformOrigin: "top" }}
                    className="h-full w-full rounded-full bg-[#f3d587]"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  {AI_OFFENSE_CARDS.map((card, idx) => {
                    const active = idx === selectedIdx;
                    return (
                      <button
                        key={card.tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelect(idx)}
                        className={`w-full rounded-xl border p-5 text-left transition ${
                          active
                            ? "border-amber-300/45 bg-[#151513]"
                            : "border-white/10 bg-[#111216] hover:border-white/25"
                        }`}
                      >
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                          {card.tag}
                        </p>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-[1.6] text-[#dcdad2]">
                          {card.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              ref={chartScaleRef}
              className="will-change-transform lg:col-span-7"
            >
              <AiOffenseBarChart />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4c. 24-Hour Live Assault: Scroll-Scrubbed 24h Sweep Band ---------- */
export function AasContinuous24hSection({ onCheck }: { onCheck?: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const sweepBarRef = useRef<HTMLDivElement>(null);
  const sweepLineRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (sweepBarRef.current) {
        gsap.fromTo(
          sweepBarRef.current,
          { scaleX: 0.05 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "bottom 55%",
              scrub: 0.5,
            },
          }
        );
      }
      if (sweepLineRef.current) {
        gsap.fromTo(
          sweepLineRef.current,
          { left: "4%" },
          {
            left: "94%",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "bottom 55%",
              scrub: 0.5,
            },
          }
        );
      }
      if (notesRef.current) {
        const items = notesRef.current.querySelectorAll<HTMLElement>("[data-24h-note]");
        gsap.fromTo(
          items,
          { y: 26, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.2,
            ease: "none",
            scrollTrigger: {
              trigger: notesRef.current,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.5,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="live-24h-testing"
      ref={sectionRef}
      className="chapter-violet relative scroll-mt-16 overflow-x-clip py-24 sm:py-32"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              24-Hour Live Assault
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              24 hours of uninterrupted attack and vulnerability testing.
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.7] text-[#dcdad2] lg:text-right">
            We perform real attacks on your application.
          </p>
        </div>

        {/* Scroll-Scrubbed 24h Sweep Progress Bar */}
        <div className="mt-10">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#c8c5bc]">
            <span>00h Start</span>
            <span className="text-[#f3d587]">Scroll Sweep · Continuous Attack</span>
            <span>24h End</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              ref={sweepBarRef}
              style={{ transform: "scaleX(0.05)", transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#f3d587]/65 to-[#f3d587]"
            />
          </div>
        </div>

        <div className="relative mt-4">
          <Continuous24hStreamChart />
          <div
            ref={sweepLineRef}
            aria-hidden="true"
            style={{ left: "4%" }}
            className="pointer-events-none absolute top-14 bottom-6 hidden w-px bg-gradient-to-b from-amber-300/0 via-amber-300/65 to-amber-300/0 sm:block"
          />
        </div>

        <div
          ref={notesRef}
          className="mt-10 grid gap-8 border-t border-white/12 pt-8 md:grid-cols-12 md:items-center"
        >
          <div
            data-24h-note
            className="space-y-3 will-change-[transform,opacity] md:col-span-7"
          >
            <h3 className="font-display text-2xl font-semibold leading-[1.25] text-white sm:text-[1.65rem]">
              For 24 hours, powerful AI models continuously test an isolated copy of your app in a
              digital sandbox.
            </h3>
            <p className="text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
              We separate serious risks from minor issues, fix the underlying flaws, encrypt
              sensitive data and repeat the tests.
            </p>
          </div>

          <div
            data-24h-note
            className="flex flex-col items-start gap-4 will-change-[transform,opacity] md:col-span-5 md:border-l md:border-white/12 md:pl-8"
          >
            <h3 className="font-display text-2xl font-semibold leading-[1.25] text-white sm:text-[1.7rem]">
              Can your app withstand the AI wave?
            </h3>
            {onCheck ? (
              <button
                type="button"
                onClick={onCheck}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Let us check</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <a
                href="#book-audit"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Let us check</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4d. Decoding Bottlenecks & Loopholes: GSAP Pinned 3-Step Trace Theatre ---------- */
const TRACE_LABELS = [
  "Workspace Export Bypass",
  "Parallel Billing Double-Spend",
  "LLM Tool Escalation",
] as const;

export function AasDecodingSection() {
  const pinRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [traceIdx, setTraceIdx] = useState(0);

  useEffect(() => {
    const pinEl = pinRef.current;
    if (!pinEl) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1400",
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          if (manualLockRef.current) return;
          const p = self.progress;
          const nextIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
          if (nextIdx !== lastIdxRef.current) {
            lastIdxRef.current = nextIdx;
            setTraceIdx(nextIdx);
          }
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${Math.max(0.08, p)})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
      };
    });

    return () => {
      mm.revert();
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  const handleTrace = (idx: number) => {
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 500);
    lastIdxRef.current = idx;
    setTraceIdx(idx);

    const frac = idx === 0 ? 0.1 : idx === 1 ? 0.5 : 0.88;
    if (barRef.current) barRef.current.style.transform = `scaleX(${frac})`;
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      window.scrollTo({ top: tr.start + frac * (tr.end - tr.start), behavior: "auto" });
    }
  };

  return (
    <section
      id="decoding-vulnerabilities"
      className="chapter-slate relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] items-center py-20 lg:py-24"
      >
        <SectionBackdrop theme="slate" texture="diag" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                Vulnerability Decoding
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Decoding every bottleneck, loophole, and vulnerability.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Decoded exploit traces"
              className="inline-flex flex-wrap gap-2"
            >
              {TRACE_LABELS.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  role="tab"
                  aria-selected={traceIdx === idx}
                  onClick={() => handleTrace(idx)}
                  className={`rounded-lg border px-3.5 py-2 font-mono text-xs transition ${
                    traceIdx === idx
                      ? "border-amber-300/55 bg-amber-300/15 text-[#f3d587]"
                      : "border-white/12 bg-white/[0.04] text-[#c8c5bc] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-6 hidden h-[2px] w-full overflow-hidden rounded-full bg-white/10 lg:block"
          >
            <div
              ref={barRef}
              style={{ transform: "scaleX(0.1)", transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[#f3d587]"
            />
          </div>

          <div className="mt-5">
            <DecodedCallFlowGraph traceIndex={traceIdx} />
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {DECODING_CARDS.map((card) => (
              <div key={card.tag} className="border-l-2 border-amber-300/45 pl-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                  {card.tag}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.68] text-[#dcdad2]">{card.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4e. Applying Futureproof Security: Wide Opaque StickyStack Deck ---------- */
export function AasHardeningStackSection() {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        chartRef.current,
        { scale: 0.94, y: 28, opacity: 0.3 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: chartRef.current,
            start: "top 90%",
            end: "top 44%",
            scrub: 0.5,
          },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="futureproof-security"
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-32"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              Applying Futureproof Security
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Making your product strong, encrypted, and AI-proof.
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#dcdad2]">
              We encrypt your system with futureproof cryptography, lock vulnerable workflows in
              code, and deploy real-time defenses designed to withstand tomorrow&apos;s AI attacks.
            </p>
          </div>
          <div ref={chartRef} className="will-change-[transform,opacity] lg:col-span-6">
            <HardeningResilienceChart />
          </div>
        </div>

        <StickyStack className="mt-14 pb-6">
          {FUTUREPROOF_SECURITY_CARDS.map((card, idx) => (
            <StickyStackCard key={card.tag} index={idx} total={FUTUREPROOF_SECURITY_CARDS.length}>
              <InteractiveCard
                delay={idx * 0.04}
                className="rounded-xl border border-white/14 bg-[#111216] p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.92)] sm:p-10"
              >
                <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-6">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {card.tag}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.7] text-[#dcdad2] sm:text-base">
                      {card.summary}
                    </p>
                  </div>

                  <ul className="space-y-3 rounded-lg border border-white/10 bg-[#0b0c0f]/90 p-6 lg:col-span-6">
                    {card.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm font-medium leading-[1.6] text-[#ebe9e2] sm:text-[15px]"
                      >
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#f3d587]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </InteractiveCard>
            </StickyStackCard>
          ))}
        </StickyStack>
      </div>
    </section>
  );
}
