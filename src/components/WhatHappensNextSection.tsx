"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_STEPS = [
  {
    step: "01",
    timing: "Within 4 Hours",
    title: "Signal & Spend Audit",
    detail:
      "Senior leads review your funnel speed, tracking surface, and visible ad waste.",
  },
  {
    step: "02",
    timing: "Within 24 Hours",
    title: "Priority Fix Memo",
    detail:
      "You get a crisp diagnostic outlining the top 3 constraints and realistic headroom.",
  },
  {
    step: "03",
    timing: "Your Choice",
    title: "Optional 20-Min Walkthrough",
    detail:
      "No hard pitch—discuss execution only if the numbers make commercial sense.",
  },
] as const;

/**
 * Dedicated "What Happens Next" section with GSAP scroll-scrubbed line draw
 * connecting Step 01 -> 02 -> 03 seamlessly as the visitor scrolls.
 */
export function WhatHappensNextSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (railFillRef.current) {
        gsap.fromTo(
          railFillRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 68%",
              end: "center 42%",
              scrub: 0.85,
            },
          }
        );
      }

      const nodes = section.querySelectorAll<HTMLElement>("[data-next-step]");
      gsap.fromTo(
        nodes,
        { opacity: 0.22, y: 18 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          stagger: 0.25,
          scrollTrigger: {
            trigger: section,
            start: "top 66%",
            end: "center 40%",
            scrub: 0.85,
          },
        }
      );
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      if (railFillRef.current) gsap.set(railFillRef.current, { scaleX: 1 });
      const nodes = section.querySelectorAll<HTMLElement>("[data-next-step]");
      gsap.set(nodes, { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="what-happens-next"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
            What Happens Next
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
            Ready to see where real margin is hiding?
          </h2>
        </div>

        {/* Continuous horizontal scroll-scrubbed connector rail */}
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[11px] hidden h-[2px] overflow-hidden rounded-full bg-stone-900/12 md:block"
          >
            <div
              ref={railFillRef}
              style={{ transform: "scaleX(0)", transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#9a6b16] via-[#b87a1c] to-[#0d0e11]"
            />
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {TIMELINE_STEPS.map((item) => (
              <div
                key={item.step}
                data-next-step
                className="relative border-l border-stone-900/15 pl-6 md:border-l-0 md:pl-0 md:pt-10"
              >
                {/* Milestone node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[6px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#9a6b16] bg-[#f5f3ee] md:left-0 md:top-[6px]"
                />

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                    Step {item.step}
                  </span>
                  <span className="font-mono text-[11px] text-[#5a5c62]">{item.timing}</span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-semibold text-[#0d0e11]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-[#36383f] sm:text-[15px]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
