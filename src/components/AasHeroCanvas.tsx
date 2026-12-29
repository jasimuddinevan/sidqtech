"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";

export type LatticeMode = "hardened" | "legacy";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  hue: "gold" | "cobalt" | "ivory";
  bokeh: boolean;
}

interface AttackStream {
  angle: number;
  elevation: number;
  progress: number;
  speed: number;
  fired: boolean;
}

interface ShieldRipple {
  x: number;
  y: number;
  z: number;
  radius: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  alpha: number;
}

function rotate3D(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return {
    x: x1,
    y: p.y * cp - z1 * sp,
    z: p.y * sp + z1 * cp,
  };
}

function project(p: Vec3, cx: number, cy: number, scale: number, camDist = 4.2) {
  const persp = camDist / Math.max(0.8, camDist - p.z);
  return {
    sx: cx + p.x * scale * persp,
    sy: cy + p.y * scale * persp,
    z: p.z,
    persp,
  };
}

/**
 * Upgraded Flagship 3D CPU Security Processor & Cosmic Attack Simulation.
 * Features directional metallic bevel gradients, 40 PCB traces with solder vias,
 * perimeter SMD capacitor banks, etched silicon die buses, a faint 3D protective
 * containment dome, drifting starfield bokeh, and slow cosmic attack interceptions.
 */
