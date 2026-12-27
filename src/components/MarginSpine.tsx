"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface SpineMilestone {
  id: string;
  index: string;
  label: string;
}

/**
 * Continuous scroll-scrubbed architectural "Golden Margin Spine":
 * Visually pulls attention downward chapter-to-chapter while keeping exact scroll context.
 * Visible on xl+ screens where outer margins stay clear of primary content.
 */
export function MarginSpine({ milestones }: { milestones: readonly SpineMilestone[] }) {
  const fillRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(milestones[0]?.id ?? "");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      if (fillRef.current && pulseRef.current) {
        gsap.to(fillRef.current, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
          },
        });
        gsap.to(pulseRef.current, {
          top: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
          },
        });
      }

      milestones.forEach((m) => {
        const el = document.getElementById(m.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 48%",
          end: "bottom 48%",
          refreshPriority: -1,
          onEnter: () => setActiveId(m.id),
          onEnterBack: () => setActiveId(m.id),
        });
      });

      // Re-measure after pinned OperatingTheatre inserts its scroll spacer
      requestAnimationFrame(() => ScrollTrigger.refresh());
      const timer = window.setTimeout(() => ScrollTrigger.refresh(), 320);
      return () => window.clearTimeout(timer);
    });

    return () => ctx.revert();
  }, [milestones]);

  const active = milestones.find((m) => m.id === activeId) ?? milestones[0];

  return (
    <aside
      aria-label="Scroll progress narrative"
      className="pointer-events-none fixed left-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 rounded-full border border-white/10 bg-[#0b0c0f]/75 px-1.5 py-3 backdrop-blur-md 2xl:left-6 xl:flex"
    >
      {/* Active Chapter Counter */}
      <span className="spine-chip whitespace-nowrap font-mono text-[11px] font-semibold tracking-[0.14em] text-[#f3d587]">
        {active?.index}
      </span>

      {/* Living vertical track + scrubbed golden/bronze pulse */}
      <div className="spine-track relative h-44 w-[1.5px] overflow-visible rounded-full bg-white/12">
        <div
          ref={fillRef}
          style={{ transform: "scaleY(0)", transformOrigin: "top center" }}
          className="spine-fill absolute inset-0 rounded-full bg-[#f3d587]"
        />
        <div
          ref={pulseRef}
          style={{ top: "0%" }}
          className="spine-pulse absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3d587] shadow-[0_0_12px_rgba(243,213,135,0.85)]"
        />
      </div>

      {/* Vertical minimal active chapter label */}
      <span className="spine-label whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[#b5b2a8] [writing-mode:vertical-rl]">
        {active?.label}
      </span>
    </aside>
  );
}
