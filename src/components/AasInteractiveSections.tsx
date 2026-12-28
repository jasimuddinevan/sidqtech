"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Clock, Cpu, Pause, Play, ShieldCheck } from "lucide-react";
import {
  AAS_DECODED_TRACES,
  AAS_HARDENING_LAYERS,
  AAS_OFFENSIVE_PHASES,
  AAS_STACK_COVERAGE,
  AAS_STRESS_WINDOWS,
  AAS_THREAT_VECTORS,
  AAS_WHAT_MODES,
} from "@/lib/aas-config";
import { InteractiveCard } from "@/components/InteractiveCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBackdrop } from "@/components/SectionBackdrop";
import { StickyStack, StickyStackCard } from "@/components/StickyStack";
import { useTheme } from "@/components/ThemeProvider";

gsap.registerPlugin(ScrollTrigger);

/* ---------- Why It Matters (#why-it-matters — Pure Industry Reality + Kinetic Dual Simulation, ZERO Product Pitch) ---------- */
export function AasWhyMattersSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const aiCurveRef = useRef<SVGPathElement>(null);
  const staticCurveRef = useRef<SVGPathElement>(null);
  const [simMode, setSimMode] = useState<"perimeter" | "probe">("probe");

  useEffect(() => {
    const section = sectionRef.current;
    const aiCurve = aiCurveRef.current;
    const staticCurve = staticCurveRef.current;
    if (!section || !aiCurve || !staticCurve) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const aiLen = aiCurve.getTotalLength();
      const staticLen = staticCurve.getTotalLength();
      gsap.set(aiCurve, { strokeDasharray: aiLen, strokeDashoffset: aiLen });
      gsap.set(staticCurve, { strokeDasharray: staticLen, strokeDashoffset: staticLen });

      gsap.to(staticCurve, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          end: "center 45%",
          scrub: 0.45,
        },
      });
      gsap.to(aiCurve, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          end: "center 40%",
          scrub: 0.45,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-it-matters"
      ref={sectionRef}
      className="chapter-platinum relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b16] sm:text-sm">
              Why It Matters
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0d0e11] sm:text-5xl">
              AI grows more dangerous every minute. Is your application truly safe?
            </h2>
          </div>
          <p className="text-base leading-[1.7] text-[#36383f] lg:col-span-5">
            Even industry-standard architecture and perimeter firewalls are quietly breaking under
            autonomous machine-speed probing.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Left: Scroll-Drawn Threat Escalation Gap Curve */}
          <div className="rounded-xl border border-stone-900/12 bg-white p-6 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-7 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/10 pb-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
                Escalation Gap
              </span>
              <span className="font-mono text-xs text-[#7f2a23]">AI Velocity vs. Static Cadence</span>
            </div>

            <div className="mt-5">
              <svg viewBox="0 0 460 190" className="h-auto w-full" role="img" aria-label="Scroll-driven comparison showing autonomous AI attack velocity surging past static security audits">
                <line x1="20" y1="160" x2="440" y2="160" stroke="rgba(13,14,17,0.12)" strokeWidth="1" />
                <line x1="20" y1="100" x2="440" y2="100" stroke="rgba(13,14,17,0.06)" strokeDasharray="4 4" strokeWidth="1" />
                <line x1="20" y1="40" x2="440" y2="40" stroke="rgba(13,14,17,0.06)" strokeDasharray="4 4" strokeWidth="1" />

                {/* Standard Static Defense Curve */}
                <path
                  ref={staticCurveRef}
                  d="M 24 148 L 150 144 L 280 138 L 432 132"
                  fill="none"
                  stroke="#5a5c62"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />

                {/* Autonomous AI Attack Acceleration Curve */}
                <path
                  ref={aiCurveRef}
                  d="M 24 150 C 140 145, 220 112, 300 66 C 350 38, 395 24, 432 18"
                  fill="none"
                  stroke="#9a3412"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                <text x="26" y="176" fill="#5a5c62" fontSize="11" fontFamily="monospace">
                  Industry-Standard Audits (Quarterly)
                </text>
                <text x="215" y="28" fill="#9a3412" fontSize="11" fontWeight="600" fontFamily="monospace">
                  Autonomous AI Offense (Continuous)
                </text>
              </svg>
            </div>
          </div>

          {/* Right: Interactive Perimeter Bypass Visualizer */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-900/12 bg-white p-6 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-7 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/10 pb-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0d0e11]">
                Why Standard Shields Miss
              </span>
              <div role="tablist" aria-label="Perimeter test view" className="inline-flex gap-1 rounded-lg border border-stone-900/12 bg-[#f5f3ee] p-0.5">
                <button
                  type="button"
                  role="tab"
                  aria-selected={simMode === "perimeter"}
                  onClick={() => setSimMode("perimeter")}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                    simMode === "perimeter" ? "bg-[#0d0e11] text-white" : "text-[#4c4f57] hover:text-[#0d0e11]"
                  }`}
                >
                  Perimeter Check
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={simMode === "probe"}
                  onClick={() => setSimMode("probe")}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                    simMode === "probe"
                      ? "preserve-light bg-[#7f2a23] text-white"
                      : "text-[#4c4f57] hover:text-[#0d0e11]"
                  }`}
                >
                  Live AI Chain
                </button>
              </div>
            </div>

            {/* Animated Signal Flow across Perimeter -> API -> Data */}
            <div className="my-6">
              <svg viewBox="0 0 460 120" className="h-auto w-full" role="img" aria-label="Diagram showing a valid-looking HTTP 200 request bypassing a perimeter firewall into core data">
                {/* Connecting Bus */}
                <line x1="85" y1="58" x2="375" y2="58" stroke="rgba(13,14,17,0.16)" strokeWidth="2" />

                {/* Moving Request Packet */}
                {simMode === "probe" ? (
                  <motion.circle
                    r="6"
                    cy="58"
                    fill="#9a3412"
                    initial={{ cx: 85 }}
                    animate={{ cx: [85, 230, 375] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                ) : (
                  <motion.circle
                    r="6"
                    cy="58"
                    fill="#166534"
                    initial={{ cx: 85 }}
                    animate={{ cx: [85, 195] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}

                {/* Node 1: Request */}
                <rect x="20" y="34" width="110" height="48" rx="8" fill="#f5f3ee" stroke="rgba(13,14,17,0.16)" />
                <text x="75" y="55" textAnchor="middle" fill="#0d0e11" fontSize="11" fontWeight="600">
                  Incoming Traffic
                </text>
                <text x="75" y="70" textAnchor="middle" fill="#5a5c62" fontSize="9.5" fontFamily="monospace">
                  {simMode === "probe" ? "HTTP 200 Valid" : "SQL / Malformed"}
                </text>

                {/* Node 2: Firewall */}
                <rect
                  x="175"
                  y="34"
                  width="110"
                  height="48"
                  rx="8"
                  fill={simMode === "probe" ? "#fef3c7" : "#ecfdf5"}
                  stroke={simMode === "probe" ? "#9a6b16" : "#15803d"}
                />
                <text x="230" y="55" textAnchor="middle" fill="#0d0e11" fontSize="11" fontWeight="600">
                  Edge WAF
                </text>
                <text
                  x="230"
                  y="70"
                  textAnchor="middle"
                  fill={simMode === "probe" ? "#9a6b16" : "#166534"}
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  {simMode === "probe" ? "Status: Allowed" : "Blocked Signature"}
                </text>

                {/* Node 3: App Core */}
                <rect
                  x="330"
                  y="34"
                  width="110"
                  height="48"
                  rx="8"
                  fill={simMode === "probe" ? "#fef2f2" : "#f5f3ee"}
                  stroke={simMode === "probe" ? "#9a3412" : "rgba(13,14,17,0.16)"}
                />
                <text x="385" y="55" textAnchor="middle" fill="#0d0e11" fontSize="11" fontWeight="600">
                  App Logic
                </text>
                <text
                  x="385"
                  y="70"
                  textAnchor="middle"
                  fill={simMode === "probe" ? "#9a3412" : "#5a5c62"}
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  {simMode === "probe" ? "Quietly Compromised" : "Unreached"}
                </text>
              </svg>
            </div>

            <p className="text-sm font-medium text-[#36383f]">
              {simMode === "probe"
                ? "Valid authenticated requests pass outer firewalls silently—then abuse business logic inside."
                : "Perimeter tools catch known bad syntax, leaving workflow loopholes untouched."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- What Is AAS (#what-is-aas — Interactive Injection Diagram, Zero Table Wall) ---------- */
export function WhatIsAasSection() {
  const [modeId, setModeId] = useState<"attack" | "decode" | "encrypt">("attack");
  const isLight = useTheme() === "light";
  const active = AAS_WHAT_MODES.find((m) => m.id === modeId) ?? AAS_WHAT_MODES[0];
  const svgAccent = isLight ? "#9a6b16" : "#f3d587";
  const svgBoxFill = isLight ? "#f5f3ee" : "rgba(255,255,255,0.04)";
  const svgBoxStroke = isLight ? "rgba(18,19,22,0.16)" : "rgba(255,255,255,0.16)";
  const svgSubText = isLight ? "#4c4f57" : "#a8a69e";

  return (
    <section
      id="what-is-aas"
      className="chapter-indigo relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              What Is AAS
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              A futureproof security injection methodology.
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#dcdad2]">
              No static PDF checklists. AAS runs autonomous attacks, isolates broken logic paths,
              and injects encryption directly into your system.
            </p>

            {/* 3 Clean Interactive Loop Pills */}
            <div
              role="tablist"
              aria-label="AAS methodology stages"
              className="mt-7 inline-flex flex-wrap gap-2"
            >
              {AAS_WHAT_MODES.map((m) => {
                const selected = m.id === active.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setModeId(m.id)}
                    className={`rounded-lg border px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition ${
                      selected
                        ? "border-amber-300/60 bg-amber-300/15 text-[#f3d587]"
                        : "border-white/12 bg-white/[0.04] text-[#c8c5bc] hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Right Animated Core Injection Stage */}
          <div className="lg:col-span-7">
            <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                  {active.targetTag}
                </span>
                <span className="font-mono text-xs text-[#a8a69e]">{active.signalNote}</span>
              </div>

              <div className="my-6">
                <svg viewBox="0 0 540 165" className="h-auto w-full" role="img" aria-label="Interactive diagram of Attack, Decode, and Encrypt inside the application">
                  {/* Connection Paths */}
                  <motion.path
                    d="M 145 82 L 220 82"
                    stroke={modeId === "attack" ? svgAccent : svgBoxStroke}
                    strokeWidth={modeId === "attack" ? 2.8 : 1.5}
                    strokeDasharray="6 4"
                    animate={{ strokeDashoffset: modeId === "attack" ? [20, 0] : 0 }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.path
                    d="M 320 82 L 395 82"
                    stroke={modeId === "decode" || modeId === "encrypt" ? svgAccent : svgBoxStroke}
                    strokeWidth={modeId === "decode" || modeId === "encrypt" ? 2.8 : 1.5}
                    strokeDasharray="6 4"
                    animate={{ strokeDashoffset: modeId !== "attack" ? [20, 0] : 0 }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                  />

                  {/* Node A: Threat Engine */}
                  <rect
                    x="15"
                    y="44"
                    width="130"
                    height="76"
                    rx="10"
                    fill={svgBoxFill}
                    stroke={modeId === "attack" ? svgAccent : svgBoxStroke}
                    strokeWidth={modeId === "attack" ? 2 : 1}
                  />
                  <text x="80" y="76" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
                    Frontier AI
                  </text>
                  <text x="80" y="96" textAnchor="middle" fill={svgSubText} fontSize="10" fontFamily="monospace">
                    24h Probing
                  </text>

                  {/* Node B: App Logic */}
                  <rect
                    x="220"
                    y="38"
                    width="100"
                    height="88"
                    rx="10"
                    fill={svgBoxFill}
                    stroke={modeId === "decode" ? svgAccent : svgBoxStroke}
                    strokeWidth={modeId === "decode" ? 2 : 1}
                  />
                  <text x="270" y="74" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
                    Your App
                  </text>
                  <text x="270" y="96" textAnchor="middle" fill={svgSubText} fontSize="10" fontFamily="monospace">
                    {modeId === "decode" ? "Trace Decoded" : "APIs & Auth"}
                  </text>

                  {/* Node C: Hardened Vault */}
                  <rect
                    x="395"
                    y="44"
                    width="130"
                    height="76"
                    rx="10"
                    fill={modeId === "encrypt" ? (isLight ? "#fffdf5" : "rgba(243,213,135,0.12)") : svgBoxFill}
                    stroke={modeId === "encrypt" ? svgAccent : svgBoxStroke}
                    strokeWidth={modeId === "encrypt" ? 2 : 1}
                  />
                  <text x="460" y="76" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
                    Hardened Core
                  </text>
                  <text x="460" y="96" textAnchor="middle" fill={svgAccent} fontSize="10" fontFamily="monospace">
                    Encrypted Locks
                  </text>
                </svg>
              </div>

              <motion.div
                key={active.id}
                initial={{ opacity: 0.25, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="font-display text-xl font-semibold text-white">{active.headline}</h3>
                <p className="mt-1.5 text-sm leading-[1.65] text-[#dcdad2]">{active.detail}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- AI Threat Vectors Animated Circuit Explorer (#compromise-vectors) ---------- */
export function AiThreatVectorsSection() {
  const [selectedId, setSelectedId] = useState<string>(AAS_THREAT_VECTORS[0].id);
  const isLight = useTheme() === "light";
  const active =
    AAS_THREAT_VECTORS.find((v) => v.id === selectedId) ?? AAS_THREAT_VECTORS[0];
  const svgAccent = isLight ? "#9a6b16" : "#f3d587";
  const svgDanger = isLight ? "#9a3412" : "rgba(220,165,158,0.55)";
  const svgNodeFill = isLight ? "#f5f3ee" : "#0b0c0f";
  const svgInk = isLight ? "#18191d" : "#ebe9e2";

  return (
    <section
      id="compromise-vectors"
      className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="slate" texture="diag" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              Post-AI Exploit Anatomy
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              How applications get compromised in the AI era.
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.68] text-[#dbd9d1]">
            Select an attack vector to watch how autonomous models chain small gaps into full breaches.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Clean Compact Vector Tabs */}
          <div
            role="tablist"
            aria-label="AI exploit vectors"
            className="flex flex-col gap-2.5 lg:col-span-4"
          >
            {AAS_THREAT_VECTORS.map((vec) => {
              const selected = vec.id === active.id;
              return (
                <button
                  key={vec.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(vec.id)}
                  className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left transition ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/10 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${
                        selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                      }`}
                    >
                      {vec.category}
                    </span>
                    <p className="mt-0.5 font-display text-[17px] font-semibold text-white">
                      {vec.title}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      selected ? "translate-x-0.5 text-[#f3d587]" : "text-[#a8a69e]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Animated SVG Breach Flow Diagram */}
          <div className="lg:col-span-8">
            <div className="liquid-glass-card flex flex-col justify-between rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8 lg:min-h-[28.5rem]">
              <motion.div
                key={active.id}
                initial={{ opacity: 0.25, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {active.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                    {active.category}
                  </span>
                </div>

                {/* Live Animated 3-Node Circuit SVG */}
                <div className="my-6">
                  <svg viewBox="0 0 600 132" className="h-auto w-full" role="img" aria-label={`3-step animated exploit chain for ${active.title}`}>
                    <line x1="95" y1="62" x2="505" y2="62" stroke={isLight ? "rgba(18,19,22,0.16)" : "rgba(255,255,255,0.16)"} strokeWidth="2" />
                    <motion.circle
                      r="5"
                      cy="62"
                      fill={svgAccent}
                      initial={{ cx: 95 }}
                      animate={{ cx: [95, 300, 505] }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                    />
                    {active.chain.map((step, idx) => {
                      const cx = 95 + idx * 205;
                      return (
                        <g key={step.node}>
                          <rect
                            x={cx - 82}
                            y="20"
                            width="164"
                            height="86"
                            rx="10"
                            fill={svgNodeFill}
                            stroke={idx === 2 ? svgDanger : svgAccent}
                          />
                          <text x={cx} y="44" textAnchor="middle" fill={idx === 2 && isLight ? svgDanger : svgAccent} fontSize="11" fontFamily="monospace" fontWeight="600">
                            {step.node.toUpperCase()} · {step.tag}
                          </text>
                          <text x={cx} y="74" textAnchor="middle" fill={svgInk} fontSize="12" fontWeight="500">
                            {step.line}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#dca59e]/25 bg-[#9c4a42]/10 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e5b3ac]">
                      Exposure
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#f5ecea]">{active.exposure}</p>
                  </div>
                  <div className="rounded-lg border border-amber-300/25 bg-amber-300/8 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                      AAS Seal
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#f2f0e8]">{active.lock}</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Sandbox & Frontier AI Offensive Engine (#offensive-engine — GSAP Scroll-Pinned Visual Twin) ---------- */
export function AasOffensiveEngineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastIdxRef = useRef(0);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const isLight = useTheme() === "light";

  const current = AAS_OFFENSIVE_PHASES[phaseIdx] ?? AAS_OFFENSIVE_PHASES[0];
  const svgAccent = isLight ? "#9a6b16" : "#f3d587";
  const svgSafe = isLight ? "#166534" : "#b8d4be";
  const svgSafeStroke = isLight ? "rgba(22,101,52,0.45)" : "rgba(184,212,190,0.45)";
  const svgBoxBg = isLight ? "#f5f3ee" : "rgba(255,255,255,0.03)";
  const svgMuted = isLight ? "#4c4f57" : "#a8a69e";
  const svgSubInk = isLight ? "#2f3136" : "#dcdad2";

  const selectPhase = (idx: number) => {
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 500);
    lastIdxRef.current = idx;
    setPhaseIdx(idx);
    const tr = triggerRef.current;
    if (tr && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const stopFraction = idx === 0 ? 0.14 : 0.78;
      const targetY = tr.start + stopFraction * (tr.end - tr.start);
      window.scrollTo({ top: targetY, behavior: "auto" });
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, stopFraction)})`;
      }
    }
  };

  useEffect(() => {
    const pinEl = pinRef.current;
    if (!pinEl) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: pinEl,
        start: "top top",
        end: "+=1050",
        pin: true,
        scrub: 0.45,
        onUpdate: (self) => {
          if (manualLockRef.current) return;
          const p = self.progress;
          const nextIdx = p < 0.5 ? 0 : 1;
          if (nextIdx !== lastIdxRef.current) {
            lastIdxRef.current = nextIdx;
            setPhaseIdx(nextIdx);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, p)})`;
          }
        },
      });
      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="offensive-engine"
      ref={sectionRef}
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] items-center py-20 lg:py-24"
      >
        <SectionBackdrop theme="indigo" texture="dot-dark" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
                  How We Perform AAS
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Real offensive pressure—safely sandboxed, AI-amplified.
                </h2>
              </div>

              <div className="relative flex gap-4 pt-2">
                <div
                  aria-hidden="true"
                  className="hidden w-[2px] shrink-0 overflow-hidden rounded-full bg-white/10 lg:block"
                >
                  <div
                    ref={progressBarRef}
                    style={{ transform: "scaleY(0.18)", transformOrigin: "top" }}
                    className="h-full w-full rounded-full bg-[#f3d587]"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  {AAS_OFFENSIVE_PHASES.map((phase, idx) => {
                    const selected = idx === phaseIdx;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectPhase(idx)}
                        className={`w-full rounded-xl border p-5 text-left transition ${
                          selected
                            ? "border-amber-300/45 bg-[#151513]"
                            : "border-white/10 bg-[#111216] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${
                              selected ? "text-[#f3d587]" : "text-[#a8a69e]"
                            }`}
                          >
                            {phase.tag}
                          </span>
                          <span className="font-mono text-[11px] text-[#b5b2a8]">
                            {phase.badge}
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-lg font-semibold text-white">
                          {phase.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Animated Digital-Twin / Frontier AI Branch Visual */}
            <div className="lg:col-span-7">
              <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8 lg:min-h-[27rem]">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0.25, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                      {phaseIdx === 0 ? (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Cpu className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{current.label}</span>
                    </span>
                    <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 font-mono text-[11px] text-[#f3d587]">
                      {current.badge}
                    </span>
                  </div>

                  {/* Animated Architecture Diagram per Stage */}
                  <div className="my-6">
                    {phaseIdx === 0 ? (
                      <svg viewBox="0 0 540 160" className="h-auto w-full" role="img" aria-label="Isolated Digital-Twin Sandbox alongside protected production stack">
                        {/* Production Box */}
                        <rect x="20" y="28" width="190" height="104" rx="10" fill={svgBoxBg} stroke={svgSafeStroke} />
                        <text x="115" y="64" textAnchor="middle" fill={svgSafe} fontSize="11" fontFamily="monospace" fontWeight="600">
                          LIVE PRODUCTION
                        </text>
                        <text x="115" y="88" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="600">
                          Customer Data Safe
                        </text>
                        <text x="115" y="108" textAnchor="middle" fill={svgMuted} fontSize="10" fontFamily="monospace">
                          0% Mutation · Guarded Probes
                        </text>

                        {/* Isolation Wall */}
                        <line x1="270" y1="16" x2="270" y2="144" stroke={svgAccent} strokeWidth="2" strokeDasharray="5 5" />
                        <text x="270" y="12" textAnchor="middle" fill={svgAccent} fontSize="9.5" fontFamily="monospace">
                          ISOLATION WALL
                        </text>

                        {/* Sandbox Box */}
                        <rect x="330" y="28" width="190" height="104" rx="10" fill={isLight ? "#fffdf5" : "rgba(243,213,135,0.08)"} stroke={svgAccent} />
                        <text x="425" y="64" textAnchor="middle" fill={svgAccent} fontSize="11" fontFamily="monospace" fontWeight="600">
                          DIGITAL-TWIN SANDBOX
                        </text>
                        <text x="425" y="88" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="600">
                          Full Attack Harness
                        </text>
                        <text x="425" y="108" textAnchor="middle" fill={svgSubInk} fontSize="10" fontFamily="monospace">
                          Real Exploits · Zero Downtime
                        </text>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 540 160" className="h-auto w-full" role="img" aria-label="Frontier AI Attack Planner radiating payloads across 4 endpoints">
                        <rect x="18" y="46" width="150" height="68" rx="10" fill={isLight ? "#fffdf5" : "rgba(243,213,135,0.12)"} stroke={svgAccent} />
                        <text x="93" y="76" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
                          Frontier AI Engine
                        </text>
                        <text x="93" y="96" textAnchor="middle" fill={svgAccent} fontSize="10" fontFamily="monospace">
                          Adaptive Synthesis
                        </text>
                        {[
                          { y: 24, label: "Payload Mutate" },
                          { y: 62, label: "Role Escalation" },
                          { y: 100, label: "Race Synthesis" },
                          { y: 138, label: "Prompt Fuzz" },
                        ].map((branch, bIdx) => (
                          <g key={branch.label}>
                            <motion.path
                              d={`M 168 80 C 240 80, 250 ${branch.y}, 330 ${branch.y}`}
                              fill="none"
                              stroke={svgAccent}
                              strokeWidth="1.6"
                              strokeDasharray="6 4"
                              animate={{ strokeDashoffset: [20, 0] }}
                              transition={{ duration: 1.1 + bIdx * 0.15, repeat: Infinity, ease: "linear" }}
                            />
                            <rect x="330" y={branch.y - 14} width="185" height="28" rx="6" fill={svgBoxBg} stroke={isLight ? "rgba(18,19,22,0.16)" : "rgba(255,255,255,0.16)"} />
                            <text x="422" y={branch.y + 4} textAnchor="middle" fill="currentColor" fontSize="11.5" fontFamily="monospace">
                              {branch.label}
                            </text>
                          </g>
                        ))}
                      </svg>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">
                    {current.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.68] text-[#dcdad2] sm:text-base">
                    {current.summary}
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 24-Hour Continuous Stress Oscilloscope (#continuous-24h-assault) ---------- */
export function AasContinuous24hSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [windowIdx, setWindowIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [inView, setInView] = useState(false);
  const isLight = useTheme() === "light";

  const activeWindow = AAS_STRESS_WINDOWS[windowIdx] ?? AAS_STRESS_WINDOWS[0];
  const cursorX = 80 + windowIdx * 170;
  const waveStroke = isLight ? "#9a6b16" : "#f3d587";
  const waveAxis = isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.12)";
  const waveMuted = isLight ? "#4c4f57" : "#a8a69e";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoPlay || !inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = window.setInterval(() => {
      setWindowIdx((prev) => (prev + 1) % AAS_STRESS_WINDOWS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoPlay, inView]);

  return (
    <section
      id="continuous-24h-assault"
      ref={sectionRef}
      className="chapter-violet relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <SectionBackdrop theme="violet" texture="rings" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              24-Hour Live Stress Cycle
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              24 hours of uninterrupted adversarial testing.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            aria-label={autoPlay ? "Pause 24-hour cycle auto-play" : "Play 24-hour cycle auto-play"}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-white/15 bg-white/[0.05] px-3.5 py-2 font-mono text-xs text-[#dcdad2] transition hover:border-white/30 hover:text-white lg:self-end"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause Timeline</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play Timeline</span>
              </>
            )}
          </button>
        </ScrollReveal>

        {/* Interactive 24h Stress Oscilloscope Visual */}
        <div className="liquid-glass-card mt-10 rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-8">
          <svg viewBox="0 0 680 155" className="h-auto w-full" role="img" aria-label="24-hour adversarial stress telemetry waveform across 00h to 24h">
            <line x1="30" y1="125" x2="650" y2="125" stroke={waveAxis} strokeWidth="1" />
            <path
              d="M 30 112 C 60 80, 90 66, 130 84 C 175 104, 210 42, 260 54 C 310 66, 360 22, 420 34 C 480 46, 535 30, 590 48 L 650 76"
              fill="none"
              stroke={waveStroke}
              strokeWidth="2.5"
            />
            <motion.line
              y1="14"
              y2="132"
              stroke={waveStroke}
              strokeWidth="1.5"
              strokeDasharray="4 3"
              animate={{ x1: cursorX, x2: cursorX }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
            {AAS_STRESS_WINDOWS.map((win, idx) => {
              const px = 80 + idx * 170;
              const py = [78, 56, 34, 48][idx] ?? 60;
              const active = idx === windowIdx;
              return (
                <g key={win.id}>
                  <circle cx={px} cy={py} r={active ? 6.5 : 4} fill={active ? waveStroke : waveMuted} />
                  <text x={px} y="146" textAnchor="middle" fill={active ? waveStroke : waveMuted} fontSize="11" fontFamily="monospace">
                    {win.hours}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* 4 Window Selectors */}
          <div role="tablist" aria-label="24-hour stress windows" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AAS_STRESS_WINDOWS.map((win, idx) => {
              const selected = idx === windowIdx;
              return (
                <button
                  key={win.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setAutoPlay(false);
                    setWindowIdx(idx);
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/10 bg-[#0b0c0f]/80 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className={selected ? "text-[#f3d587]" : "text-[#a8a69e]"}>{win.hours}</span>
                    <Clock className={`h-3.5 w-3.5 ${selected ? "text-[#f3d587]" : "text-[#a8a69e]"}`} aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 font-display text-base font-semibold text-white">{win.stage}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-white">{activeWindow.headline}</h3>
              <p className="mt-1 text-sm text-[#dcdad2]">{activeWindow.detail}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeWindow.findings.map((f) => (
                <span key={f} className="rounded-md border border-white/12 bg-[#0b0c0f]/80 px-3 py-1.5 font-mono text-xs text-[#f2f0e8]">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Decoding Bottlenecks & Loopholes (#vulnerability-decoding — Interactive Trace Decryptor) ---------- */
export function AasDecodingSection() {
  const [traceIdx, setTraceIdx] = useState(0);
  const [showFix, setShowFix] = useState(false);
  const trace = AAS_DECODED_TRACES[traceIdx] ?? AAS_DECODED_TRACES[0];

  return (
    <section
      id="vulnerability-decoding"
      className="chapter-slate relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              Vulnerability Decoding
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Decoding bottlenecks, loopholes, and exact code lines.
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.7] text-[#dcdad2]">
            Zero alert noise. Every exploit chain maps cleanly to the exact file, assumption, and fix.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div role="tablist" aria-label="Decoded vulnerability traces" className="space-y-3 lg:col-span-5">
            {AAS_DECODED_TRACES.map((item, idx) => {
              const selected = idx === traceIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setTraceIdx(idx);
                    setShowFix(false);
                  }}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/10 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#f3d587]">{item.endpoint}</span>
                    <span className="rounded border border-[#dca59e]/35 bg-[#9c4a42]/18 px-2 py-0.5 text-[11px] text-[#f0d3cf]">
                      {item.severity}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-semibold text-white">{item.title}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                  Call-Graph · {trace.endpoint}
                </span>
                <button
                  type="button"
                  onClick={() => setShowFix((s) => !s)}
                  className={`rounded-md border px-3 py-1 font-mono text-xs font-medium transition ${
                    showFix
                      ? "border-amber-300/50 bg-amber-300/15 text-[#f3d587]"
                      : "border-white/15 bg-white/[0.04] text-[#dcdad2] hover:border-white/30"
                  }`}
                >
                  {showFix ? "Fix Sealed" : "Reveal Patch"}
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {trace.hops.map((hop, idx) => (
                  <div
                    key={hop.module}
                    className={`flex flex-col justify-between gap-2 rounded-lg border p-4 transition sm:flex-row sm:items-center ${
                      showFix && idx > 0
                        ? "border-amber-300/35 bg-amber-300/8"
                        : "border-white/10 bg-[#0b0c0f]/80"
                    }`}
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#f3d587]">
                        {hop.module}
                      </span>
                      <p className="mt-1 text-sm text-[#ebe9e2]">{hop.flaw}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#a8a69e]">{hop.fileRef}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4 text-sm">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#f3d587]">
                  Sealed Fix:{" "}
                </span>
                <span className="text-[#f2f0e8]">{trace.fix}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Sticky Layered Futureproof Shield (#futureproof-hardening) ---------- */
export function AasHardeningStackSection() {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <section
      id="futureproof-hardening"
      className="chapter-indigo relative scroll-mt-16 overflow-x-clip py-24 sm:py-28"
    >
      <SectionBackdrop theme="indigo" texture="grid-dark" />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
            Futureproof Security Injection
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Encrypted &amp; hardened in real time inside your app.
          </h2>
          <p className="mt-3 text-base leading-[1.7] text-[#dcdad2]">
            Four stacked cryptographic and runtime locks engineered to hold as AI keeps advancing.
          </p>
        </ScrollReveal>

        <StickyStack className="mt-12 pb-6">
          {AAS_HARDENING_LAYERS.map((layer, idx) => {
            const selected = idx === activeLayer;
            return (
              <StickyStackCard key={layer.id} index={idx} total={AAS_HARDENING_LAYERS.length}>
                <InteractiveCard
                  delay={idx * 0.04}
                  ariaPressed={selected}
                  onClick={() => setActiveLayer(idx)}
                  className={`rounded-xl border p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] transition sm:p-8 ${
                    selected
                      ? "border-amber-300/45 bg-[#151513]"
                      : "border-white/12 bg-[#111216] hover:border-white/25"
                  }`}
                >
                  <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-6">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
                        {layer.scopeTag}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                        {layer.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.65] text-[#dcdad2] sm:text-base">
                        {layer.summary}
                      </p>
                      <p className="mt-4 font-mono text-xs font-medium text-[#f3d587]">
                        Guarantee: {layer.guarantee}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-[#0b0c0f]/95 p-5 lg:col-span-6">
                      <ul className="space-y-3">
                        {layer.controls.map((ctrl) => (
                          <li
                            key={ctrl}
                            className="flex items-start gap-2.5 text-sm font-medium text-[#ebe9e2]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d587]"
                              aria-hidden="true"
                            />
                            <span>{ctrl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </InteractiveCard>
              </StickyStackCard>
            );
          })}
        </StickyStack>
      </div>
    </section>
  );
}

/* ---------- Stack Coverage & Rules of Engagement (#coverage-governance) ---------- */
export function AasCoverageSection() {
  return (
    <section
      id="coverage-governance"
      className="chapter-teal relative scroll-mt-16 overflow-hidden py-24 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#f3d587] sm:text-sm">
              Stack &amp; Governance
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Production coverage under signed Rules of Engagement.
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.7] text-[#dcdad2]">
            Mutual NDA, strict target bounds, rollback safety, and zero customer-data egress.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AAS_STACK_COVERAGE.map((card, idx) => (
            <InteractiveCard
              key={card.sector}
              delay={idx * 0.05}
              className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#111216] p-6"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-white">{card.sector}</h3>
                <p className="mt-2.5 text-sm leading-[1.6] text-[#dcdad2]">{card.scope}</p>
              </div>
              <p className="mt-5 border-t border-white/10 pt-3.5 font-mono text-xs text-[#a8a69e]">
                {card.stack}
              </p>
            </InteractiveCard>
          ))}
        </div>
      </div>
    </section>
  );
}
