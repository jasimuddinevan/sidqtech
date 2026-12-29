"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Background,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTheme } from "@/components/ThemeProvider";

const emptySubscribe = () => () => {};

function useIsClientMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function useInViewPaused(ref: React.RefObject<HTMLDivElement | null>) {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}

/* ---------- 1. Why It Matters: Live Real-Time Escalation Chart (Recharts) ---------- */
export function LiveEscalationChart() {
  const mounted = useIsClientMounted();
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInViewPaused(boxRef);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1300);
    return () => window.clearInterval(id);
  }, [inView]);

  const data = Array.from({ length: 8 }, (_, i) => {
    const t = tick + i;
    const wave = Math.sin(t * 0.65) * 6;
    const aiCapability = Math.min(98, Math.round(28 + i * 9 + wave));
    const standardDefense = Math.round(32 + Math.cos(t * 0.4) * 2.5);
    return {
      step: `T+${i * 3}m`,
      aiCapability,
      standardDefense,
    };
  });

  return (
    <div
      ref={boxRef}
      className="rounded-xl border border-stone-900/12 bg-white p-5 shadow-[0_18px_40px_-28px_rgba(18,19,22,0.16)] sm:p-6"
    >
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
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="aiSurgeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9a3412" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#9a3412" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(18,19,22,0.08)" />
              <XAxis dataKey="step" tick={{ fill: "#5a5c62", fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "#5a5c62", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "rgba(18,19,22,0.14)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#0d0e11",
                }}
              />
              <Area
                type="monotone"
                dataKey="aiCapability"
                name="AI Attack Capability"
                stroke="#9a3412"
                strokeWidth={2.6}
                fill="url(#aiSurgeGrad)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="standardDefense"
                name="Standard Architecture Ceiling"
                stroke="#5a5c62"
                strokeWidth={2}
                strokeDasharray="5 4"
                fill="transparent"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. React Flow Helper for Real-Time Topology Diagrams ---------- */
function FlowGraphCard({
  title,
  statusLabel,
  nodes,
  edges,
  heightClass = "h-[260px]",
}: {
  title: string;
  statusLabel: string;
  nodes: Node[];
  edges: Edge[];
  heightClass?: string;
}) {
  const mounted = useIsClientMounted();
  const isLight = useTheme() === "light";

  const themedNodes = nodes.map((n) => ({
    ...n,
    style: {
      background: isLight ? "#f5f3ee" : "#15161b",
      color: isLight ? "#0d0e11" : "#faf9f6",
      border: isLight
        ? "1px solid rgba(18,19,22,0.18)"
        : "1px solid rgba(243,213,135,0.35)",
      borderRadius: "10px",
      padding: "10px 14px",
      fontSize: "12.5px",
      fontWeight: 600,
      boxShadow: isLight
        ? "0 8px 20px -12px rgba(18,19,22,0.18)"
        : "0 10px 24px -12px rgba(0,0,0,0.7)",
      ...(n.style ?? {}),
    },
  }));

  const edgeColor = isLight ? "#9a6b16" : "#f3d587";
  const themedEdges = edges.map((e) => ({
    type: "smoothstep",
    ...e,
    animated: true,
    labelShowBg: true,
    labelBgPadding: [8, 4] as [number, number],
    labelBgBorderRadius: 5,
    style: { stroke: edgeColor, strokeWidth: 2, ...(e.style ?? {}) },
    markerEnd: { type: MarkerType.ArrowClosed, color: edgeColor },
    labelStyle: {
      fill: isLight ? "#0d0e11" : "#f3d587",
      fontSize: 11,
      fontWeight: 600,
      fontFamily: "monospace",
    },
    labelBgStyle: {
      fill: isLight ? "#ffffff" : "#111216",
      stroke: isLight ? "rgba(18,19,22,0.12)" : "rgba(243,213,135,0.28)",
      strokeWidth: 1,
      fillOpacity: 1,
    },
  }));

  return (
    <div className="liquid-glass-card overflow-hidden rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          {title}
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">{statusLabel}</span>
      </div>
      <div className={`${heightClass} w-full rounded-lg border border-white/10 bg-[#0b0c0f]/80`}>
        {mounted && (
          <ReactFlow
            nodes={themedNodes}
            edges={themedEdges}
            fitView
            fitViewOptions={{ padding: 0.22 }}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            zoomOnScroll={false}
            zoomOnPinch={false}
            panOnDrag={false}
            preventScrolling={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              gap={20}
              size={1}
              color={isLight ? "rgba(18,19,22,0.08)" : "rgba(255,255,255,0.07)"}
            />
          </ReactFlow>
        )}
      </div>
    </div>
  );
}

export function AasInjectionFlowGraph() {
  const nodes: Node[] = [
    { id: "app", position: { x: 0, y: 62 }, data: { label: "Your Application" } },
    { id: "aas", position: { x: 260, y: 6 }, data: { label: "AI Stress Probing" } },
    { id: "decode", position: { x: 260, y: 118 }, data: { label: "Loophole Decoding" } },
    { id: "shield", position: { x: 540, y: 62 }, data: { label: "Encrypted AI-Proof Core" } },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "app", target: "aas", label: "24h Test" },
    { id: "e2", source: "app", target: "decode", label: "Trace" },
    { id: "e3", source: "aas", target: "shield", label: "Hardened" },
    { id: "e4", source: "decode", target: "shield", label: "Encrypted" },
  ];

  return (
    <FlowGraphCard
      title="AAS Injection Topology"
      statusLabel="Continuous Loop"
      nodes={nodes}
      edges={edges}
    />
  );
}

export function SandboxTwinFlowGraph() {
  const nodes: Node[] = [
    { id: "prod", position: { x: 0, y: 8 }, data: { label: "Production App (Untouched)" } },
    { id: "wall", position: { x: 0, y: 116 }, data: { label: "Guarded Live Telemetry" } },
    { id: "twin", position: { x: 310, y: 62 }, data: { label: "Isolated Sandbox Twin" } },
    { id: "probe", position: { x: 600, y: 62 }, data: { label: "Real Attack Suite" } },
  ];
  const edges: Edge[] = [
    { id: "s1", source: "prod", target: "twin", label: "Safe Mirror" },
    { id: "s2", source: "wall", target: "twin", label: "Circuit Lock" },
    { id: "s3", source: "probe", target: "twin", label: "Zero Harm" },
  ];

  return (
    <FlowGraphCard
      title="Sandbox & Guarded Live Topology"
      statusLabel="Zero Customer Mutation"
      nodes={nodes}
      edges={edges}
    />
  );
}

export function DecodedCallFlowGraph({ traceIndex }: { traceIndex: number }) {
  const configs: readonly { endpoint: string; flaw: string; lock: string }[] = [
    {
      endpoint: "POST /reports/export",
      flaw: "Trusted x-workspace-id",
      lock: "Tenant Query Guard",
    },
    {
      endpoint: "POST /billing/redeem",
      flaw: "2.4ms Non-Lock Read",
      lock: "Atomic DB Lock",
    },
    {
      endpoint: "POST /assistant/respond",
      flaw: "Flat Prompt Privilege",
      lock: "Isolated Tool Scope",
    },
  ];
  const cfg = configs[traceIndex] ?? configs[0];

  const nodes: Node[] = [
    { id: "in", position: { x: 0, y: 55 }, data: { label: cfg.endpoint } },
    { id: "gap", position: { x: 225, y: 55 }, data: { label: cfg.flaw } },
    { id: "fix", position: { x: 445, y: 55 }, data: { label: cfg.lock } },
  ];
  const edges: Edge[] = [
    { id: "d1", source: "in", target: "gap", label: "Decoded Flaw" },
    { id: "d2", source: "gap", target: "fix", label: "Sealed Fix" },
  ];

  return (
    <FlowGraphCard
      title="Live Exploit Trace Graph"
      statusLabel="Root-Cause Isolation"
      nodes={nodes}
      edges={edges}
      heightClass="h-[230px]"
    />
  );
}

/* ---------- 3. Compromise Vectors: Real-Time Animated Threat Radar (Recharts) ---------- */
export function ThreatRadarChart() {
  const mounted = useIsClientMounted();
  const isLight = useTheme() === "light";
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInViewPaused(boxRef);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => setPulse((p) => p + 1), 1400);
    return () => window.clearInterval(id);
  }, [inView]);

  const data = [
    { vector: "API Chaining", aiPressure: 86 + ((pulse * 3) % 11), baseline: 42 },
    { vector: "Race Bursts", aiPressure: 82 + ((pulse * 5) % 13), baseline: 35 },
    { vector: "Prompt Hijack", aiPressure: 88 + ((pulse * 2) % 9), baseline: 28 },
    { vector: "Token Replay", aiPressure: 79 + ((pulse * 7) % 12), baseline: 46 },
    { vector: "Origin Drift", aiPressure: 84 + ((pulse * 4) % 10), baseline: 40 },
  ];

  const accent = isLight ? "#9a6b16" : "#f3d587";
  const danger = isLight ? "#9a3412" : "#e57373";
  const tickColor = isLight ? "#2f3136" : "#dcdad2";

  return (
    <div
      ref={boxRef}
      className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Real-Time Attack Surface Radar
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Continuous AI Probes</span>
      </div>
      <div className="h-[270px] w-full">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
              <PolarGrid stroke={isLight ? "rgba(18,19,22,0.12)" : "rgba(255,255,255,0.14)"} />
              <PolarAngleAxis dataKey="vector" tick={{ fill: tickColor, fontSize: 11.5 }} />
              <Radar
                name="AI Attack Reach"
                dataKey="aiPressure"
                stroke={danger}
                fill={danger}
                fillOpacity={0.28}
                isAnimationActive={false}
              />
              <Radar
                name="Perimeter Coverage"
                dataKey="baseline"
                stroke={accent}
                fill={accent}
                fillOpacity={0.18}
                isAnimationActive={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isLight ? "#ffffff" : "#111216",
                  borderColor: isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.14)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: isLight ? "#0d0e11" : "#faf9f6",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ---------- 4. AI Model Offense: Live Compute Throughput BarChart (Recharts) ---------- */
export function AiOffenseBarChart() {
  const mounted = useIsClientMounted();
  const isLight = useTheme() === "light";
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInViewPaused(boxRef);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => setStep((s) => s + 1), 1300);
    return () => window.clearInterval(id);
  }, [inView]);

  const data = [
    { name: "API Logic", adaptive: 68 + ((step * 7) % 24), standard: 22 },
    { name: "Auth Flow", adaptive: 74 + ((step * 5) % 20), standard: 30 },
    { name: "Concurrency", adaptive: 80 + ((step * 9) % 16), standard: 18 },
    { name: "LLM Prompts", adaptive: 71 + ((step * 6) % 23), standard: 14 },
  ];

  const barGold = isLight ? "#9a6b16" : "#f3d587";
  const barMuted = isLight ? "#cbd5e1" : "rgba(255,255,255,0.18)";
  const axisColor = isLight ? "#4c4f57" : "#a8a69e";

  return (
    <div
      ref={boxRef}
      className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          AI Attack Compute Stream
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Frontier Payloads Active</span>
      </div>
      <div className="h-[240px] w-full">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isLight ? "rgba(18,19,22,0.08)" : "rgba(255,255,255,0.08)"}
              />
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11.5 }} />
              <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isLight ? "#ffffff" : "#111216",
                  borderColor: isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.14)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: isLight ? "#0d0e11" : "#faf9f6",
                }}
              />
              <Bar dataKey="adaptive" name="AI Offensive Depth" fill={barGold} radius={[6, 6, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="standard" name="Static Scanner Depth" fill={barMuted} radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ---------- 5. 24-Hour Stress Cycle: Real-Time Streaming Telemetry AreaChart (Recharts) ---------- */
export function Continuous24hStreamChart() {
  const mounted = useIsClientMounted();
  const isLight = useTheme() === "light";
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInViewPaused(boxRef);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => t + 1), 1200);
    return () => window.clearInterval(id);
  }, [inView]);

  const data = Array.from({ length: 9 }, (_, i) => {
    const hour = i * 3;
    const wave = Math.sin((tick + i) * 0.85) * 12;
    return {
      hour: `${String(hour).padStart(2, "0")}h`,
      load: Math.round(52 + ((i * 7 + tick * 5) % 28) + wave * 0.4),
      anomalies: Math.round(28 + ((i * 11 + tick * 3) % 34)),
    };
  });

  const strokeMain = isLight ? "#9a6b16" : "#f3d587";
  const strokeSec = isLight ? "#0016d2" : "#60a5fa";
  const axisColor = isLight ? "#4c4f57" : "#a8a69e";

  return (
    <div
      ref={boxRef}
      className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          24-Hour Stress Telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#c8c5bc]">
          <span className="h-2 w-2 rounded-full bg-[#f3d587] animate-pulse" aria-hidden="true" />
          <span>Continuous Live Stress</span>
        </span>
      </div>
      <div className="h-[245px] w-full">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isLight ? "rgba(18,19,22,0.08)" : "rgba(255,255,255,0.08)"}
              />
              <XAxis dataKey="hour" tick={{ fill: axisColor, fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isLight ? "#ffffff" : "#111216",
                  borderColor: isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.14)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: isLight ? "#0d0e11" : "#faf9f6",
                }}
              />
              <Area
                type="monotone"
                dataKey="load"
                name="Adversarial Concurrency"
                stroke={strokeMain}
                strokeWidth={2.5}
                fill={strokeMain}
                fillOpacity={0.14}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="anomalies"
                name="Edge State Probes"
                stroke={strokeSec}
                strokeWidth={2}
                fill={strokeSec}
                fillOpacity={0.08}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ---------- 6. Futureproof Security: Real-Time Hardening Strength Chart (Recharts) ---------- */
