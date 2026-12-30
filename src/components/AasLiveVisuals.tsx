"use client";

import { AasOpticalViewport } from "@/components/AasOpticalViewport";

/* ---------- 1. Why It Matters: 3D Extruded Dual-Ribbon Escalation Chart ---------- */
export function LiveEscalationChart() {
  return (
    <div className="rounded-xl border border-stone-900/12 bg-white p-5 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
          Live Risk Telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7f2a23]">
          <span className="h-2 w-2 rounded-full bg-[#9a3412] animate-pulse" aria-hidden="true" />
          <span>AI Offense vs. Static Defense</span>
        </span>
      </div>

      <div className="h-[230px] w-full">
        <AasOpticalViewport
          kind="escalation"
          ariaLabel="3D volumetric telemetry comparing surging AI attack capability against static defense ceiling"
          buttonTone="light"
        />
      </div>
    </div>
  );
}

/* ---------- 2. What Is AAS: 3D Optical Injection Topology ---------- */
export function AasInjectionFlowGraph() {
  return (
    <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          AAS Injection Topology
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Continuous Loop</span>
      </div>
      <div className="aas-3d-stage h-[260px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="injection"
          ariaLabel="3D optical topology of AAS security injection from Application through AI Probing and Loophole Decoding to Encrypted Core"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 3. Compromise Vectors: 3D Volumetric Pentagon Threat Radar ---------- */
export function ThreatRadarChart({ activeIndex = 0 }: { activeIndex?: number }) {
  return (
    <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Real-Time Attack Surface Radar
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Continuous AI Probes</span>
      </div>
      <div className="aas-3d-stage h-[270px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="radar"
          activeIndex={activeIndex}
          ariaLabel="3D five-axis attack surface radar tracking AI attack reach across API chaining, race bursts, prompt hijack, token replay, and origin drift"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 4. Sandbox & Guarded Live: 3D Digital-Twin Containment Topology ---------- */
export function SandboxTwinFlowGraph() {
  return (
    <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Sandbox &amp; Guarded Live Topology
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Zero Customer Mutation</span>
      </div>
      <div className="aas-3d-stage h-[260px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="sandbox"
          ariaLabel="3D optical topology isolating production traffic and guarded live checks from real attack suites inside a sandbox twin"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 5. AI Model Offense: 3D Isometric Extruded Compute Pillars ---------- */
export function AiOffenseBarChart({ activeIndex = 0 }: { activeIndex?: number }) {
  return (
    <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          AI Attack Compute Stream
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Frontier Payloads Active</span>
      </div>
      <div className="aas-3d-stage h-[240px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="offense"
          activeIndex={activeIndex}
          ariaLabel="3D isometric bar comparison of adaptive AI offensive depth versus static scanners across API logic, auth flows, concurrency, and LLM prompts"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 6. 24-Hour Live Assault: 3D Extruded 24h Stress Telemetry Chart ---------- */
export function Continuous24hStreamChart() {
  return (
    <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          24-Hour Stress Telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#c8c5bc]">
          <span className="h-2 w-2 rounded-full bg-[#f3d587] animate-pulse" aria-hidden="true" />
          <span>Continuous Live Stress</span>
        </span>
      </div>
      <div className="aas-3d-stage h-[245px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="stress24h"
          ariaLabel="3D volumetric telemetry chart tracking adversarial concurrency and edge state probes across a 24-hour stress cycle"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 7. Decoding Vulnerabilities: 3D Live Exploit Trace Topology ---------- */
export function DecodedCallFlowGraph({ traceIndex }: { traceIndex: number }) {
  return (
    <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Live Exploit Trace Graph
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Root-Cause Isolation</span>
      </div>
      <div className="aas-3d-stage h-[230px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="trace"
          activeIndex={traceIndex}
          ariaLabel="3D exploit trace visualization isolating exact request path, unlocked loophole, and sealed remediation fix"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}

/* ---------- 8. Futureproof Security: 3D Extruded Fortification Curve ---------- */
export function HardeningResilienceChart() {
  return (
    <div className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Futureproof Fortification Curve
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Real-Time Product Strength</span>
      </div>
      <div className="aas-3d-stage h-[230px] w-full rounded-lg border border-white/10">
        <AasOpticalViewport
          kind="hardening"
          ariaLabel="3D volumetric defense curve showing protection climbing from Baseline through Encrypted and Logic Locked to AI-Proof while exploit surface drops"
          buttonTone="dark"
        />
      </div>
    </div>
  );
}
