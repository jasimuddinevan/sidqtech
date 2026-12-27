"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StatementWord {
  text: string;
  accent?: boolean;
}

const STATEMENT_WORDS: readonly StatementWord[] = [
  { text: "Most" },
  { text: "agencies" },
  { text: "sell" },
  { text: "clicks" },
  { text: "and" },
  { text: "monthly" },
  { text: "slides." },
  { text: "Sidq", accent: true },
  { text: "Tech", accent: true },
  { text: "engineers", accent: true },
  { text: "contribution", accent: true },
  { text: "margin—", accent: true },
  { text: "connecting" },
  { text: "paid" },
  { text: "acquisition," },
  { text: "software-level" },
  { text: "SEO," },
  { text: "and" },
  { text: "sub-second" },
  { text: "web" },
  { text: "systems" },
  { text: "into" },
  { text: "one", accent: true },
  { text: "accountable", accent: true },
  { text: "engine.", accent: true },
];

/**
 * Apple / Stripe style Word-by-Word Scroll Illumination Hook.
 * Zero card boxes—pure giant typography lit word-by-word at reading pace as you scroll.
 */
export function KineticStatement() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = section.querySelectorAll<HTMLSpanElement>("[data-kw]");
      if (!words.length) return;

      gsap.fromTo(
        words,
        { opacity: 0.16, y: 10 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            end: "bottom 42%",
            scrub: 0.6,
          },
        }
      );
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const words = section.querySelectorAll<HTMLSpanElement>("[data-kw]");
      gsap.set(words, { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="kinetic-section relative overflow-hidden py-28 sm:py-36 lg:py-44"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_50%,rgba(243,213,135,0.06)_0%,transparent_72%)]"
      />
      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <p className="mb-8 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
          The Standard
        </p>

        <h2 className="font-display text-[clamp(2rem,4.5vw,3.9rem)] font-semibold leading-[1.12] tracking-[-0.032em] text-white">
          {STATEMENT_WORDS.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              data-kw
              className={`mr-[0.26em] inline-block will-change-[opacity,transform] ${
                word.accent ? "text-[#f3d587]" : "text-white"
              }`}
            >
              {word.text}
            </span>
          ))}
        </h2>

        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/10 pt-7 text-xs font-medium text-[#b5b2a8] sm:text-sm">
          <span>Scroll to inspect the system</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
            01 Diagnose → 02 Build → 03 Report → 04 Compound
          </span>
        </div>
      </div>
    </section>
  );
}
