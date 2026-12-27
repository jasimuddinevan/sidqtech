"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Code2, Cpu, Gauge } from "lucide-react";
import { SEO_ARCHITECTURE_LAYERS } from "@/lib/site-config";

gsap.registerPlugin(ScrollTrigger);

interface TriPracticeSystemProps {
  metaHref: string;
  webHref: string;
  onRequestSeoReview: () => void;
}

type PracticeId = "meta-ads" | "software-seo" | "web-engineering";

const PRACTICES: readonly {
  id: PracticeId;
  title: string;
  status: string;
  line: string;
}[] = [
  {
    id: "meta-ads",
    title: "Meta Ads Acquisition",
    status: "Active Practice",
    line: "Weekly creative sprints, CAPI attribution, and margin-governed scaling.",
  },
  {
    id: "software-seo",
    title: "Core Software SEO",
    status: "Architectural Brief",
    line: "Programmatic matrices, JSON-LD graphs, and CWV CI gates inside your codebase.",
  },
  {
    id: "web-engineering",
    title: "Web Design & Engineering",
    status: "Cohort Waitlist",
    line: "Sub-second Next.js marketing sites and offer-matched landing systems.",
  },
];

const SEO_ICONS = {
  "crawl-render": Cpu,
  "entity-graph": Code2,
  "cwv-ci": Gauge,
} as const;

const SEO_SHORT_LABELS: Record<string, string> = {
  "crawl-render": "Render & Crawl",
  "entity-graph": "Entity Graph",
  "cwv-ci": "CWV & CI Gates",
};

/**
 * Closed-Loop Tri-Practice System (Warm Stone Paper Chapter):
 * Top: Animated SVG 3-Node Circuit showing how all 3 practices feed one revenue loop.
 * Bottom: Sharp Linear/Stripe editorial index rows + ONE shared morphing preview stage.
 */
