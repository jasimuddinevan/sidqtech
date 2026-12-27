"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LEADERSHIP_ROLES } from "@/lib/site-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * True Scroll-Scrubbed 3-Slide Sticky Stack for "Who actually runs your account."
 * Desktop (lg+): softly glides into view, pins, and cross-glides Slide 1 -> Slide 2 -> Slide 3
 * directly 1:1 with the visitor's scroll wheel (zero blank flash, zero sudden pop).
 * Mobile (< lg): unpins into crisp stacked vertical cards.
 */
export function OperatorSlideStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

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
        { opacity: 0.25, y: 36, scale: 0.985 },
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

      const slides = slideRefs.current.filter((el): el is HTMLElement => Boolean(el));
      slides.forEach((el, i) => {
        gsap.set(el, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 60,
          scale: i === 0 ? 1 : 0.95,
        });
      });

      const tl = gsap.timeline({ paused: true });
      const transitions = [
        { from: 0, to: 1, start: 0.2, dur: 0.2 },
        { from: 1, to: 2, start: 0.6, dur: 0.2 },
      ];
      transitions.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -54, scale: 0.94, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 60, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.inOut" },
            start
          );
        }
      });
      tl.to({}, { duration: 0.2 }); // calm end hold on Slide 3

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2100",
        pin: true,
        scrub: 0.6,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
          }
          if (barRef.current) {
            barRef.current.style.transform = `scaleY(${p})`;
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

  const handleSelect = (idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFractions = [0.06, 0.5, 0.92];
      const targetY = tr.start + (stopFractions[idx] ?? 0) * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip border-t border-stone-900/10"
    >
      {/* Desktop Pinned Scrubbed Slide Theatre */}
      <div
        ref={pinRef}
        className="hidden min-h-[100svh] items-center py-24 lg:flex"
      >
        <div
          ref={enterRef}
          className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Pinned Heading + Navigation */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
                Direct Operator Model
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
                      onClick={() => handleSelect(idx)}
                      className={`flex w-full items-center gap-2.5 text-left transition-opacity duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                        selected ? "opacity-100" : "opacity-40 hover:opacity-75"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-500 ${
                          selected ? "bg-[#9a6b16]" : "bg-stone-900/25"
                        }`}
                      />
                      <span className="font-display text-base font-semibold text-[#0d0e11]">
                        {item.role}
                      </span>
                      <span className="text-xs text-[#5a5c62]">· {item.discipline}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Physically Stacked Deck — all 3 cross-glide directly with scroll */}
            <div className="relative grid lg:col-span-7">
              {LEADERSHIP_ROLES.map((member, idx) => (
                <article
                  key={member.role}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  aria-hidden={idx !== activeIndex}
                  className="dark-panel col-start-1 row-start-1 flex min-h-[24rem] flex-col justify-between rounded-2xl border border-stone-900/15 bg-[#101115] p-9 text-white shadow-[0_32px_76px_-26px_rgba(16,17,21,0.55)] will-change-[opacity,transform] xl:p-11"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f3d587]">
                      {member.discipline}
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-semibold text-white xl:text-4xl">
                      {member.role}
                    </h3>
                  </div>

                  <p className="mt-8 text-base leading-[1.72] text-[#e4e2da] xl:text-lg">
                    {member.scope}
                  </p>

                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                    <span className="font-mono text-xs font-medium text-[#f3d587]">
                      {member.credential}
                    </span>
                    <span className="rounded-md border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-stone-300">
                      {member.availability}
                    </span>
                  </div>
                </article>
              ))}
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
          {LEADERSHIP_ROLES.map((member) => (
            <article
              key={member.role}
              className="dark-panel rounded-xl border border-stone-900/15 bg-[#101115] p-6 text-white"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                {member.discipline}
              </p>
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