export function HardeningResilienceChart() {
  const mounted = useIsClientMounted();
  const isLight = useTheme() === "light";
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInViewPaused(boxRef);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => setPulse((p) => p + 1), 1500);
    return () => window.clearInterval(id);
  }, [inView]);

  const jitter = (pulse % 3) * 0.4;
  const data = [
    { stage: "Baseline", strength: 34, risk: 78 },
    { stage: "Encrypted", strength: 72, risk: 36 },
    { stage: "Logic Locked", strength: 91, risk: 14 },
    { stage: "AI-Proof", strength: Math.round(98 + jitter), risk: 3 },
  ];

  const strongStroke = isLight ? "#0016d2" : "#60a5fa";
  const riskStroke = isLight ? "#9a3412" : "#e57373";
  const axisColor = isLight ? "#4c4f57" : "#a8a69e";

  return (
    <div
      ref={boxRef}
      className="liquid-glass-card rounded-xl border border-white/12 bg-[#111216] p-5 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
          Futureproof Fortification Curve
        </span>
        <span className="font-mono text-xs text-[#c8c5bc]">Real-Time Product Strength</span>
      </div>
      <div className="h-[230px] w-full">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isLight ? "rgba(18,19,22,0.08)" : "rgba(255,255,255,0.08)"}
              />
              <XAxis dataKey="stage" tick={{ fill: axisColor, fontSize: 11.5 }} />
              <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isLight ? "#ffffff" : "#111216",
                  borderColor: isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.14)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: isLight ? "#0d0e11" : "#faf9f6",
                }}
              />
              <Line
                type="monotone"
                dataKey="strength"
                name="AI-Proof Defense Strength"
                stroke={strongStroke}
                strokeWidth={3}
                dot={{ r: 4 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="risk"
                name="Exploit Surface"
                stroke={riskStroke}
                strokeWidth={2.2}
                strokeDasharray="4 4"
                dot={{ r: 3.5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
