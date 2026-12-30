"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Minus } from "lucide-react";
import { HOME_REPORTING_CONTRAST } from "@/lib/site-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial Hairline Ledger (#why-us):
 * Scroll-scrubbed entrance & staggered row illumination tied directly to scroll position.
 */
export function EditorialLedger() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0.25, y: 24 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              end: "top 34%",
              scrub: 0.85,
            },
          }
        );
      }

      const rows = section.querySelectorAll<HTMLElement>("[data-ledger-row]");
      if (rows.length) {
        gsap.fromTo(
          rows,
          { opacity: 0.16, y: 18 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            stagger: 0.2,
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              end: "center 45%",
              scrub: 0.85,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-us"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div
          ref={headerRef}
          className="grid gap-6 lg:grid-cols-12 lg:items-end will-change-[opacity,transform]"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
              Operating Standard
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
              Why the work compounds past month one.
            </h2>
          </div>
          <div className="flex gap-8 lg:col-span-5 lg:justify-end">
            <div>
              <p className="font-display text-3xl font-semibold text-[#0d0e11]">94%</p>
              <p className="text-xs font-medium text-[#5a5c62]">12-month retention</p>
            </div>
            <div className="h-12 w-px bg-stone-900/15" aria-hidden="true" />
            <div>
              <p className="font-display text-3xl font-semibold text-[#9a6b16]">Monday</p>
              <p className="text-xs font-medium text-[#5a5c62]">P&amp;L debrief cadence</p>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-stone-900/15">
          <div className="grid grid-cols-1 border-b border-stone-900/12 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] md:grid-cols-12">
            <span className="font-mono text-[#9a6b16] md:col-span-6">Sidq Tech Standard</span>
            <span className="mt-1 font-mono text-[#5a5c62] md:col-span-6 md:mt-0">
              Typical Agency
            </span>
          </div>

          {HOME_REPORTING_CONTRAST.sidq.map((sidqLine, idx) => {
            const typicalLine = HOME_REPORTING_CONTRAST.typical[idx] ?? "";
            return (
              <div
                key={sidqLine}
                data-ledger-row
                className="grid grid-cols-1 gap-3 border-b border-stone-900/12 py-5 will-change-[opacity,transform] md:grid-cols-12 md:items-center md:gap-8"
              >
                <div className="flex items-start gap-3 md:col-span-6">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6b16]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium leading-[1.6] text-[#0d0e11] sm:text-[15px]">
                    {sidqLine}
                  </span>
                </div>
                <div className="flex items-start gap-3 md:col-span-6">
                  <Minus
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7d7f86]"
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-[1.6] text-[#56585f]">{typicalLine}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