export function TriPracticeSystem({
  metaHref,
  webHref,
  onRequestSeoReview,
}: TriPracticeSystemProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [seoLayerId, setSeoLayerId] = useState<string>(SEO_ARCHITECTURE_LAYERS[0].id);

  const activePractice: PracticeId = PRACTICES[activeIndex]?.id ?? "meta-ads";

  const setActivePractice = (id: PracticeId) => {
    const found = PRACTICES.findIndex((p) => p.id === id);
    if (found < 0) return;
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFractions = [0.08, 0.5, 0.92];
      const targetY = tr.start + (stopFractions[found] ?? 0) * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = found;
    setActiveIndex(found);
  };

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
          y: i === 0 ? 0 : 24,
          scale: i === 0 ? 1 : 0.985,
        });
      });

      const tl = gsap.timeline({ paused: true });
      const transitions = [
        { from: 0, to: 1, start: 0.22, dur: 0.16 },
        { from: 1, to: 2, start: 0.62, dur: 0.16 },
      ];
      transitions.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -20, scale: 0.985, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 24, scale: 0.985 },
            { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.inOut" },
            start
          );
        }
      });
      tl.to({}, { duration: 0.22 }); // calm end hold on Web Design

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1950",
        pin: true,
        scrub: 0.55,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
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

  const activeSeoLayer =
    SEO_ARCHITECTURE_LAYERS.find((l) => l.id === seoLayerId) ?? SEO_ARCHITECTURE_LAYERS[0];

  const isHighlighted = (id: PracticeId) => activePractice === id;

  return (
    <section
      id="services"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-10"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
                Closed-Loop System
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-4xl lg:text-[2.65rem]">
                Three disciplines feeding one profit engine.
              </h2>
            </div>

          {/* Animated SVG Closed-Loop Circuit */}
          <div className="lg:col-span-6">
            <svg
              viewBox="0 0 560 120"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label="Closed-loop system linking Web Engineering, Core Software SEO, and Meta Ads"
            >
              {/* Base connecting circuit paths */}
              <motion.path
                d="M 96 60 L 210 60"
                fill="none"
                stroke={
                  isHighlighted("web-engineering") || isHighlighted("software-seo")
                    ? "#9a6b16"
                    : "rgba(18,19,22,0.2)"
                }
                strokeWidth={isHighlighted("web-engineering") || isHighlighted("software-seo") ? "2.4" : "1.5"}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M 350 60 L 464 60"
                fill="none"
                stroke={
                  isHighlighted("software-seo") || isHighlighted("meta-ads")
                    ? "#9a6b16"
                    : "rgba(18,19,22,0.2)"
                }
                strokeWidth={isHighlighted("software-seo") || isHighlighted("meta-ads") ? "2.4" : "1.5"}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* Feedback return arc */}
              <motion.path
                d="M 505 84 C 505 112, 55 112, 55 84"
                fill="none"
                stroke="rgba(154,107,22,0.42)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 1.0, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Interactive SVG Nodes */}
              {(
                [
                  { id: "web-engineering", x: 10, label: "Web Eng", sub: "0.9s Shell" },
                  { id: "software-seo", x: 210, label: "Software SEO", sub: "Free Intent" },
                  { id: "meta-ads", x: 410, label: "Meta Ads", sub: "Paid Scale" },
                ] as const
              ).map((node) => {
                const active = isHighlighted(node.id);
                return (
                  <g
                    key={node.id}
                    onClick={() => setActivePractice(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x}
                      y="32"
                      width="140"
                      height="52"
                      rx="8"
                      fill={active ? "#0d0e11" : "#ffffff"}
                      stroke={active ? "#9a6b16" : "rgba(18,19,22,0.16)"}
                      strokeWidth={active ? "2" : "1"}
                    />
                    <text
                      x={node.x + 70}
                      y="55"
                      textAnchor="middle"
                      fill={active ? "#f3d587" : "#0d0e11"}
                      fontSize="12"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                    <text
                      x={node.x + 70}
                      y="72"
                      textAnchor="middle"
                      fill={active ? "#d8d6ce" : "#5a5c62"}
                      fontSize="11"
                      fontFamily="monospace"
                    >
                      {node.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Hairline Index Rows (with vertical pinned scroll bar) + Equal-Height Shared Stage */}
        <div
          id="software-seo"
          className="mt-8 grid scroll-mt-24 gap-8 border-t border-stone-900/14 pt-7 lg:grid-cols-12 lg:items-stretch lg:gap-10"
        >
          <div
            id="web-design"
            className="relative flex flex-col justify-between pl-5 lg:col-span-5 lg:h-[32.5rem]"
            role="tablist"
            aria-label="Core practices"
          >
            {/* Vertical sticky scroll progress track matching OperatingTheatre */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-0 top-4 w-[2px] rounded-full bg-stone-900/12"
            >
              <div
                ref={progressBarRef}
                style={{
                  transform: `scaleY(${(activeIndex + 1) / PRACTICES.length})`,
                  transformOrigin: "top",
                }}
                className="h-full w-full rounded-full bg-[#9a6b16] transition-transform duration-150 lg:transition-none"
              />
            </div>

            {PRACTICES.map((item) => {
              const active = activePractice === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePractice(item.id)}
                  className={`group relative flex flex-1 flex-col justify-center w-full border-b border-stone-900/12 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                    active ? "opacity-100" : "opacity-60 hover:opacity-95"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="practice-active-bar"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#9a6b16]"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9a6b16]">
                        {item.status}
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#0d0e11]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.58] text-[#36383f]">{item.line}</p>
                    </div>
                    <ArrowRight
                      className={`mt-2 h-4 w-4 shrink-0 transition-transform ${
                        active
                          ? "translate-x-1 text-[#9a6b16]"
                          : "text-[#5a5c62] group-hover:translate-x-0.5"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Shared Architectural Stage — glossy glassmorphism + soft fonts + exact 520px height */}
          <div className="relative lg:col-span-7" role="tabpanel">
            <div
              aria-hidden="true"
              className="glossy-aura pointer-events-none absolute -inset-5 rounded-full bg-[radial-gradient(ellipse_at_26%_20%,rgba(243,213,135,0.22),rgba(190,175,145,0.08)_46%,transparent_74%)] blur-2xl"
            />
            <div className="dark-panel glossy-glass-stage glossy-soft-text flex flex-col overflow-hidden rounded-2xl p-6 text-white sm:p-7 lg:h-[32.5rem]">
              <div className="relative flex-1 font-sans">
                <div
                  ref={(el) => {
                    slideRefs.current[0] = el;
                  }}
                  aria-hidden={activePractice !== "meta-ads"}
                  className={`${
                    activePractice === "meta-ads" ? "flex" : "hidden lg:flex pointer-events-none"
                  } flex-1 flex-col will-change-[opacity,transform] lg:absolute lg:inset-0`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
                      Active Practice
                    </p>
                    <span className="font-sans text-[11.5px] font-normal text-stone-300/85">
                      $10K–$250K+/mo Spend
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.015em] text-white sm:text-[1.75rem]">
                    Meta Ads Management
                  </h3>
                  <p className="mt-2.5 text-[14px] font-normal leading-[1.64] text-[#e3e1da]">
                    Built for brands investing $10K–$250K+/mo that need repeatable creative
                    testing, server-side CAPI recovery, and daily margin guardrails.
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      "Weekly creative briefs & testing sprints",
                      "Server-side CAPI & event deduplication",
                      "Message-matched landing page alignment",
                      "MER & contribution-margin reporting",
                    ].map((bullet) => (
                      <div
                        key={bullet}
                        className="glossy-inner-well flex items-start gap-2.5 rounded-xl px-4 py-4 text-[12.5px] font-normal leading-relaxed text-[#f2f0e8]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f2dca2]" aria-hidden="true" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="font-display text-2xl font-medium text-white">4.2x</p>
                        <p className="font-sans text-[11.5px] text-stone-300/80">Blended ROAS</p>
                      </div>
                      <div className="h-8 w-px bg-white/12" aria-hidden="true" />
                      <div>
                        <p className="font-display text-2xl font-medium text-[#f2dca2]">-38%</p>
                        <p className="font-sans text-[11.5px] text-stone-300/80">Median nCAC</p>
                      </div>
                    </div>
                    <Link
                      href={metaHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-white/95 px-5 py-2.5 font-sans text-sm font-medium text-[#050508] shadow-sm transition hover:bg-amber-200"
                    >
                      <span>View Practice</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div
                  ref={(el) => {
                    slideRefs.current[1] = el;
                  }}
                  aria-hidden={activePractice !== "software-seo"}
                  className={`${
                    activePractice === "software-seo" ? "flex" : "hidden lg:flex pointer-events-none"
                  } flex-1 flex-col will-change-[opacity,transform] lg:absolute lg:inset-0`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
                      Core Software SEO Preview
                    </p>
                    <span className="font-sans text-[11.5px] font-normal text-stone-300/85">
                      Codebase-Level Architecture
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-medium leading-[1.15] tracking-[-0.015em] text-white sm:text-[1.75rem]">
                    SEO inside the core software system.
                  </h3>

                  {/* 3-Layer interactive chips — locked to single clean row on desktop */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {SEO_ARCHITECTURE_LAYERS.map((layer) => {
                      const selected = layer.id === activeSeoLayer.id;
                      const Icon = SEO_ICONS[layer.id as keyof typeof SEO_ICONS] ?? Cpu;
                      const shortLabel = SEO_SHORT_LABELS[layer.id] ?? layer.title;
                      return (
                        <button
                          key={layer.id}
                          type="button"
                          title={layer.title}
                          aria-label={layer.title}
                          onClick={() => setSeoLayerId(layer.id)}
                          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 font-sans text-[11.5px] font-medium transition backdrop-blur-sm ${
                            selected
                              ? "border-[#f2dca2]/55 bg-[#f2dca2]/14 text-[#f2dca2]"
                              : "border-white/12 bg-white/[0.05] text-stone-200/85 hover:border-white/25 hover:bg-white/[0.09]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="glossy-inner-well mt-4 rounded-xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <span className="whitespace-nowrap font-sans text-[12px] font-medium text-[#f2dca2]">
                        {activeSeoLayer.specTitle}
                      </span>
                      <span className="font-sans text-[11.5px] font-normal text-[#cbe1d0]">
                        {activeSeoLayer.statusBadge}
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 font-sans text-[13px] font-normal leading-[1.58] text-[#e3e1da]">
                      {activeSeoLayer.summary}
                    </p>

                    <div className="mt-3 space-y-0.5 rounded-lg border border-white/10 bg-black/28 px-3 py-2 font-mono text-[11px] leading-[1.5] text-stone-200/95">
                      {activeSeoLayer.specLines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-3 border-t border-white/10 pt-2.5">
                      {activeSeoLayer.telemetry.map((t) => (
                        <div key={t.label}>
                          <p className="whitespace-nowrap font-display text-[15px] font-medium text-white tabular-nums">
                            {t.value}
                          </p>
                          <p className="font-sans text-[11px] text-stone-300/80">{t.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <p className="font-sans text-[12px] text-stone-300/85">
                      Dedicated SEO practice page launching next.
                    </p>
                    <button
                      type="button"
                      onClick={onRequestSeoReview}
                      className="inline-flex shrink-0 items-center whitespace-nowrap rounded-lg bg-white/95 px-5 py-2.5 font-sans text-sm font-medium text-[#050508] shadow-sm transition hover:bg-amber-200"
                    >
                      Request SEO Review
                    </button>
                  </div>
                </div>

                <div
                  ref={(el) => {
                    slideRefs.current[2] = el;
                  }}
                  aria-hidden={activePractice !== "web-engineering"}
                  className={`${
                    activePractice === "web-engineering" ? "flex" : "hidden lg:flex pointer-events-none"
                  } flex-1 flex-col will-change-[opacity,transform] lg:absolute lg:inset-0`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#f2dca2]">
                      Opening Next
                    </p>
                    <span className="font-sans text-[11.5px] font-normal text-stone-300/85">
                      Next.js · App Router
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.015em] text-white sm:text-[1.75rem]">
                    Web Design &amp; Engineering
                  </h3>
                  <p className="mt-2.5 text-[14px] font-normal leading-[1.64] text-[#e3e1da]">
                    Fast Next.js marketing sites and landing architectures built for paid social
                    conversion, editorial positioning, and zero-bloat Core Web Vitals.
                  </p>

                  <div className="glossy-inner-well mt-6 divide-y divide-white/10 rounded-xl px-5">
                    {[
                      { label: "Mobile LCP", val: "0.9s – 1.1s" },
                      { label: "Layout Stability (CLS)", val: "0.00" },
                      { label: "Event Tracking", val: "Server CAPI + Webhooks" },
                      { label: "Theme & Accessibility", val: "Dual-theme · Keyboard-first" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between py-4 text-[13.5px]">
                        <span className="font-sans text-stone-200/90">{row.label}</span>
                        <span className="font-sans text-[12.5px] font-medium text-[#f2dca2]">
                          {row.val}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <p className="font-sans text-[12px] text-stone-300/85">
                      Active Meta clients receive landing builds included.
                    </p>
                    <Link
                      href={webHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-white/95 px-5 py-2.5 font-sans text-sm font-medium text-[#050508] shadow-sm transition hover:bg-amber-200"
                    >
                      <span>Explore Web Design</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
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
