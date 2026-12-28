"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AasSectionConduitProps {
  fromLabel: string;
  toLabel: string;
  tone?: "dark" | "light-edge";
}

/**
 * Scroll-scrubbed inter-section architectural bridge.
 * Physically links the output of one AAS section into the entrance of the next,
 * glowing continuously 1:1 with scroll progress (no sudden pop).
 */
export function AasSectionConduit({
  fromLabel,
  toLabel,
  tone = "dark",
}: AasSectionConduitProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stemRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stem = stemRef.current;
    const badge = badgeRef.current;
    if (!wrap || !stem || !badge) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        stem,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 92%",
            end: "bottom 52%",
            scrub: 0.85,
          },
        }
      );

      gsap.fromTo(
        badge,
        { opacity: 0.18, y: 12 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 88%",
            end: "center 54%",
            scrub: 0.85,
          },
        }
      );
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(stem, { scaleY: 1 });
      gsap.set(badge, { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`relative z-20 flex flex-col items-center py-2 ${
        tone === "light-edge" ? "bg-[#090a0e]" : "bg-[#07080c]"
      }`}
    >
      <div className="relative h-10 w-[1.5px] overflow-hidden rounded-full bg-white/10">
        <div
          ref={stemRef}
          style={{ transform: "scaleY(0)", transformOrigin: "top" }}
          className="h-full w-full rounded-full bg-gradient-to-b from-[#f3d587]/40 via-[#f3d587] to-[#93c5fd]/75"
        />
      </div>

      <div
        ref={badgeRef}
        className="my-1 inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#111216] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#b5b2a8] shadow-sm"
      >
        <span>{fromLabel}</span>
        <span className="text-[#f3d587]">→</span>
        <span className="text-[#f2f0e8]">{toLabel}</span>
      </div>

      <div className="h-6 w-[1.5px] rounded-full bg-gradient-to-b from-[#93c5fd]/45 to-transparent" />
    </div>
  );
}
