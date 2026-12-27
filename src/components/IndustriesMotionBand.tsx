"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOME_INDUSTRIES } from "@/lib/site-config";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sticky Scroll-Driven Expanding Motion Panels for "Who We Work With".
 * Desktop (lg+): softly glides into view, pins via GSAP ScrollTrigger, and
 * continuously interpolates panel flexGrow 1:1 with exact scroll progress
 * (E-commerce -> SaaS -> B2B -> Consumer). Mobile (< lg): crisp tap-to-expand cards.
 */
export function IndustriesMotionBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const [activeId, setActiveId] = useState<string>(HOME_INDUSTRIES[0].id);

  const activeIdx = Math.max(
    0,
    HOME_INDUSTRIES.findIndex((item) => item.id === activeId)
  );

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
            end: "top 18%",
            scrub: 0.5,
          },
        }
      );

      const count = HOME_INDUSTRIES.length;
      const applyFlexFromProgress = (p: number) => {
        for (let i = 0; i < count; i++) {
          const el = panelRefs.current[i];
          if (!el) continue;
          const center = count > 1 ? i / (count - 1) : 0;
          const dist = Math.abs(p - center);
          const norm = Math.min(1, dist / (1 / (count - 1)));
          const weight = Math.pow(Math.cos(norm * (Math.PI / 2)), 2);
          el.style.flexGrow = (1 + 1.25 * weight).toFixed(3);
        }
      };

      applyFlexFromProgress(0);

      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=2050",
        pin: true,
        scrub: 0.55,
        onUpdate: (self) => {
          const p = self.progress;
          applyFlexFromProgress(p);
          const idx = Math.min(count - 1, Math.round(p * (count - 1)));
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveId(HOME_INDUSTRIES[idx].id);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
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
        panelRefs.current.forEach((el) => {
          if (el) el.style.flexGrow = "";
        });
      };
    });

    return () => mm.revert();
  }, []);

  const handleSelect = (id: string, idx: number) => {
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const frac = HOME_INDUSTRIES.length > 1 ? idx / (HOME_INDUSTRIES.length - 1) : 0;
      const targetY = tr.start + frac * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    lastIdxRef.current = idx;
    setActiveId(id);
  };

  return (
    <section
      id="industries"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-x-clip border-t border-stone-900/10"
    >
      <div
        ref={pinRef}
        className="flex min-h-[100svh] items-center py-20 lg:py-0"
      >
        <div
          ref={enterRef}
          className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 will-change-[opacity,transform]"
        >
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a6b16]">
                Who We Work With
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-4xl">
                Tailored acquisition math for each model.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-[1.6] text-[#5a5c62] sm:text-sm">
              Scroll or select any category to glide through the metrics that govern budget decisions.
            </p>
          </div>

          {/* Horizontal sticky scroll progress track */}
          <div
            aria-hidden="true"
            className="mt-7 hidden h-[2px] w-full overflow-hidden rounded-full bg-stone-900/10 lg:block"
          >
            <div
              ref={progressBarRef}
              style={{
                transform: `scaleX(${(activeIdx + 1) / HOME_INDUSTRIES.length})`,
                transformOrigin: "left",
              }}
              className="h-full w-full rounded-full bg-[#9a6b16] transition-transform duration-150 lg:transition-none"
            />
          </div>

          {/* Desktop Expanding Accordion Panels — flexGrow driven directly by scroll */}
          <div className="mt-6 hidden gap-3 lg:flex lg:min-h-[19rem]">
            {HOME_INDUSTRIES.map((ind, idx) => {
              const active = ind.id === activeId;
              const metrics = ind.primaryMetric.split("·").map((m) => m.trim());

              return (
                <button
                  key={ind.id}
                  ref={(el) => {
                    panelRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelect(ind.id, idx)}
                  style={{ flexBasis: 0, flexGrow: active ? 2.25 : 1 }}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border p-6 text-left transition-[background-color,border-color,box-shadow,color] duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6b16] ${
                    active
                      ? "dark-panel border-[#9a6b16]/55 bg-[#0e0f13] text-white shadow-[0_24px_60px_-24px_rgba(14,15,19,0.55)]"
                      : "border-stone-900/12 bg-white/90 text-[#0d0e11] hover:border-stone-900/28"
                  }`}
                >
                  {/* Animated top accent rule */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[2px] origin-left bg-[#f3d587] transition-transform duration-500 ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-opacity duration-300 ${
                        active ? "text-[#f3d587] opacity-100" : "text-[#5a5c62] opacity-70"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                          active ? "bg-[#f3d587]" : "bg-[#9a6b16]/50"
                        }`}
                      />
                      {active ? "Active Focus" : "Inspect"}
                    </span>
                  </div>

                  <div className="mt-8">
                    <h3
                      className={`font-display font-semibold tracking-[-0.025em] transition-all duration-500 ${
                        active ? "text-2xl text-white" : "text-lg text-[#0d0e11]"
                      }`}
                    >
                      {ind.title}
                    </h3>

                    <p
                      className={`mt-2.5 text-sm leading-[1.62] transition-opacity duration-500 ${
                        active ? "text-[#dcdad2] opacity-100" : "line-clamp-2 text-[#4c4e55] opacity-85"
                      }`}
                    >
                      {active ? ind.description : ind.focus}
                    </p>
                  </div>

                  <div
                    className={`mt-6 border-t pt-4 transition-colors duration-500 ${
                      active ? "border-white/12" : "border-stone-900/10"
                    }`}
                  >
                    {active ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {metrics.map((metric) => (
                          <span
                            key={metric}
                            className="preserve-light rounded-md border border-[#f3d587]/35 bg-[#f3d587]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#f3d587]"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="truncate font-mono text-[11px] font-semibold text-[#9a6b16]">
                        {ind.primaryMetric}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile / Tablet Clean Stacked Motion Cards */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">
            {HOME_INDUSTRIES.map((ind, idx) => {
              const active = ind.id === activeId;
              return (
                <motion.button
                  key={ind.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelect(ind.id, idx)}
                  initial={{ opacity: 0.25, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-xl border p-5 text-left transition-colors ${
                    active
                      ? "dark-panel border-[#9a6b16]/55 bg-[#0e0f13] text-white"
                      : "border-stone-900/12 bg-white text-[#0d0e11]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        active ? "text-[#f3d587]" : "text-[#9a6b16]"
                      }`}
                    >
                      {ind.primaryMetric}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-[#f3d587]" : "bg-[#9a6b16]/40"
                      }`}
                    />
                  </div>
                  <h3
                    className={`mt-3 font-display text-xl font-semibold ${
                      active ? "text-white" : "text-[#0d0e11]"
                    }`}
                  >
                    {ind.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-sm leading-[1.6] ${
                      active ? "text-[#dcdad2]" : "text-[#404249]"
                    }`}
                  >
                    {active ? ind.description : ind.focus}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
