"use client";

import type { ReactNode } from "react";
import { AasOpticalViewport } from "@/components/AasOpticalViewport";

function OpticalStageCard({
  title,
  status,
  heightClass,
  children,
}: {
  title: string;
  status: ReactNode;
  heightClass: string;
  children: ReactNode;
}) {
  return (
    <div className="aas-3d-stage overflow-hidden rounded-2xl border border-white/10 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.82)]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-1">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          {title}
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">{status}</span>
      </div>
      <div className={`w-full ${heightClass}`}>{children}</div>
    </div>
  );
}

/* ---------- 1. Why It Matters: Single-Frame 3D Volumetric Escalation Chart ---------- */
export function LiveEscalationChart() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-900/10 bg-white shadow-[0_22px_52px_-28px_rgba(18,19,22,0.16)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/8 px-5 py-3.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b16]">
          Live Risk Telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7f2a23]">
          <span className="h-2 w-2 rounded-full bg-[#9a3412] animate-pulse" aria-hidden="true" />
          <span>AI Offense vs. Static Defense</span>
        </span>
      </div>

      <div className="h-[255px] w-full px-1 pb-2 sm:h-[280px] sm:px-3">
        <AasOpticalViewport
          kind="escalation"
          ariaLabel="3D volumetric telemetry comparing surging AI attack capability against static defense ceiling"
          buttonTone="light"
        />
      </div>
    </div>
  );
}

/* ---------- 2. What Is AAS: Flush Borderless 3D Injection Topology ---------- */
export function AasInjectionFlowGraph() {
  return (
    <OpticalStageCard
      title="AAS Injection Topology"
      status="Continuous Loop"
      heightClass="h-[275px] sm:h-[310px]"
    >
      <AasOpticalViewport
        kind="injection"
        ariaLabel="3D optical topology of AAS security injection from Application through AI Probing and Loophole Decoding to Encrypted Core"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 3. Compromise Vectors: Interactive 3D Threat Radar ---------- */
export function ThreatRadarChart({
  activeIndex = 0,
  onSelectIndex,
}: {
  activeIndex?: number;
  onSelectIndex?: (idx: number) => void;
}) {
  return (
    <OpticalStageCard
      title="Real-Time Attack Surface Radar"
      status="Continuous AI Probes"
      heightClass="h-[285px] sm:h-[310px]"
    >
      <AasOpticalViewport
        kind="radar"
        activeIndex={activeIndex}
        onSelectIndex={onSelectIndex}
        ariaLabel="3D five-axis attack surface radar tracking AI attack reach across API chaining, race bursts, prompt hijack, token replay, and origin drift"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 4. Sandbox & Guarded Live: Flush 3D Digital-Twin Topology ---------- */
export function SandboxTwinFlowGraph() {
  return (
    <OpticalStageCard
      title="Sandbox & Guarded Live Topology"
      status="Zero Customer Mutation"
      heightClass="h-[275px] sm:h-[310px]"
    >
      <AasOpticalViewport
        kind="sandbox"
        ariaLabel="3D optical topology isolating production traffic and guarded live checks from real attack suites inside a sandbox twin"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 5. AI Model Offense: Interactive 3D Isometric Compute Pillars ---------- */
export function AiOffenseBarChart({
  activeIndex = 0,
  onSelectIndex,
}: {
  activeIndex?: number;
  onSelectIndex?: (idx: number) => void;
}) {
  return (
    <OpticalStageCard
      title="AI Attack Compute Stream"
      status="Frontier Payloads Active"
      heightClass="h-[260px] sm:h-[290px]"
    >
      <AasOpticalViewport
        kind="offense"
        activeIndex={activeIndex}
        onSelectIndex={onSelectIndex}
        ariaLabel="3D isometric bar comparison of adaptive AI offensive depth versus static scanners across API logic, auth flows, concurrency, and LLM prompts"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 6. 24-Hour Live Assault: Edge-to-Edge 3D 24h Stress Chart ---------- */
export function Continuous24hStreamChart() {
  return (
    <OpticalStageCard
      title="24-Hour Stress Telemetry"
      status={
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#f3d587] animate-pulse" aria-hidden="true" />
          <span>Continuous Live Stress</span>
        </span>
      }
      heightClass="h-[260px] sm:h-[290px]"
    >
      <AasOpticalViewport
        kind="stress24h"
        ariaLabel="3D volumetric telemetry chart tracking adversarial concurrency and edge state probes across a 24-hour stress cycle"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 7. Decoding Vulnerabilities: Flush 3D Exploit Trace Topology ---------- */
export function DecodedCallFlowGraph({ traceIndex }: { traceIndex: number }) {
  return (
    <OpticalStageCard
      title="Live Exploit Trace Graph"
      status="Root-Cause Isolation"
      heightClass="h-[250px] sm:h-[280px]"
    >
      <AasOpticalViewport
        kind="trace"
        activeIndex={traceIndex}
        ariaLabel="3D exploit trace visualization isolating exact request path, unlocked loophole, and sealed remediation fix"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}

/* ---------- 8. Futureproof Security: Flush 3D Fortification Curve ---------- */
export function HardeningResilienceChart() {
  return (
    <OpticalStageCard
      title="Futureproof Fortification Curve"
      status="Real-Time Product Strength"
      heightClass="h-[250px] sm:h-[275px]"
    >
      <AasOpticalViewport
        kind="hardening"
        ariaLabel="3D volumetric defense curve showing protection climbing from Baseline through Encrypted and Logic Locked to AI-Proof while exploit surface drops"
        buttonTone="dark"
      />
    </OpticalStageCard>
  );
}
