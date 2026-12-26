"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Activity, BarChart3, Check, Layers, ShieldCheck, TrendingUp } from "lucide-react";
import { META_PILLARS } from "@/lib/site-config";

/**
 * Scrubbed spatial section entrance (Stripe / Apple / Linear Z-depth glide).
 * Gently scales and glides each chapter into focus directly tied to scroll position.
 */
export function ChapterFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 32%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.3 });
  const scale = useTransform(smooth, [0, 1], [0.968, 1]);
  const y = useTransform(smooth, [0, 1], [34, 0]);
  const opacity = useTransform(smooth, [0, 0.45, 1], [0.65, 0.96, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ scale, y, opacity, transformOrigin: "50% 0%" }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cursor-tracking radial spotlight card (Linear / Vercel / Raycast feel).
 */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(99, 102, 241, 0.16)",
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovering, setHovering] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovering ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}% ${pos.y}%, ${spotlightColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export interface ChapterItem {
  id: string;
  label: string;
}

/**
 * Ultra-minimal floating right-edge chapter indicator tracking active scroll section.
 */
export function ChapterRail({ items }: { items: ChapterItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -35% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="Page chapters"
      className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex xl:right-4"
    >
      {items.map((item, idx) => {
        const active = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-label={`Jump to ${item.label}`}
            className="group relative flex items-center gap-2 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <span className="pointer-events-none absolute right-4 whitespace-nowrap rounded-md border border-white/15 bg-[#070914]/92 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100">
              0{idx + 1} · {item.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? "h-6 w-[3.5px] bg-gradient-to-b from-indigo-500 via-cyan-400 to-emerald-400 shadow-[0_0_10px_rgba(34,211,238,0.65)] ring-1 ring-white/40"
                  : "h-2 w-[3.5px] bg-slate-400/65 mix-blend-difference group-hover:h-4 group-hover:bg-white"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}

const PILLAR_VISUALS: Record<
  string,
  {
    accent: string;
    glow: string;
    tag: string;
    bars: number[];
    icon: typeof Activity;
    status: string;
  }
> = {
  creative: {
    accent: "from-indigo-500 via-violet-500 to-cyan-400",
    glow: "bg-indigo-500/25",
    tag: "WINNING HOOK MATRIX",
    bars: [42, 68, 54, 88, 76, 94, 62, 100],
    icon: Layers,
    status: "32 Active Variants · 7d Sprint",
  },
  attribution: {
    accent: "from-cyan-400 via-sky-400 to-emerald-400",
    glow: "bg-cyan-400/24",
    tag: "SERVER-SIDE SIGNAL STREAM",
    bars: [58, 66, 74, 82, 87, 91, 95, 99],
    icon: ShieldCheck,
    status: "EMQ 9.1 / 10 · 99.8% Deduped",
  },
  funnels: {
    accent: "from-emerald-400 via-cyan-400 to-indigo-400",
    glow: "bg-emerald-400/22",
    tag: "POST-CLICK CVR TELEMETRY",
    bars: [36, 48, 55, 67, 74, 83, 90, 96],
    icon: Activity,
    status: "LCP 0.9s · +48% CVR Lift",
  },
  scaling: {
    accent: "from-violet-500 via-indigo-400 to-cyan-300",
    glow: "bg-violet-500/25",
    tag: "PROFIT GUARDRAIL RAMP",
    bars: [28, 39, 52, 64, 71, 82, 91, 100],
    icon: TrendingUp,
    status: "Margin Guardrails Active",
  },
};

/**
 * Sticky Scrollytelling 4-Pillar Engine (Stripe / Linear inspired).
 * As users scroll past each narrative card on the left, the pinned console on the right
 * dynamically morphs its metrics, chart, glow, and live status.
 */
export function ScrollyPillars() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute("data-step-index");
            if (idxAttr !== null) {
              setActiveIndex(Number(idxAttr));
            }
          }
        });
      },
      { rootMargin: "-38% 0px -42% 0px", threshold: 0.1 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const active = META_PILLARS[activeIndex] ?? META_PILLARS[0];
  const visual = PILLAR_VISUALS[active.id] ?? PILLAR_VISUALS.creative;
  const VisualIcon = visual.icon;

  const scrollToStep = (idx: number) => {
    setActiveIndex(idx);
    stepRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left Narrative Column — scrolls through each pillar */}
      <div className="space-y-6 lg:col-span-6">
        {META_PILLARS.map((pillar, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={pillar.id}
              data-step-index={idx}
              ref={(el) => {
                stepRefs.current[idx] = el;
              }}
              onClick={() => setActiveIndex(idx)}
              className={`cursor-pointer rounded-xl border p-6 transition-all duration-300 sm:p-7 ${
                isActive
                  ? "border-cyan-400/45 bg-gradient-to-br from-white/[0.08] via-indigo-500/[0.08] to-transparent shadow-[0_24px_60px_-24px_rgba(34,211,238,0.3)]"
                  : "border-white/8 bg-white/[0.025] opacity-75 hover:border-white/20 hover:opacity-100"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] ${
                    isActive ? "text-cyan-300" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? "bg-cyan-300 shadow-[0_0_8px_#67e8f9]" : "bg-slate-600"
                    }`}
                  />
                  Pillar {pillar.number}
                </span>
                <span className="font-mono text-[11px] text-slate-500">{pillar.label}</span>
              </div>

              <h3 className="mt-3.5 font-display text-xl font-semibold text-white sm:text-2xl">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {pillar.description}
              </p>

              <ul className="mt-5 space-y-2 border-t border-white/8 pt-4">
                {pillar.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-xs text-slate-200 sm:text-sm">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Right Pinned Interactive Console */}
      <div className="lg:sticky lg:top-28 lg:col-span-6">
        <div className="liquid-glass-card relative overflow-hidden rounded-xl border-white/14 bg-[#060d14]/88 p-6 sm:p-8">
          {/* Dynamic ambient orb tint matching active pillar */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[90px] transition-colors duration-500 ${visual.glow}`}
          />

          {/* Top step selector pills */}
          <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
              <VisualIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{visual.tag}</span>
            </div>
            <div className="flex gap-1.5" role="tablist" aria-label="Jump to pillar">
              {META_PILLARS.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  onClick={() => scrollToStep(idx)}
                  className={`rounded-md px-2 py-1 font-mono text-[10px] font-medium transition ${
                    idx === activeIndex
                      ? "bg-white text-[#050508]"
                      : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
                  }`}
                >
                  {pillar.number}
                </button>
              ))}
            </div>
          </div>

          {/* Animated Body */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mt-6"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <BarChart3 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>{active.label}</span>
              </div>
              <h4 className="mt-2 font-display text-2xl font-semibold text-white">
                {active.title}
              </h4>

              {/* Animated Bar Visualization */}
              <div className="mt-6 rounded-lg border border-white/10 bg-[#050911]/85 p-5">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span>Performance Trajectory</span>
                  <span className="text-emerald-300">{visual.status}</span>
                </div>
                <div className="flex h-32 items-end gap-2" aria-hidden="true">
                  {visual.bars.map((val, bIdx) => (
                    <motion.div
                      key={`${active.id}-${bIdx}`}
                      initial={{ scaleY: 0.12 }}
                      animate={{ scaleY: 1 }}
                      transition={{
                        duration: 0.42,
                        delay: bIdx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ height: `${val}%`, transformOrigin: "bottom" }}
                      className={`flex-1 rounded-t-sm bg-gradient-to-t ${visual.accent} ${
                        bIdx >= 6 ? "opacity-100 shadow-[0_0_16px_rgba(34,211,238,0.4)]" : "opacity-65"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                {active.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-md border border-white/10 bg-white/[0.04] p-3.5"
                  >
                    <p className="font-display text-lg font-semibold text-white sm:text-xl">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{metric.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
