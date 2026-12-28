"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import { AAS_FAQS, AAS_HERO_STATS } from "@/lib/aas-config";
import { SITE } from "@/lib/site-config";
import { AasHeroCanvas } from "@/components/AasHeroCanvas";
import { AasSectionConduit } from "@/components/AasSectionConduit";
import {
  AasContinuous24hSection,
  AasCoverageSection,
  AasDecodingSection,
  AasHardeningStackSection,
  AasOffensiveEngineSection,
  AasOnboardingRail,
  AasWhyMattersSection,
  AiThreatVectorsSection,
  WhatIsAasSection,
} from "@/components/AasInteractiveSections";
import { AuditForm, AuditModal } from "@/components/AuditModal";
import { ChapterRail } from "@/components/ScrollyEngine";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

interface AasPageProps {
  region: RegionCode;
}

const AAS_CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "why-it-matters", label: "Why AAS" },
  { id: "what-is-aas", label: "What Is AAS" },
  { id: "compromise-vectors", label: "Threat Vectors" },
  { id: "offensive-engine", label: "4.1–4.2 Engine" },
  { id: "continuous-24h-assault", label: "4.3 24h Stress" },
  { id: "vulnerability-decoding", label: "4.4 Decoding" },
  { id: "futureproof-hardening", label: "4.5 Encryption" },
  { id: "coverage-governance", label: "Stack & RoE" },
  { id: "book-audit", label: "Scope Review" },
];

const AAS_SCOPE_TIERS = [
  "Single App / MVP",
  "Production SaaS / API",
  "Multi-Tenant / FinTech",
  "AI Agent / RAG Stack",
  "Enterprise Custom",
] as const;

const AAS_FORM_PROPS = {
  ctaLabel: "Scope an AAS Review",
  websiteLabel: "Application or Staging URL",
  websitePlaceholder: "https://app.yourcompany.com",
  contextLabel: "Application Architecture",
  contextOptions: AAS_SCOPE_TIERS,
  goalLabel: "Critical Flows & Security Concerns",
  goalPlaceholder:
    "Auth/tenant boundaries, billing race conditions, AI prompt safety, or pre-launch hardening",
  confidentialNote:
    "Covered by strict confidentiality. Mutual NDA issued before staging or sandbox access.",
};

const VECTOR_DOWNSTREAM_MAP: Record<string, { winIdx: number; traceIdx: number }> = {
  "api-chaining": { winIdx: 0, traceIdx: 0 },
  "race-conditions": { winIdx: 2, traceIdx: 1 },
  "prompt-hijack": { winIdx: 1, traceIdx: 2 },
  "webhook-auth": { winIdx: 3, traceIdx: 0 },
  "sdk-drift": { winIdx: 0, traceIdx: 0 },
};

