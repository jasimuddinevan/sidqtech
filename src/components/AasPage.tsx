"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { RegionCode } from "@/lib/geo";
import { AAS_FAQS } from "@/lib/aas-config";
import { AasHeroCanvas } from "@/components/AasHeroCanvas";
import {
  AasAiOffenseSection,
  AasContinuous24hSection,
  AasDecodingSection,
  AasHardeningStackSection,
  AasSandboxSection,
  AasWhyMattersSection,
  AiThreatVectorsSection,
  WhatIsAasSection,
} from "@/components/AasInteractiveSections";
import { AuditModal } from "@/components/AuditModal";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

interface AasPageProps {
  region: RegionCode;
}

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
    "Auth boundaries, billing concurrency, AI prompt safety, or pre-launch hardening",
  confidentialNote:
    "Covered by strict confidentiality. Mutual NDA issued before staging or sandbox access.",
};

export function AasPage({ region }: AasPageProps) {
  const [auditOpen, setAuditOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#050508] text-[#faf9f6]">
      <SiteHeader region={region} activePage="aas" onBookAudit={() => setAuditOpen(true)} />

      <main>
        {/* ================= HERO + 3D GEODESIC DEFENSE CORE ================= */}
        <section
          id="hero"
          className="chapter-indigo relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <motion.div
                initial={{ opacity: 0.01, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587] sm:text-[13px]">
                  Application Hardening · AAS Protocol
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.55rem]">
                  Your application security was built before AI learned to{" "}
                  <span className="text-[#f3d587]">chain exploits</span>.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-[1.7] text-[#dcdad2] sm:text-[17px]">
                  AAS (AI-Proof Application Security) attacks your app in an isolated sandbox and
                  guarded live environment for 24 hours—then seals and encrypts your system against
                  post-AI threats.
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
                    href="#sandbox-testing"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-md border-white/15 px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    <span>Inspect the Protocol</span>
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0.01, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <AasHeroCanvas mode="hardened" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= 1. WHY IT MATTERS ================= */}
        <AasWhyMattersSection />

        {/* ================= 2. WHAT IS AAS ================= */}
        <WhatIsAasSection />

        {/* ================= 3. HOW YOUR APPLICATION COULD BE COMPROMISED ================= */}
        <AiThreatVectorsSection />

        {/* ================= 4.1 REAL ATTACKS IN SANDBOX / GUARDED LIVE ================= */}
        <AasSandboxSection />

        {/* ================= 4.2 POWERFUL AI MODEL ATTACK ENGINE ================= */}
        <AasAiOffenseSection />

        {/* ================= 4.3 24-HOUR CONTINUOUS LIVE TESTING ================= */}
        <AasContinuous24hSection onCheck={() => setAuditOpen(true)} />

        {/* ================= 4.4 DECODING BOTTLENECKS & LOOPHOLES ================= */}
        <AasDecodingSection />

        {/* ================= 4.5 APPLYING FUTUREPROOF SECURITY ================= */}
        <AasHardeningStackSection />

        {/* ================= CONTACT CTA ================= */}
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
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                    Post-AI Application Hardening
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.1] text-white sm:text-4xl lg:text-[2.65rem]">
                    Let&apos;s test your application security{" "}
                    <span className="text-[#f3d587]">
                      and apply harder encryption than ever.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-[1.7] text-[#dcdad2]">
                    Share your stack and critical workflows in a quick scoping window. We run
                    24-hour adversarial probing in an isolated sandbox, decode deep logic flaws,
                    and encrypt vulnerable surfaces before AI attackers reach them.
                  </p>

                  <p className="mt-6 text-xs text-stone-300">
                    Mutual NDA before access
                    <span aria-hidden="true" className="mx-2 text-[#f3d587]">
                      ·
                    </span>
                    Optional 20-min briefing right after submit
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-white/12 bg-white/[0.04] p-6 sm:p-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      Confidential Security Intake
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white">
                      Scope Your Application Audit
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c8c5bc]">
                      Submit basic architecture details first—then optionally choose a meeting time
                      inside the same window if you want a live walkthrough.
                    </p>

                    <button
                      type="button"
                      onClick={() => setAuditOpen(true)}
                      className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-4 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      <span>Start Security Check</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>

                    <p className="mt-3.5 text-center text-[11px] text-stone-400">
                      Response within one business day · Zero production disruption
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section
          id="faq"
          className="chapter-indigo relative scroll-mt-16 overflow-hidden border-t border-white/8 py-24 sm:py-28"
        >
          <SectionBackdrop theme="indigo" texture="grid-dark" />

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                  Rules &amp; Questions
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Common engineering questions.
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-[#c8c5bc]">
                  Clear answers on sandbox isolation, zero downtime, source access, and timelines.
                </p>
              </div>

              <div className="faq-accordion faq-hairline lg:col-span-8">
                {AAS_FAQS.map((faq, idx) => (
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
