"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CLIENT_REVIEWS, ROADMAP_PHASES } from "@/lib/site-config";
import { SectionBackdrop } from "@/components/SectionBackdrop";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sticky scroll-scrubbed 3-slide stack for Meta Ads "Client references."
 * Preserves the exact liquid-glass-card design while adding smooth pinned slide transitions
 * tied 1:1 to scroll on desktop (lg+). Falls back cleanly to a 3-card grid on mobile.
 */
export function ClientReferencesSticky() {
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

      const slides = slideRefs.current.filter((el): el is HTMLElement => Boolean(el));
      slides.forEach((el, i) => {
        gsap.set(el, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 56,
          scale: i === 0 ? 1 : 0.95,
        });
      });

      const tl = gsap.timeline({ paused: true });
      const stops = [
        { from: 0, to: 1, start: 0.2, dur: 0.2 },
        { from: 1, to: 2, start: 0.6, dur: 0.2 },
      ];
      stops.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -44, scale: 0.95, duration: dur * 0.68, ease: "power2.in" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 52, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: dur * 0.72, ease: "power2.out" },
            start + dur * 0.36
          );
        }
      });
      tl.to({}, { duration: 0.2 });

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1950",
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
      ref={sectionRef}
      className="chapter-slate relative overflow-x-clip"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      {/* Desktop Pinned 3-Slide Reference Stack */}
      <div ref={pinRef} className="hidden min-h-[100svh] items-center py-24 lg:flex">
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-4xl font-semibold tracking-[-0.03em] text-white xl:text-5xl">
                Client references.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-[1.68] text-[#c8c5bc]">
                Direct feedback from founders and growth leaders measured on bank-account profit.
              </p>

              <div className="relative mt-9 space-y-3.5 pl-5">
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 top-1 w-[2px] rounded-full bg-white/12"
                >
                  <div
                    ref={barRef}
                    style={{
                      transform: `scaleY(${(activeIndex + 1) / CLIENT_REVIEWS.length})`,
                      transformOrigin: "top",
                    }}
                    className="h-full w-full rounded-full bg-[#f3d587]"
                  />
                </div>
                {CLIENT_REVIEWS.map((review, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={review.author}
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className={`flex w-full items-center gap-2.5 text-left transition-opacity duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                        selected ? "opacity-100" : "opacity-40 hover:opacity-75"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-500 ${
                          selected ? "bg-[#f3d587]" : "bg-white/30"
                        }`}
                      />
                      <span className="font-display text-base font-semibold text-white">
                        {review.author}
                      </span>
                      <span className="text-xs text-[#b5b2a8]">· {review.result}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative grid lg:col-span-7">
              {CLIENT_REVIEWS.map((review, idx) => (
                <article
                  key={review.author}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  aria-hidden={idx !== activeIndex}
                  className="col-start-1 row-start-1 flex min-h-[21rem] flex-col justify-between rounded-xl border border-white/14 bg-[#13151a] p-9 shadow-[0_28px_68px_-24px_rgba(0,0,0,0.82)] will-change-[opacity,transform] xl:p-11"
                >
                  <div>
                    <p className="font-mono text-xs font-medium text-[#f3d587]">
                      {review.result}
                    </p>
                    <p className="mt-5 text-lg leading-[1.68] text-[#ebe9e1] xl:text-xl">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-8 border-t border-white/12 pt-5">
                    <p className="text-sm font-semibold text-white">{review.author}</p>
                    <p className="text-xs text-[#b5b2a8]">{review.role}</p>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Original 3-Card Grid */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:hidden">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
          Client references.
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CLIENT_REVIEWS.map((review) => (
            <blockquote
              key={review.author}
              className="liquid-glass-card flex h-full flex-col justify-between rounded-xl border-white/12 bg-[#13151a] p-7"
            >
              <div>
                <p className="font-mono text-xs font-medium text-[#f3d587]">
                  {review.result}
                </p>
                <p className="mt-4 text-[15px] leading-[1.68] text-[#ebe9e1]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-7 border-t border-white/12 pt-5">
                <p className="text-sm font-semibold text-white">{review.author}</p>
                <p className="text-xs text-[#b5b2a8]">{review.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Sticky scroll-scrubbed "First 90 days." execution roadmap (Platinum Light Chapter).
 * Keeps the exact 4 light-surface-card design while stepping focus sequentially
 * across Days 1-14 -> 15-30 -> 31-60 -> 61-90 with a continuous scrubbed gold rail.
 */
export function RoadmapStickyBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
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

      const count = ROADMAP_PHASES.length;
      const updateCards = (p: number) => {
        for (let i = 0; i < count; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          const threshold = count > 1 ? i / (count - 1) : 0;
          const dist = Math.abs(p - threshold);
          const norm = Math.min(1, dist / 0.42);
          const focus = Math.pow(Math.cos(norm * (Math.PI / 2)), 2);
          const opacity = 0.42 + 0.58 * focus;
          const y = (1 - focus) * 10;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
      };

      updateCards(0);

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1900",
        pin: true,
        scrub: 0.55,
        onUpdate: (self) => {
          const p = self.progress;
          updateCards(p);
          const idx = Math.min(count - 1, Math.round(p * (count - 1)));
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
          }
          if (railFillRef.current) {
            railFillRef.current.style.transform = `scaleX(${p})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
        enterTween.scrollTrigger?.kill();
        enterTween.kill();
        gsap.set(enterEl, { clearProps: "opacity,transform" });
        cardRefs.current.forEach((el) => {
          if (el) {
            el.style.opacity = "";
            el.style.transform = "";
          }
        });
      };
    });

    return () => mm.revert();
  }, []);

  const handleSelect = (idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const frac = ROADMAP_PHASES.length > 1 ? idx / (ROADMAP_PHASES.length - 1) : 0;
      const targetY = tr.start + frac * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-24 overflow-x-clip"
    >
      <SectionBackdrop theme="platinum" texture="dot-light" />
      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:py-0"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-[#0d0e11] sm:text-5xl">
              First 90 days.
            </h2>
          </div>

          {/* Continuous horizontal scrubbed progress rail */}
          <div
            aria-hidden="true"
            className="mt-10 hidden h-[2px] w-full overflow-hidden rounded-full bg-stone-900/12 lg:block"
          >
            <div
              ref={railFillRef}
              style={{
                transform: `scaleX(${(activeIndex + 1) / ROADMAP_PHASES.length})`,
                transformOrigin: "left",
              }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#9a6b16] to-[#0d0e11]"
            />
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:mt-7 lg:grid-cols-4">
            {ROADMAP_PHASES.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.phase}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelect(idx)}
                  className={`light-surface-card relative flex h-full flex-col justify-between overflow-hidden rounded-xl p-6 text-left transition-[border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                    isActive
                      ? "border-[#9a6b16]/55 shadow-[0_22px_50px_-20px_rgba(18,19,22,0.22)]"
                      : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[2px] origin-left bg-[#9a6b16] transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                      {step.phase}
                    </p>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#0d0e11]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.65] text-[#36383f]">
                      {step.description}
                    </p>
                  </div>
                  <ul className="mt-6 w-full space-y-2 border-t border-stone-900/10 pt-4">
                    {step.deliverables.map((item) => (
                      <li key={item} className="text-xs font-semibold text-[#1e2024]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
