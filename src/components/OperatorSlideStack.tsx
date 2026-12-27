"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LEADERSHIP_ROLES } from "@/lib/site-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP Pinned 3-Slide Sticky Stack for "Who actually runs your account."
 * Desktop (lg+): pins in place while scrolling smoothly transitions Slide 01 -> exits ->
 * Slide 02 -> exits -> Slide 03 -> exits -> releases cleanly to the next section.
 * Mobile (< lg): unpins into crisp stacked vertical cards.
 */
export function OperatorSlideStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    if (!section || !pinEl) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1800",
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.min(LEADERSHIP_ROLES.length - 1, Math.floor(p * LEADERSHIP_ROLES.length));
          setActiveIndex(idx);
          if (barRef.current) {
            barRef.current.style.transform = `scaleY(${p})`;
          }
        },
      });

      return () => trigger.kill();
    });

    return () => mm.revert();
  }, []);

  const current = LEADERSHIP_ROLES[activeIndex] ?? LEADERSHIP_ROLES[0];

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip border-t border-stone-900/10"
    >
      {/* Desktop Pinned Slide Theatre */}
      <div
        ref={pinRef}
        className="hidden min-h-[100svh] items-center py-24 lg:flex"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Pinned Heading + Slide Counter */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
                Direct Operator Model · 0{activeIndex + 1} / 0{LEADERSHIP_ROLES.length}
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-[#0d0e11] xl:text-5xl">
                Who actually runs your account.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-[1.68] text-[#494b52]">
                Zero junior handoffs after onboarding. Senior operators own strategy, tracking,
                and shipped code directly.
              </p>

              {/* Progress rail + jump controls */}
              <div className="relative mt-9 space-y-3 pl-5">
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 top-1 w-[2px] rounded-full bg-stone-900/12"
                >
                  <div
                    ref={barRef}
                    style={{
                      transform: `scaleY(${(activeIndex + 1) / LEADERSHIP_ROLES.length})`,
                      transformOrigin: "top",
                    }}
                    className="h-full w-full rounded-full bg-[#9a6b16]"
                  />
                </div>
                {LEADERSHIP_ROLES.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`block w-full text-left transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                        selected ? "opacity-100" : "opacity-40 hover:opacity-75"
                      }`}
                    >
                      <span className="font-mono text-xs font-semibold text-[#9a6b16]">
                        0{idx + 1}
                      </span>
                      <span className="ml-3 font-display text-base font-semibold text-[#0d0e11]">
                        {item.role}
                      </span>
                      <span className="ml-2 text-xs text-[#5a5c62]">· {item.discipline}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Slide Deck — one enters, settles, exits cleanly for the next */}
            <div className="relative min-h-[24rem] lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.article
                  key={current.role}
                  initial={{ opacity: 0, y: 42, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -42, scale: 0.95 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="dark-panel flex min-h-[24rem] flex-col justify-between rounded-2xl border border-stone-900/15 bg-[#101115] p-9 text-white shadow-[0_32px_76px_-26px_rgba(16,17,21,0.55)] xl:p-11"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f3d587]">
                        {current.discipline}
                      </p>
                      <h3 className="mt-2 font-display text-3xl font-semibold text-white xl:text-4xl">
                        {current.role}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="select-none font-display text-6xl font-semibold leading-none text-white/[0.12]"
                    >
                      0{activeIndex + 1}
                    </span>
                  </div>

                  <p className="mt-8 text-base leading-[1.72] text-[#e4e2da] xl:text-lg">
                    {current.scope}
                  </p>

                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                    <span className="font-mono text-xs font-medium text-[#f3d587]">
                      {current.credential}
                    </span>
                    <span className="rounded-md border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-stone-300">
                      {current.availability}
                    </span>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Clean Stacked Fallback */}
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:hidden">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
          Direct Operator Model
        </p>
        <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11]">
          Who actually runs your account.
        </h2>
        <div className="mt-8 space-y-4">
          {LEADERSHIP_ROLES.map((member, idx) => (
            <article
              key={member.role}
              className="dark-panel rounded-xl border border-stone-900/15 bg-[#101115] p-6 text-white"
            >
              <div className="flex items-start justify-between">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                  {member.discipline}
                </p>
                <span className="font-mono text-xs text-white/40">0{idx + 1}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                {member.role}
              </h3>
              <p className="mt-3 text-sm leading-[1.68] text-[#e4e2da]">{member.scope}</p>
              <p className="mt-4 border-t border-white/12 pt-3 font-mono text-[11px] text-[#f3d587]">
                {member.credential} · {member.availability}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