export function AasHeroCanvas({
  mode = "hardened",
}: {
  mode?: LatticeMode;
  hybrid?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const modeRef = useRef<LatticeMode>(mode);
  const themeRef = useRef(theme);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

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
    let pulseWave = 1.6;

    // 200 deep-space stars + soft foreground bokeh particles
    const stars: StarParticle[] = Array.from({ length: 200 }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 28461.1234;
      const s3 = Math.sin(i * 45.164) * 19532.8742;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const bokeh = i % 28 === 0;
      return {
        x: (r1 - 0.5) * 3.9,
        y: (r2 - 0.5) * 2.9,
        z: (r3 - 0.5) * 2.7,
        size: bokeh ? 2.6 + (i % 3) * 1.1 : 0.6 + (i % 5) * 0.32,
        alpha: bokeh ? 0.12 : 0.2 + (i % 7) * 0.085,
        twinklePhase: r1 * Math.PI * 2,
        hue: i % 8 === 0 ? "gold" : i % 5 === 0 ? "cobalt" : "ivory",
        bokeh,
      };
    });

    // 6 slow, deliberate cosmic attack streams converging on the protective dome
    const streams: AttackStream[] = Array.from({ length: 6 }, (_, i) => ({
      angle: (i / 6) * Math.PI * 2 + 0.25,
      elevation: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 3) * 0.15),
      progress: (i * 0.17) % 0.95,
      speed: 0.0026 + (i % 3) * 0.00055,
      fired: false,
    }));

    const ripples: ShieldRipple[] = [];
    const sparks: Spark[] = [];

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
    const onClick = () => {
      pulseWave = 0;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);

    const drawSlab = (
      halfW: number,
      halfD: number,
      yTop: number,
      yBot: number,
      yaw: number,
      pitch: number,
      cx: number,
      cy: number,
      scale: number,
      topFill: (pts: { sx: number; sy: number }[]) => string | CanvasGradient,
      sideFillFront: string,
      sideFillSide: string,
      strokeCol: string,
      lineWidth = 1.15
    ) => {
      const cornersTop: Vec3[] = [
        { x: -halfW, y: yTop, z: -halfD },
        { x: halfW, y: yTop, z: -halfD },
        { x: halfW, y: yTop, z: halfD },
        { x: -halfW, y: yTop, z: halfD },
      ];
      const cornersBot: Vec3[] = cornersTop.map((c) => ({ ...c, y: yBot }));
      const pT = cornersTop.map((c) => project(rotate3D(c, yaw, pitch), cx, cy, scale));
      const pB = cornersBot.map((c) => project(rotate3D(c, yaw, pitch), cx, cy, scale));

      // Depth-sorted visible side faces for clean directional shading
      const faces = [0, 1, 2, 3].map((i) => {
        const j = (i + 1) % 4;
        const avgZ = (pT[i].z + pT[j].z + pB[i].z + pB[j].z) * 0.25;
        return { i, j, avgZ };
      });
      faces.sort((a, b) => a.avgZ - b.avgZ);

      faces.forEach(({ i, j, avgZ }) => {
        if (avgZ > -0.35) {
          ctx.beginPath();
          ctx.moveTo(pT[i].sx, pT[i].sy);
          ctx.lineTo(pT[j].sx, pT[j].sy);
          ctx.lineTo(pB[j].sx, pB[j].sy);
          ctx.lineTo(pB[i].sx, pB[i].sy);
          ctx.closePath();
          ctx.fillStyle = i % 2 === 0 ? sideFillFront : sideFillSide;
          ctx.fill();
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = lineWidth * 0.8;
          ctx.stroke();
        }
      });

      // Top face with directional gradient
      ctx.beginPath();
      pT.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = topFill(pT);
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      return pT;
    };

    // Helper: draw tiny 3D polygon on a horizontal plane y
    const drawFlatQuad = (
      x0: number,
      z0: number,
      w: number,
      d: number,
      y: number,
      yaw: number,
      pitch: number,
      cx: number,
      cy: number,
      scale: number,
      fill: string,
      stroke?: string,
      lineW = 0.7
    ) => {
      const pts = [
        { x: x0, y, z: z0 },
        { x: x0 + w, y, z: z0 },
        { x: x0 + w, y, z: z0 + d },
        { x: x0, y, z: z0 + d },
      ].map((p) => project(rotate3D(p, yaw, pitch), cx, cy, scale));
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineW;
        ctx.stroke();
      }
    };

    let tick = 0;

    const drawFrame = (advance: boolean) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      const isLight = themeRef.current === "light";

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.51;
      const floatY = Math.sin(tick * 0.013) * 5;
      const cy = h * 0.5 + floatY;
      const scale = Math.min(w, h) * 0.35;

      // Ultra-calm slow cinematic orbit
      const yaw = tick * 0.0017 + 0.58 + pointer.x * 0.28;
      const pitch = 0.56 + Math.sin(tick * 0.0055) * 0.04 + pointer.y * 0.16;

      if (advance && pulseWave < 1.6) {
        pulseWave += 0.012;
      }

      // 1. Deep Atmospheric Cosmic Glow
      const nebula = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.85);
      if (isLight) {
        nebula.addColorStop(0, "rgba(0, 22, 210, 0.08)");
        nebula.addColorStop(0.42, "rgba(154, 107, 22, 0.04)");
        nebula.addColorStop(1, "transparent");
      } else {
        nebula.addColorStop(0, "rgba(59, 130, 246, 0.18)");
        nebula.addColorStop(0.36, "rgba(243, 213, 135, 0.07)");
        nebula.addColorStop(0.72, "rgba(15, 23, 56, 0.09)");
        nebula.addColorStop(1, "transparent");
      }
      ctx.fillStyle = nebula;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // 2. Slow-Drifting Deep Universe Starfield & Bokeh
      const starYaw = tick * 0.0005 + pointer.x * 0.08;
      stars.forEach((st) => {
        const rot = rotate3D(st, starYaw, pointer.y * 0.05);
        const p = project(rot, cx, cy, scale * 0.9, 4.6);
        const twinkle = 0.68 + 0.32 * Math.sin(tick * 0.018 + st.twinklePhase);
        const alpha = st.alpha * twinkle * Math.max(0.18, Math.min(1, (rot.z + 1.8) / 2.6));
        const r = st.size * p.persp * 0.85;

        const baseColor =
          st.hue === "gold"
            ? isLight
              ? `rgba(154, 107, 22, ${(alpha * 0.68).toFixed(2)})`
              : `rgba(243, 213, 135, ${alpha.toFixed(2)})`
            : st.hue === "cobalt"
              ? isLight
                ? `rgba(0, 22, 210, ${(alpha * 0.6).toFixed(2)})`
                : `rgba(96, 165, 250, ${alpha.toFixed(2)})`
              : isLight
                ? `rgba(16, 21, 38, ${(alpha * 0.36).toFixed(2)})`
                : `rgba(226, 232, 240, ${(alpha * 0.8).toFixed(2)})`;

        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.5, r), 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Soft Outer Orbital Containment Rings
      const ringSpecs = [
        { r: 1.24, y: 0.08, color: isLight ? "rgba(0,22,210,0.17)" : "rgba(96,165,250,0.22)" },
        { r: 1.5, y: -0.01, color: isLight ? "rgba(154,107,22,0.16)" : "rgba(243,213,135,0.16)" },
      ];
      ringSpecs.forEach((spec, idx) => {
        ctx.beginPath();
        const segs = 96;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = rotate3D(
            { x: Math.cos(a) * spec.r, y: spec.y, z: Math.sin(a) * spec.r },
            yaw * 0.6,
            pitch
          );
          const pr = project(pt, cx, cy, scale);
          if (i === 0) ctx.moveTo(pr.sx, pr.sy);
          else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.strokeStyle = spec.color;
        ctx.lineWidth = idx === 0 ? 1.15 : 0.85;
        ctx.setLineDash(idx === 1 ? [6, 8] : []);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // 4. High-Density Metallic PCB Pins (10 per side = 40 traces) with Solder Vias & Data Pulses
      const pinOffsets = [-0.54, -0.42, -0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.42, 0.54];
      const pulseOffset = (tick * 0.007) % 1;
      pinOffsets.forEach((off, idx) => {
        const outerLen = idx % 2 === 0 ? 0.96 : 0.86;
        const sides: [Vec3, Vec3][] = [
          [{ x: off, y: 0.1, z: -0.66 }, { x: off, y: 0.1, z: -outerLen }],
          [{ x: off, y: 0.1, z: 0.66 }, { x: off, y: 0.1, z: outerLen }],
          [{ x: -0.66, y: 0.1, z: off }, { x: -outerLen, y: 0.1, z: off }],
          [{ x: 0.66, y: 0.1, z: off }, { x: outerLen, y: 0.1, z: off }],
        ];
        sides.forEach(([a, b], sIdx) => {
          const pa = project(rotate3D(a, yaw, pitch), cx, cy, scale);
          const pb = project(rotate3D(b, yaw, pitch), cx, cy, scale);
          ctx.beginPath();
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
          ctx.strokeStyle = isLight ? "rgba(16, 21, 38, 0.2)" : "rgba(148, 163, 184, 0.24)";
          ctx.lineWidth = 1.15;
          ctx.stroke();

          // Tiny solder via ring at outer trace tip
          ctx.beginPath();
          ctx.arc(pb.sx, pb.sy, 1.9, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? "#f5f3ee" : "#070a12";
          ctx.fill();
          ctx.strokeStyle = isLight ? "rgba(0, 22, 210, 0.42)" : "rgba(96, 165, 250, 0.42)";
          ctx.lineWidth = 0.9;
          ctx.stroke();

          // Slow glowing data pulse sliding along select bus traces
          if ((idx + sIdx) % 3 === 0) {
            const t = (pulseOffset + idx * 0.11 + sIdx * 0.23) % 1;
            const bx = pa.sx + (pb.sx - pa.sx) * t;
            const by = pa.sy + (pb.sy - pa.sy) * t;
            ctx.beginPath();
            ctx.arc(bx, by, 1.9, 0, Math.PI * 2);
            ctx.fillStyle = isLight ? "rgba(0, 22, 210, 0.8)" : "rgba(243, 213, 135, 0.92)";
            ctx.fill();
          }
        });
      });

      // 5. Sculpted Multi-Layered Flagship 3D CPU Processor
      // Soft grounded drop shadow underneath chip for floating depth
      const shadowP = project(rotate3D({ x: 0, y: 0.24, z: 0 }, yaw, pitch), cx, cy, scale);
      const drop = ctx.createRadialGradient(shadowP.sx, shadowP.sy, scale * 0.1, shadowP.sx, shadowP.sy, scale * 0.9);
      drop.addColorStop(0, isLight ? "rgba(16, 21, 38, 0.12)" : "rgba(0, 0, 0, 0.55)");
      drop.addColorStop(1, "transparent");
      ctx.fillStyle = drop;
      ctx.beginPath();
      ctx.ellipse(shadowP.sx, shadowP.sy, scale * 0.88, scale * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Layer A: Beveled Silicon Substrate Plate
      drawSlab(
        0.68,
        0.68,
        0.045,
        0.155,
        yaw,
        pitch,
        cx,
        cy,
        scale,
        (pts) => {
          const g = ctx.createLinearGradient(pts[0].sx, pts[0].sy, pts[2].sx, pts[2].sy);
          if (isLight) {
            g.addColorStop(0, "#ffffff");
            g.addColorStop(1, "#e7e4dc");
          } else {
            g.addColorStop(0, "#171d2f");
            g.addColorStop(0.55, "#0e1320");
            g.addColorStop(1, "#080b14");
          }
          return g;
        },
        isLight ? "#d8d5cc" : "#0b0f1a",
        isLight ? "#c6c3ba" : "#070a12",
        isLight ? "rgba(16, 21, 38, 0.26)" : "rgba(148, 163, 184, 0.36)",
        1.2
      );

      // 4 Corner Gold/Cobalt Mounting Standoff Pads
      const corners: [number, number][] = [
        [-0.59, -0.59],
        [0.59, -0.59],
        [0.59, 0.59],
        [-0.59, 0.59],
      ];
      corners.forEach(([kx, kz]) => {
        const kp = project(rotate3D({ x: kx, y: 0.042, z: kz }, yaw, pitch), cx, cy, scale);
        ctx.beginPath();
        ctx.arc(kp.sx, kp.sy, 3.2 * kp.persp, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? "#9a6b16" : "#f3d587";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(kp.sx, kp.sy, 1.4 * kp.persp, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? "#ffffff" : "#0b0f1a";
        ctx.fill();
      });

      // Layer B: Brushed Metallic Heat-Spreader Plate
      drawSlab(
        0.5,
        0.5,
        -0.055,
        0.045,
        yaw,
        pitch,
        cx,
        cy,
        scale,
        (pts) => {
          const g = ctx.createLinearGradient(pts[0].sx, pts[0].sy, pts[2].sx, pts[2].sy);
          if (isLight) {
            g.addColorStop(0, "#fdfcf9");
            g.addColorStop(0.5, "#efece4");
            g.addColorStop(1, "#dfd9cc");
          } else {
            g.addColorStop(0, "#242e47");
            g.addColorStop(0.5, "#171f33");
            g.addColorStop(1, "#0e1424");
          }
          return g;
        },
        isLight ? "#cac7be" : "#111728",
        isLight ? "#b7b4ab" : "#0a0e1a",
        isLight ? "rgba(0, 22, 210, 0.42)" : "rgba(96, 165, 250, 0.52)",
        1.3
      );

      // Etched Micro-Bus Silicon Lattice Grid across Heat-Spreader Top
      const gridStops = [-0.38, -0.22, 0.22, 0.38];
      gridStops.forEach((gv) => {
        const a1 = project(rotate3D({ x: gv, y: -0.057, z: -0.46 }, yaw, pitch), cx, cy, scale);
        const b1 = project(rotate3D({ x: gv, y: -0.057, z: 0.46 }, yaw, pitch), cx, cy, scale);
        const a2 = project(rotate3D({ x: -0.46, y: -0.057, z: gv }, yaw, pitch), cx, cy, scale);
        const b2 = project(rotate3D({ x: 0.46, y: -0.057, z: gv }, yaw, pitch), cx, cy, scale);
        ctx.strokeStyle = isLight ? "rgba(16, 21, 38, 0.08)" : "rgba(147, 197, 253, 0.14)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(a1.sx, a1.sy);
        ctx.lineTo(b1.sx, b1.sy);
        ctx.moveTo(a2.sx, a2.sy);
        ctx.lineTo(b2.sx, b2.sy);
        ctx.stroke();
      });

      // Tiny Perimeter SMD Capacitors flanking the Die
      const capCoords = [-0.36, -0.2, 0.2, 0.36];
      capCoords.forEach((c) => {
        const fill = isLight ? "#9a6b16" : "#d4af57";
        const stroke = isLight ? "rgba(16,21,38,0.22)" : "rgba(255,255,255,0.18)";
        drawFlatQuad(c - 0.032, -0.43, 0.064, 0.038, -0.06, yaw, pitch, cx, cy, scale, fill, stroke);
        drawFlatQuad(c - 0.032, 0.39, 0.064, 0.038, -0.06, yaw, pitch, cx, cy, scale, fill, stroke);
        drawFlatQuad(-0.43, c - 0.032, 0.038, 0.064, -0.06, yaw, pitch, cx, cy, scale, fill, stroke);
        drawFlatQuad(0.39, c - 0.032, 0.038, 0.064, -0.06, yaw, pitch, cx, cy, scale, fill, stroke);
      });

      // Layer C: Elevated Armored Glass Quantum Die Housing
      drawSlab(
        0.27,
        0.27,
        -0.155,
        -0.055,
        yaw,
        pitch,
        cx,
        cy,
        scale,
        (pts) => {
          const g = ctx.createLinearGradient(pts[0].sx, pts[0].sy, pts[2].sx, pts[2].sy);
          if (isLight) {
            g.addColorStop(0, "rgba(0, 22, 210, 0.20)");
            g.addColorStop(1, "rgba(0, 22, 210, 0.08)");
          } else {
            g.addColorStop(0, "rgba(59, 130, 246, 0.38)");
            g.addColorStop(0.5, "rgba(30, 58, 138, 0.32)");
            g.addColorStop(1, "rgba(15, 23, 42, 0.44)");
          }
          return g;
        },
        isLight ? "rgba(0, 22, 210, 0.24)" : "rgba(37, 99, 235, 0.45)",
        isLight ? "rgba(0, 22, 210, 0.16)" : "rgba(29, 78, 216, 0.32)",
        isLight ? "rgba(0, 22, 210, 0.85)" : "rgba(243, 213, 135, 0.92)",
        1.5
      );

      // Specular highlight edge line along front-top of Die
      const dieCornerA = project(rotate3D({ x: -0.27, y: -0.155, z: -0.27 }, yaw, pitch), cx, cy, scale);
      const dieCornerB = project(rotate3D({ x: 0.27, y: -0.155, z: -0.27 }, yaw, pitch), cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(dieCornerA.sx, dieCornerA.sy);
      ctx.lineTo(dieCornerB.sx, dieCornerB.sy);
      ctx.strokeStyle = isLight ? "rgba(255,255,255,0.65)" : "rgba(255,248,220,0.65)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Core Volumetric Radiance + Sidq 4-Square Brand Emblem etched on Die
      const coreCenter = project(rotate3D({ x: 0, y: -0.16, z: 0 }, yaw, pitch), cx, cy, scale);
      const dieGlow = ctx.createRadialGradient(
        coreCenter.sx,
        coreCenter.sy,
        2,
        coreCenter.sx,
        coreCenter.sy,
        scale * 0.32
      );
      dieGlow.addColorStop(
        0,
        isLight ? "rgba(0, 22, 210, 0.32)" : "rgba(243, 213, 135, 0.46)"
      );
      dieGlow.addColorStop(1, "transparent");
      ctx.fillStyle = dieGlow;
      ctx.beginPath();
      ctx.arc(coreCenter.sx, coreCenter.sy, scale * 0.32, 0, Math.PI * 2);
      ctx.fill();

      const sq = 0.088;
      const gGap = 0.025;
      const drawDieSquare = (ox: number, oz: number, rot = 0) => {
        const pts: Vec3[] = [
          { x: -sq * 0.5, y: -0.158, z: -sq * 0.5 },
          { x: sq * 0.5, y: -0.158, z: -sq * 0.5 },
          { x: sq * 0.5, y: -0.158, z: sq * 0.5 },
          { x: -sq * 0.5, y: -0.158, z: sq * 0.5 },
        ].map((p) => {
          const cr = Math.cos(rot);
          const sr = Math.sin(rot);
          return { x: p.x * cr - p.z * sr + ox, y: p.y, z: p.x * sr + p.z * cr + oz };
        });
        const projected = pts.map((p) => project(rotate3D(p, yaw, pitch), cx, cy, scale));
        ctx.beginPath();
        projected.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
        ctx.closePath();
        ctx.fillStyle = isLight ? "#0016d2" : "#f3d587";
        ctx.fill();
      };
      drawDieSquare(-sq * 0.5 - gGap * 0.5, -sq * 0.5 - gGap * 0.5);
      drawDieSquare(-sq * 0.5 - gGap * 0.5, sq * 0.5 + gGap * 0.5);
      drawDieSquare(sq * 0.5 + gGap * 0.5, sq * 0.5 + gGap * 0.5);
      drawDieSquare(sq * 0.5 + gGap * 0.5 + 0.015, -sq * 0.5 - gGap * 0.5 - 0.015, 0.42);

      // Subtle translucent 3D protective shield dome arc floating over the CPU
      const domeCenter = project(rotate3D({ x: 0, y: -0.02, z: 0 }, yaw, pitch), cx, cy, scale);
      const domeGrad = ctx.createRadialGradient(
        domeCenter.sx - scale * 0.14,
        domeCenter.sy - scale * 0.24,
        scale * 0.06,
        domeCenter.sx,
        domeCenter.sy,
        scale * 0.94
      );
      if (isLight) {
        domeGrad.addColorStop(0, "rgba(255, 255, 255, 0.14)");
        domeGrad.addColorStop(0.7, "rgba(0, 22, 210, 0.02)");
        domeGrad.addColorStop(1, "rgba(0, 22, 210, 0.06)");
      } else {
        domeGrad.addColorStop(0, "rgba(147, 197, 253, 0.08)");
        domeGrad.addColorStop(0.68, "rgba(59, 130, 246, 0.02)");
        domeGrad.addColorStop(1, "rgba(243, 213, 135, 0.06)");
      }
      ctx.beginPath();
      ctx.ellipse(domeCenter.sx, domeCenter.sy, scale * 0.92, scale * 0.62, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = domeGrad;
      ctx.fill();
      ctx.strokeStyle = isLight ? "rgba(0, 22, 210, 0.16)" : "rgba(147, 197, 253, 0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Click-triggered slow radial universe pulse
      if (pulseWave < 1.55) {
        const pr = pulseWave * scale * 1.45;
        const pa = Math.max(0, 1 - pulseWave / 1.55) * 0.55;
        ctx.beginPath();
        ctx.ellipse(coreCenter.sx, coreCenter.sy, pr, pr * 0.56, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(0, 22, 210, ${pa.toFixed(2)})`
          : `rgba(243, 213, 135, ${pa.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 6. Slow Deep-Space Attack Streams Neutralizing on the Protective Dome
      streams.forEach((st, idx) => {
        if (advance) {
          st.progress += st.speed;
          if (!st.fired && st.progress >= 0.72) {
            st.fired = true;
            const shieldR = 0.92;
            const hx = Math.cos(st.angle) * shieldR;
            const hy = st.elevation * 0.52;
            const hz = Math.sin(st.angle) * shieldR;
            ripples.push({ x: hx, y: hy, z: hz, radius: 0.03, alpha: 0.9 });
            for (let k = 0; k < 6; k++) {
              sparks.push({
                x: hx,
                y: hy,
                z: hz,
                vx: Math.cos(st.angle + k * 0.85) * 0.0075,
                vy: Math.sin(k * 1.3) * 0.0055,
                vz: Math.sin(st.angle + k * 0.85) * 0.0075,
                alpha: 0.9,
              });
            }
          }
          if (st.progress >= 0.98) {
            st.progress = 0;
            st.fired = false;
            st.angle += 0.48;
          }
        }

        const origin: Vec3 = {
          x: Math.cos(st.angle) * 2.1,
          y: st.elevation * 1.25,
          z: Math.sin(st.angle) * 2.1,
        };
        const shieldHit: Vec3 = {
          x: Math.cos(st.angle) * 0.92,
          y: st.elevation * 0.52,
          z: Math.sin(st.angle) * 0.92,
        };
        const mid: Vec3 = {
          x: (origin.x + shieldHit.x) * 0.5 + (idx % 2 === 0 ? 0.16 : -0.16),
          y: Math.min(origin.y, shieldHit.y) - 0.24,
          z: (origin.z + shieldHit.z) * 0.5,
        };

        const pO = project(rotate3D(origin, yaw * 0.4, pitch), cx, cy, scale);
        const pM = project(rotate3D(mid, yaw * 0.4, pitch), cx, cy, scale);
        const pH = project(rotate3D(shieldHit, yaw * 0.4, pitch), cx, cy, scale);

        const maxT = Math.min(1, st.progress / 0.72);
        const tailT = Math.max(0, maxT - 0.34);

        const bz = (t: number) => {
          const mt = 1 - t;
          return {
            x: mt * mt * pO.sx + 2 * mt * t * pM.sx + t * t * pH.sx,
            y: mt * mt * pO.sy + 2 * mt * t * pM.sy + t * t * pH.sy,
          };
        };

        ctx.strokeStyle = isLight ? "rgba(18, 22, 34, 0.075)" : "rgba(255, 255, 255, 0.055)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(pO.sx, pO.sy);
        ctx.quadraticCurveTo(pM.sx, pM.sy, pH.sx, pH.sy);
        ctx.stroke();

        const head = bz(maxT);
        const tail = bz(tailT);
        const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        const beamCol = isLight ? "rgba(154, 52, 18, 0.92)" : "rgba(248, 113, 113, 0.94)";
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, beamCol);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.05;
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const pt = bz(tailT + ((maxT - tailT) * s) / 12);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? "#9a3412" : "#fca5a5";
        ctx.fill();
      });

      // 7. Gentle Expanding Dome Impact Ripples & Deflection Sparks
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (advance) {
          rp.radius += 0.008;
          rp.alpha *= 0.965;
        }
        if (rp.alpha < 0.04) {
          ripples.splice(i, 1);
          continue;
        }
        const p = project(rotate3D(rp, yaw * 0.4, pitch), cx, cy, scale);
        const rr = rp.radius * scale * 2.2 * p.persp;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, rr, rr * 0.62, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(0, 22, 210, ${rp.alpha.toFixed(2)})`
          : `rgba(243, 213, 135, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.45;
        ctx.stroke();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        if (advance) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.z += sp.vz;
          sp.alpha *= 0.96;
        }
        if (sp.alpha < 0.05) {
          sparks.splice(i, 1);
          continue;
        }
        const p = project(rotate3D(sp, yaw * 0.4, pitch), cx, cy, scale);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(154, 107, 22, ${sp.alpha.toFixed(2)})`
          : `rgba(255, 240, 190, ${sp.alpha.toFixed(2)})`;
        ctx.fill();
      }
    };

    const renderLoop = () => {
      if (inView && !reduceMotion) {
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
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-[23rem] w-full sm:h-[29rem] lg:h-[34rem]">
        <canvas
          ref={canvasRef}
          aria-label="Slow-moving flagship 3D CPU security processor floating in a starfield universe beneath a protective shield dome"
          className="block h-full w-full cursor-crosshair"
        />
      </div>
    </div>
  );
}
