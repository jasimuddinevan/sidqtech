"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { localizedPath, type RegionCode } from "@/lib/geo";
import {
  WEB_ENGINEERING_FAQS,
  WEB_ENGINEERING_FORM_PROPS,
  WEB_ENGINEERING_STATEMENT_WORDS,
} from "@/lib/web-engineering-config";
import { AiWebArchitecture3D } from "@/components/AiWebArchitecture3D";
import { AuditModal } from "@/components/AuditModal";
import { KineticStatement } from "@/components/KineticStatement";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WebHeroWaveCanvas } from "@/components/WebHeroWaveCanvas";
import {
  AgiSystemDevelopmentSection,
  AiEraArchitectureSection,
  EncodedSeoAdvantageSection,
  GlobalEdgeScaleSection,
  PostAiSecuritySection,
  ScalableWebSystemsSection,
  TelemetryCraftSection,
} from "@/components/WebEngineeringSections";

interface WebEngineeringPageProps {
  region: RegionCode;
}

export function WebEngineeringPage({ region }: WebEngineeringPageProps) {
  const [auditOpen, setAuditOpen] = useState(false);
  const [heroPaused, setHeroPaused] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroLeftY = useTransform(heroProgress, [0, 1], [0, -12]);
  const heroRightY = useTransform(heroProgress, [0, 1], [0, 8]);
  const heroWaveScale = useTransform(heroProgress, [0, 1], [1, 1.03]);

  const seoHref = localizedPath(region, "/seo-in-core-software-system");
  const aasHref = localizedPath(region, "/post-ai-application-security");

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f3ef]">
      <SiteHeader
        region={region}
        activePage="web-engineering"
        onBookAudit={() => setAuditOpen(true)}
      />

      <main>
        {/* ================= 1. HERO (Meta Signal Wave + 3D AI Web Architecture) ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 sm:pt-32"
        >
          <motion.div style={{ scale: heroWaveScale }} className="absolute inset-0">
            <WebHeroWaveCanvas
              paused={heroPaused}
              onTogglePause={() => setHeroPaused((prev) => !prev)}
            />
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <motion.div
                style={{ y: heroLeftY }}
                initial={{ opacity: 0.01, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <p className="mb-4 font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                  AI-Era Web Engineering
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.85rem]">
                  Web architecture built for{" "}
                  <span className="text-[#f3d587]">extreme global scale.</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-[1.68] text-[#dcdad2] sm:text-lg">
                  Sidq Tech engineers flagship web platforms, distributed edge commerce systems, and
                  AI-native software interfaces—fortified with AGI-assisted verification, encoded
                  internal SEO, and futuristic application encryption.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Start Architecture Review</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#web-systems"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    <span>Explore Core Systems</span>
                  </a>
                </div>
              </motion.div>

              <motion.div
                style={{ y: heroRightY }}
                initial={{ opacity: 0.01, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.68, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <AiWebArchitecture3D paused={heroPaused} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= 2. KINETIC BIG-TEXT STATEMENT (Word-by-Word Scroll Illumination) ================= */}
        <KineticStatement
          id="statement"
          eyebrow="The Engineering Thesis"
          words={WEB_ENGINEERING_STATEMENT_WORDS}
          showFooter={false}
        />

        {/* ================= 3. THE AI ERA DESERVES A NEW WEB ARCHITECTURE ================= */}
        <AiEraArchitectureSection />

        {/* ================= 3. CORE SCALABLE WEB SYSTEMS ================= */}
        <ScalableWebSystemsSection />

        {/* ================= 4. GLOBAL EDGE EXECUTION & CONCURRENCY ================= */}
        <GlobalEdgeScaleSection />

        {/* ================= 5. AGI CONTRIBUTION IN SYSTEM DEVELOPMENT ================= */}
        <AgiSystemDevelopmentSection />

        {/* ================= 6. FIRST-PARTY TELEMETRY & INTERFACE CRAFT ================= */}
        <TelemetryCraftSection />

        {/* ================= 7. SEO ENCODED IN SOFTWARE (+40% RANKING) ================= */}
        <EncodedSeoAdvantageSection seoHref={seoHref} />

        {/* ================= 8. POST-AI SECURITY APPLIANCE & HARDENING ================= */}
        <PostAiSecuritySection aasHref={aasHref} />

        {/* ================= 9. STANDALONE CONTACT CTA ================= */}
        <section
          id="book-audit"
          className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
        >
          <SectionBackdrop theme="teal" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0.01, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass-card rounded-2xl border border-white/12 p-7 sm:p-11 lg:p-14"
            >
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7">
                  <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                    Enterprise Web Engineering
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.1] text-white sm:text-4xl lg:text-[2.65rem]">
                    Build with us a scalable, AI-ready web application platform{" "}
                    <span className="text-[#f3d587]">that ensures futuristic encryption.</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-[1.7] text-[#dcdad2]">
                    Share your product goals, scale targets, and technical requirements inside a
                    quick scoping window. We design distributed architectures engineered for global
                    speed, search authority, and hardened AI-era security.
                  </p>

                  <p className="mt-6 text-xs text-stone-300">
                    Direct systems architect review
                    <span aria-hidden="true" className="mx-2 text-[#f3d587]">
                      ·
                    </span>
                    Optional 20-min walkthrough right after submit
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-white/12 bg-white/[0.04] p-6 sm:p-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      Confidential Architecture Scoping
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white">
                      Scope Your Web Platform
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c8c5bc]">
                      Share basic stack details first—then optionally choose a meeting time inside
                      the same window.
                    </p>

                    <button
                      type="button"
                      onClick={() => setAuditOpen(true)}
                      className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-4 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      <span>Start Architecture Review</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>

                    <p className="mt-3.5 text-center text-[11px] text-stone-400">
                      Full IP &amp; repository ownership · Delivered within one business day
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= 10. SEPARATE STICKY HAIRLINE FAQ ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 overflow-x-clip border-t border-white/8 py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-[#f3d587] sm:text-[15px]">
                  Rules &amp; Questions
                </p>
                <h2
                  id="web-faq-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
                >
                  Common engineering questions.
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-[#c8c5bc]">
                  Clear answers on architecture scalability, AGI development checks, encoded SEO,
                  and futuristic application security.
                </p>
              </div>

              <div
                className="faq-accordion faq-hairline lg:col-span-8"
                aria-labelledby="web-faq-heading"
              >
                {WEB_ENGINEERING_FAQS.map((faq, idx) => (
                  <details key={faq.question} open={idx === 0}>
                    <summary className="text-[15px] font-medium text-white sm:text-base">
                      {faq.question}
                    </summary>
                    <div className="pb-5 pl-[2.05rem] pr-3 text-sm leading-[1.7] text-[#dbd9d1]">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta
        label="AI-Era Web Engineering"
        ctaLabel="Start Architecture Review"
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Scope Your Web Platform"
        subtitle="Confidential architectural review delivered within one business day."
        formProps={WEB_ENGINEERING_FORM_PROPS}
      />
    </div>
  );
}
