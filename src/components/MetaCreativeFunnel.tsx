"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { CREATIVE_FUNNEL_ANGLES } from "@/lib/site-config";
import { SectionBackdrop } from "@/components/SectionBackdrop";

gsap.registerPlugin(ScrollTrigger);

/**
 * Meta Ads-exclusive sticky scroll-scrubbed creative testing & funnel telemetry breakdown.
 * Keeps the exact existing visual design while adding smooth GSAP pin + scroll-linked
 * cross-glide across all 4 creative angles on desktop (lg+).
 */
export function MetaCreativeFunnel() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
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
          y: i === 0 ? 0 : 28,
          scale: i === 0 ? 1 : 0.985,
        });
      });

      const tl = gsap.timeline({ paused: true });
      const stops = [
        { from: 0, to: 1, start: 0.17, dur: 0.13 },
        { from: 1, to: 2, start: 0.44, dur: 0.13 },
        { from: 2, to: 3, start: 0.71, dur: 0.13 },
      ];
      stops.forEach(({ from, to, start, dur }) => {
        if (slides[from]) {
          tl.to(
            slides[from],
            { opacity: 0, y: -22, scale: 0.985, duration: dur, ease: "power2.inOut" },
            start
          );
        }
        if (slides[to]) {
          tl.fromTo(
            slides[to],
            { opacity: 0, y: 28, scale: 0.985 },
            { opacity: 1, y: 0, scale: 1, duration: dur, ease: "power2.inOut" },
            start
          );
        }
      });
      tl.to({}, { duration: 0.16 });

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2300",
        pin: true,
        scrub: 0.55,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.235 ? 0 : p < 0.505 ? 1 : p < 0.775 ? 2 : 3;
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

  const handleSelect = (idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFractions = [0.06, 0.37, 0.64, 0.92];
      const targetY = tr.start + (stopFractions[idx] ?? 0) * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <section
      id="creative-funnel"
      ref={sectionRef}
      className="chapter-slate relative scroll-mt-16 overflow-x-clip"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:pt-24 lg:pb-12"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-white sm:text-5xl">
                How creative angles flow into margin.
              </h2>
            </div>
            <p className="text-[15px] leading-[1.68] text-[#dbd9d1] lg:col-span-5">
              Every concept is graded across hook, hold, click intent, and post-click conversion—not
              gut feel. Scroll or select an angle to inspect its funnel role.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left Angle Selector with vertical scroll progress rail */}
            <div className="relative flex flex-col gap-3 lg:col-span-5 lg:pl-5">
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-0 top-2 hidden w-[2px] rounded-full bg-white/10 lg:block"
              >
                <div
                  ref={progressBarRef}
                  style={{
                    transform: `scaleY(${(activeIndex + 1) / CREATIVE_FUNNEL_ANGLES.length})`,
                    transformOrigin: "top",
                  }}
                  className="h-full w-full rounded-full bg-[#f3d587]"
                />
              </div>

              <div
                className="flex flex-1 flex-col justify-between gap-3"
                role="tablist"
                aria-label="Creative testing angles"
              >
                {CREATIVE_FUNNEL_ANGLES.map((angle, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={angle.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleSelect(idx)}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4.5 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                        selected
                          ? "border-amber-300/45 bg-[#151513] text-white"
                          : "border-white/10 bg-[#111216] text-[#dbd9d1] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <div>
                        <p
                          className={`font-mono text-[11px] uppercase tracking-[0.12em] ${
                            selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                          }`}
                        >
                          0{idx + 1} · {angle.format}
                        </p>
                        <p className="mt-1 font-display text-[17px] font-semibold text-white">
                          {angle.title}
                        </p>
                        <p className="mt-1 text-xs leading-[1.52] text-[#c8c5bc]">
                          {angle.objective}
                        </p>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
                          selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Funnel Stage Readout — stacked scroll-scrubbed cross-glide */}
            <div className="lg:col-span-7" role="tabpanel">
              <div className="liquid-glass-card relative flex h-full flex-col overflow-hidden rounded-xl border-white/12 bg-[#111216] p-6 sm:p-8 lg:min-h-[30.5rem]">
                <div className="relative flex-1">
                  {CREATIVE_FUNNEL_ANGLES.map((angle, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={angle.id}
                        ref={(el) => {
                          slideRefs.current[idx] = el;
                        }}
                        aria-hidden={!isActive}
                        className={`${
                          isActive ? "flex" : "hidden lg:flex pointer-events-none"
                        } h-full flex-col justify-between will-change-[opacity,transform] lg:absolute lg:inset-0`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                                {angle.format}
                              </p>
                              <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                                {angle.title}
                              </h3>
                            </div>
                            <span className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#d8d6ce]">
                              Weekly Sprint Benchmark
                            </span>
                          </div>

                          <div className="mt-5 space-y-4">
                            {angle.stages.map((stage) => (
                              <div key={stage.label}>
                                <div className="mb-1 flex items-baseline justify-between gap-3">
                                  <span className="text-sm font-medium text-white">
                                    {stage.label}
                                  </span>
                                  <span className="font-mono text-sm font-semibold text-[#f3d587] tabular-nums">
                                    {stage.value}
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                                  <div
                                    style={{ width: `${stage.pct}%` }}
                                    className="h-full rounded-full bg-gradient-to-r from-stone-400 via-amber-400/85 to-[#f3d587]"
                                  />
                                </div>
                                <p className="mt-1 text-xs text-[#b5b2a8]">{stage.note}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 grid gap-3.5 border-t border-white/10 pt-4 sm:grid-cols-2">
                          <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/80 p-3.5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b5b2a8]">
                              Kill / Scale Rule
                            </p>
                            <p className="mt-1 text-xs leading-[1.58] text-[#e5e3db]">
                              {angle.decisionRule}
                            </p>
                          </div>
                          <div className="rounded-lg border border-amber-300/25 bg-[#151513] p-3.5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3d587]">
                              Post-Click Pairing
                            </p>
                            <p className="mt-1 text-xs leading-[1.58] text-[#f2f0e8]">
                              {angle.landerPairing}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
