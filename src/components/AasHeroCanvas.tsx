"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export type LatticeMode = "hardened" | "legacy";

interface Probe {
  angle: number;
  progress: number;
  speed: number;
  stopRing: number;
  breached: boolean;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  blocked: boolean;
}

const RING_LABELS = ["EDGE", "API / AUTH", "LOGIC", "CORE"] as const;

/**
 * Adversarial Defense Lattice:
 * Real-time 2D geometric security simulation contrasting Legacy Perimeter WAFs
 * (where probes bypass outer checks into core logic) against AAS Hardening
 * (where multi-step probes are intercepted, encrypted, and neutralized).
 */
export function AasHeroCanvas({
  mode,
  onModeChange,
}: {
  mode: LatticeMode;
  onModeChange: (next: LatticeMode) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const [paused, setPaused] = useState(false);
  const modeRef = useRef<LatticeMode>(mode);
  const themeRef = useRef(theme);
  const pausedRef = useRef(paused);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let inView = true;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const probes: Probe[] = Array.from({ length: 14 }, (_, i) => ({
      angle: (i / 14) * Math.PI * 2 + (i % 2) * 0.14,
      progress: ((i * 0.19) % 1) * 0.95,
      speed: 0.0032 + (i % 4) * 0.00055,
      stopRing: i % 3 === 0 ? 0.56 : 0.36,
      breached: false,
    }));
    const ripples: Ripple[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    let tick = 0;

    const drawFrame = (advance: boolean) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      const isLight = themeRef.current === "light";
      const isHardened = modeRef.current === "hardened";

      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.y += (pointer.targetY - pointer.y) * 0.08;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + pointer.x * 10;
      const cy = h * 0.48 + pointer.y * 8;
      const maxR = Math.min(w, h) * 0.43;

      const ringColor = isLight ? "rgba(18, 22, 34, 0.14)" : "rgba(255, 255, 255, 0.10)";
      const accentRing = isHardened
        ? isLight
          ? "rgba(0, 22, 210, 0.34)"
          : "rgba(243, 213, 135, 0.38)"
        : isLight
          ? "rgba(180, 35, 24, 0.32)"
          : "rgba(229, 115, 115, 0.32)";
      const coreFill = isHardened
        ? isLight
          ? "#0016d2"
          : "#f3d587"
        : isLight
          ? "#b42318"
          : "#e57373";
      const labelColor = isLight ? "rgba(16, 21, 38, 0.62)" : "rgba(235, 233, 226, 0.58)";

      // Subtle cross-axis & orbital grid
      ctx.strokeStyle = isLight ? "rgba(16, 21, 38, 0.06)" : "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tick * 0.0006;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (maxR * 0.2), cy + Math.sin(a) * (maxR * 0.2));
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.stroke();
      }

      // 4 Concentric Containment Rings (Octagonal lattice)
      const ratios = [0.98, 0.72, 0.48, 0.24];
      ratios.forEach((ratio, idx) => {
        const r = maxR * ratio;
        const spin = tick * 0.0012 * (idx % 2 === 0 ? 1 : -1) * (isHardened ? 1 : 0.4);
        ctx.beginPath();
        const sides = 8;
        for (let s = 0; s <= sides; s++) {
          const theta = (s / sides) * Math.PI * 2 + spin;
          const px = cx + Math.cos(theta) * r;
          const py = cy + Math.sin(theta) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = idx === 2 || idx === 3 ? accentRing : ringColor;
        ctx.lineWidth = idx === 2 ? 1.4 : 1;
        ctx.stroke();

        // Lattice vertex nodes on Ring 2 & 3
        if (idx === 1 || idx === 2) {
          for (let s = 0; s < sides; s++) {
            const theta = (s / sides) * Math.PI * 2 + spin;
            const px = cx + Math.cos(theta) * r;
            const py = cy + Math.sin(theta) * r;
            ctx.beginPath();
            ctx.arc(px, py, idx === 2 ? 2.8 : 2, 0, Math.PI * 2);
            ctx.fillStyle = idx === 2 ? coreFill : isLight ? "#475467" : "#94a3b8";
            ctx.fill();
          }
        }

        // Minimal ring label at top-right cardinal
        ctx.fillStyle = labelColor;
        ctx.font = "500 9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText(RING_LABELS[idx], cx + 6, cy - r + 11);
      });

      // Inner Encrypted Core 4-Square Emblem
      const box = Math.max(9, maxR * 0.068);
      const gap = box * 0.22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = coreFill;
      ctx.fillRect(-box - gap * 0.5, -box - gap * 0.5, box, box);
      ctx.fillRect(-box - gap * 0.5, gap * 0.5, box, box);
      ctx.fillRect(gap * 0.5, gap * 0.5, box, box);
      ctx.save();
      ctx.translate(box * 0.65 + gap * 0.5, -box * 0.65 - gap * 0.5);
      ctx.rotate(isHardened ? 0.44 : 0.72 + Math.sin(tick * 0.05) * 0.08);
      ctx.fillRect(-box * 0.5, -box * 0.5, box, box);
      ctx.restore();
      ctx.restore();

      // Adversarial Probes
      probes.forEach((probe) => {
        if (advance) {
          probe.progress += probe.speed;
          const shieldStop = isHardened ? probe.stopRing : 0.08;
          if (!probe.breached && probe.progress >= 1 - shieldStop) {
            probe.breached = true;
            const rAtStop = maxR * (1 - probe.progress);
            ripples.push({
              x: cx + Math.cos(probe.angle) * rAtStop,
              y: cy + Math.sin(probe.angle) * rAtStop,
              radius: 3,
              alpha: 0.85,
              blocked: isHardened,
            });
          }
          if (probe.progress >= 1 - shieldStop + 0.08) {
            probe.progress = 0;
            probe.breached = false;
            probe.angle += 0.37;
          }
        }

        const rOuter = maxR * 1.05;
        const rHead = maxR * Math.max(0.06, 1 - probe.progress);
        const rTail = Math.min(rOuter, rHead + maxR * 0.16);
        const hx = cx + Math.cos(probe.angle) * rHead;
        const hy = cy + Math.sin(probe.angle) * rHead;
        const tx = cx + Math.cos(probe.angle) * rTail;
        const ty = cy + Math.sin(probe.angle) * rTail;

        const probeColor = isHardened
          ? isLight
            ? "rgba(154, 107, 22, 0.9)"
            : "rgba(243, 213, 135, 0.92)"
          : isLight
            ? "rgba(180, 35, 24, 0.92)"
            : "rgba(248, 113, 113, 0.92)";

        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, probeColor);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = probeColor;
        ctx.fill();
      });

      // Shield containment ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (advance) {
          rp.radius += 0.65;
          rp.alpha *= 0.92;
        }
        if (rp.alpha < 0.04) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.blocked
          ? isLight
            ? `rgba(0, 22, 210, ${rp.alpha.toFixed(2)})`
            : `rgba(243, 213, 135, ${rp.alpha.toFixed(2)})`
          : `rgba(239, 68, 68, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    };

    const renderLoop = () => {
      if (inView && !pausedRef.current && !reduceMotion) {
        tick += 1;
        drawFrame(true);
      } else {
        drawFrame(false);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };
    drawFrame(false);
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="liquid-glass-card relative overflow-hidden rounded-xl border border-white/12 bg-[#0d0e13]/92 p-4 sm:p-5">
      {/* Top Bar: Legacy vs AAS Hardened Interactive Mode Toggle */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div
          role="tablist"
          aria-label="Security posture simulation"
          className="inline-flex rounded-lg border border-white/10 bg-white/[0.04] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "legacy"}
            onClick={() => onModeChange("legacy")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] font-medium transition ${
              mode === "legacy"
                ? "bg-[#9c4a42]/25 text-[#f2dbd7] ring-1 ring-[#dca59e]/35"
                : "text-[#a8a69e] hover:text-white"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Legacy WAF</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "hardened"}
            onClick={() => onModeChange("hardened")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] font-medium transition ${
              mode === "hardened"
                ? "preserve-light bg-white text-[#050508]"
                : "text-[#a8a69e] hover:text-white"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AAS Hardened</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play lattice simulation" : "Pause lattice simulation"}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-[#c8c5bc] transition hover:border-white/25 hover:text-white"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>

      {/* Lattice Canvas */}
      <div className="relative h-[19rem] w-full sm:h-[22.5rem]">
        <canvas
          ref={canvasRef}
          aria-label={
            mode === "hardened"
              ? "Interactive Adversarial Defense Lattice showing AI probes neutralized inside containment rings"
              : "Legacy WAF posture showing chained logic probes reaching the unprotected core"
          }
          className="block h-full w-full cursor-crosshair"
        />
      </div>

      {/* Live Posture Readout Footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-[11px]">
        <span className={mode === "hardened" ? "text-[#f3d587]" : "text-[#e5b3ac]"}>
          {mode === "hardened"
            ? "LOGIC LOCKS ENGAGED · PROBES INTERCEPTED BEFORE CORE"
            : "PERIMETER ONLY · MULTI-STEP LOGIC REACHES CORE"}
        </span>
        <span className="text-[#a8a69e]">4-RING TELEMETRY</span>
      </div>
    </div>
  );
}