export function AasPage({ region }: AasPageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [selectedVectorId, setSelectedVectorId] = useState<string>("api-chaining");
  const [windowIdx, setWindowIdx] = useState<number>(0);
  const [traceIdx, setTraceIdx] = useState<number>(0);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Smooth scroll handoff from 3D Hero into Section 02 (no sudden snap)
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, -24]);
  const heroCanvasY = useTransform(heroProgress, [0, 1], [0, -34]);
  const heroCanvasScale = useTransform(heroProgress, [0, 1], [1, 0.92]);
  const heroCanvasOpacity = useTransform(heroProgress, [0, 0.92], [1, 0.48]);

  const handleSelectVector = (id: string) => {
    setSelectedVectorId(id);
    const mapped = VECTOR_DOWNSTREAM_MAP[id];
    if (mapped) {
      setWindowIdx(mapped.winIdx);
      setTraceIdx(mapped.traceIdx);
    }
  };

  return (
    <div className="min-h-dvh bg-[#050508] text-[#faf9f6]">
      <SiteHeader region={region} activePage="aas" onBookAudit={() => setAuditOpen(true)} />
      <ChapterRail items={AAS_CHAPTERS} />

      <main>
        {/* ================= 01. HERO + SLOW 3D 3-TIER SERVER STACK UNDER ATTACK ================= */}
        <section
          id="hero"
          ref={heroRef}
          className="chapter-indigo relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <motion.div
                style={{ y: heroCopyY }}
                initial={{ opacity: 0.01, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <p className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#f3d587]">
                  Sidq Application Hardening · AAS Protocol
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.45rem]">
                  Your application security was built before AI learned to{" "}
                  <span className="text-[#f3d587]">chain exploits</span>.
                </h1>
                <p className="mt-5 max-w-xl text-[15px] leading-[1.68] text-[#dcdad2] sm:text-base">
                  AAS (AI-Proof Application Security) puts autonomous frontier AI adversaries
                  against an isolated digital-twin sandbox and strictly scoped probes for 24
                  continuous hours—then encrypts and seals every bottleneck directly in code.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>Scope an AAS Review</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href="#offensive-engine"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md border-white/15 px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    <span>Inspect 5-Phase Protocol</span>
                  </a>
                </div>
              </motion.div>

              <motion.div
                style={{
                  y: heroCanvasY,
                  scale: heroCanvasScale,
                  opacity: heroCanvasOpacity,
                }}
                initial={{ opacity: 0.01, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <AasHeroCanvas />
              </motion.div>
            </div>

            <div className="mt-14 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-3">
              {AAS_HERO_STATS.map((stat) => (
                <div
                  key={stat.value}
                  className="md:border-r md:border-white/10 md:pr-6 md:last:border-r-0"
                >
                  <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[#c8c5bc] sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <AasSectionConduit
          fromLabel="01 · Telemetry Surface"
          toLabel="Why Perimeter Defenses Fail"
          tone="light-edge"
        />

        {/* ================= 02. WHY IT MATTERS ================= */}
        <AasWhyMattersSection />

        <AasSectionConduit
          fromLabel="02 · 94% Static Misses"
          toLabel="Injecting AAS Architecture"
          tone="light-edge"
        />

        {/* ================= 03. WHAT IS AAS ================= */}
        <WhatIsAasSection />

        <AasSectionConduit
          fromLabel="03 · Target Model"
          toLabel="Post-AI Exploit Anatomy"
        />

        {/* ================= 04. HOW AI COMPROMISES APPS ================= */}
        <AiThreatVectorsSection
          selectedVectorId={selectedVectorId}
          onSelectVector={handleSelectVector}
        />

        <AasSectionConduit
          fromLabel="04 · Vector Isolated"
          toLabel="Phase 4.1 Sandbox & 4.2 AI Engine"
        />

        {/* ================= 05. PHASE 4.1 & 4.2 OFFENSIVE ENGINE ================= */}
        <AasOffensiveEngineSection />

        <AasSectionConduit
          fromLabel="05 · AI Mutation Harness"
          toLabel="Phase 4.3 · 24h Stress Cycle"
        />

        {/* ================= 06. PHASE 4.3: 24-HOUR LIVE ATTACK CYCLE ================= */}
        <AasContinuous24hSection windowIdx={windowIdx} onSelectWindow={setWindowIdx} />

        <AasSectionConduit
          fromLabel="06 · Anomalies Captured"
          toLabel="Phase 4.4 · Root-Cause Decoder"
        />

        {/* ================= 07. PHASE 4.4: DECODING VULNERABILITIES ================= */}
        <AasDecodingSection traceIdx={traceIdx} onSelectTrace={setTraceIdx} />

        <AasSectionConduit
          fromLabel="07 · Loopholes Mapped"
          toLabel="Phase 4.5 · Futureproof Layers"
        />

        {/* ================= 08. PHASE 4.5: FUTUREPROOF SECURITY INJECTION ================= */}
        <AasHardeningStackSection />

        <AasSectionConduit
          fromLabel="08 · 4 Layers Sealed"
          toLabel="Stack Coverage & Rules of Engagement"
        />

        {/* ================= 09. STACK COVERAGE & RULES OF ENGAGEMENT ================= */}
        <AasCoverageSection />

        <AasSectionConduit
          fromLabel="09 · NDA & RoE Ready"
          toLabel="10 · Scope Your AAS Review"
        />

        {/* ================= 10. PRE-AUDIT RAIL + OPERATOR FAQ + SCOPING INTAKE ================= */}
        <section
          id="book-audit"
          className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="dot-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <AasOnboardingRail />

            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-6">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3d587]">
                  Rules &amp; Questions
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Common engineering questions.
                </h2>
                <p className="mt-3 text-sm leading-[1.68] text-[#c8c5bc]">
                  Direct answers on sandbox isolation, zero downtime, source access, and timelines.
                  Security desk:{" "}
                  <a
                    href={`mailto:${SITE.email}`}
                    className="font-medium text-[#f3d587] underline underline-offset-4 hover:text-white"
                  >
                    {SITE.email}
                  </a>
                </p>

                <div className="faq-accordion faq-hairline mt-8">
                  {AAS_FAQS.map((faq, idx) => (
                    <details key={faq.question} open={idx === 0}>
                      <summary className="text-[15px] font-medium text-white">
                        {faq.question}
                      </summary>
                      <div className="pb-5 pl-[2.05rem] pr-3 text-sm leading-[1.68] text-[#dbd9d1]">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
                  <div className="mb-6 border-b border-white/10 pb-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f3d587]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Confidential Pre-Audit Scoping</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                      Scope an AAS Review
                    </h3>
                    <p className="mt-1.5 text-xs leading-[1.6] text-[#c8c5bc]">
                      Share your target environment and critical user flows. We return a threat
                      surface brief and sandbox proposal within one business day.
                    </p>
                  </div>
                  <AuditForm {...AAS_FORM_PROPS} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} />
      <MobileStickyCta
        label="AI-Proof Security (AAS)"
        ctaLabel="Scope an AAS Review"
        onBookAudit={() => setAuditOpen(true)}
      />
      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Scope an AAS Review"
        subtitle="Confidential security scoping delivered within one business day."
        formProps={AAS_FORM_PROPS}
      />
    </div>
  );
}
