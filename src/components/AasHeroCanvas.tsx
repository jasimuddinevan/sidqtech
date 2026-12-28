"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export type LatticeMode = "hardened" | "legacy";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface SpherePoint extends Vec3 {
  flare: number;
}

interface AttackArc {
  origin: Vec3;
  target: Vec3;
  progress: number;
  speed: number;
  label: string;
  impactFired: boolean;
}

interface ImpactWave {
  normal: Vec3;
  radius: number;
  alpha: number;
  blocked: boolean;
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  alpha: number;
  blocked: boolean;
}

const THREAT_LABELS = [
  "AI AGENT",
  "HTTP/2 RACE",
  "API CHAIN",
  "PROMPT INJECT",
  "TOKEN REPLAY",
  "IDOR PROBE",
] as const;

const ORBITAL_RINGS = [
  { rx: 0.42, rz: -0.35, radiusScale: 1.24, speed: 0.0045 },
  { rx: -0.58, rz: 0.48, radiusScale: 1.38, speed: -0.0032 },
  { rx: 1.18, rz: 0.22, radiusScale: 1.5, speed: 0.0024 },
] as const;

function buildFibonacciSphere(count: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      flare: 0,
    });
  }
  return pts;
}

function buildIcosahedronVertices(): Vec3[] {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw: [number, number, number][] = [
    [-1, t, 0],
    [1, t, 0],
    [-1, -t, 0],
    [1, -t, 0],
    [0, -1, t],
    [0, 1, t],
    [0, -1, -t],
    [0, 1, -t],
    [t, 0, -1],
    [t, 0, 1],
    [-t, 0, -1],
    [-t, 0, 1],
  ];
  return raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });
}

function buildGeodesicEdges(verts: Vec3[]): [number, number][] {
  const edges: [number, number][] = [];
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const d = Math.hypot(
        verts[i].x - verts[j].x,
        verts[i].y - verts[j].y,
        verts[i].z - verts[j].z
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }
  return edges;
}

function randomUnitVec(seed: number): Vec3 {
  const u = Math.sin(seed * 12.9898) * 43758.5453;
  const v = Math.sin(seed * 78.233) * 28461.1234;
  const phi = (u - Math.floor(u)) * Math.PI * 2;
  const cosTheta = (v - Math.floor(v)) * 1.6 - 0.8;
  const sinTheta = Math.sqrt(Math.max(0.04, 1 - cosTheta * cosTheta));
  return {
    x: sinTheta * Math.cos(phi),
    y: cosTheta,
    z: sinTheta * Math.sin(phi),
  };
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  return { x: x1, y: y2, z: z2 };
}

function project3D(
  p: Vec3,
  cx: number,
  cy: number,
  scale: number,
  camDist: number
): { sx: number; sy: number; z: number; persp: number } {
  const persp = camDist / Math.max(0.6, camDist - p.z);
  return {
    sx: cx + p.x * scale * persp,
    sy: cy + p.y * scale * persp,
    z: p.z,
    persp,
  };
}

function rotateArbitrary(p: Vec3, rx: number, rz: number, spin: number): Vec3 {
  const cs = Math.cos(spin);
  const ss = Math.sin(spin);
  const x0 = p.x * cs - p.z * ss;
  const z0 = p.x * ss + p.z * cs;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = p.y * cx - z0 * sx;
  const z1 = p.y * sx + z0 * cx;
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return {
    x: x0 * cz - y1 * sz,
    y: x0 * sz + y1 * cz,
    z: z1,
  };
}

/**
 * Open-stage 3D Holographic Geodesic Defense Core & Live Attack Simulation.
 * Renders a depth-sorted 1,000-node 3D geodesic sphere, faceted inner application crystal,
 * three 3D gyroscopic containment gimbals, and incoming curved 3D exploit beams with
 * surface impact shockwaves (blocked in AAS Hardened mode; piercing in Legacy WAF mode).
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
  const [blockedCount, setBlockedCount] = useState(142);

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
    let sweepWave = -1.5;

    const spherePts = buildFibonacciSphere(960);
    const icoVerts = buildIcosahedronVertices();
    const icoEdges = buildGeodesicEdges(icoVerts);

    const attacks: AttackArc[] = Array.from({ length: 7 }, (_, i) => {
      const target = randomUnitVec(i + 1.7);
      const offset = randomUnitVec(i + 19.3);
      const len = Math.hypot(
        target.x * 1.85 + offset.x * 0.45,
        target.y * 1.85 + offset.y * 0.45,
        target.z * 1.85 + offset.z * 0.45
      );
      return {
        origin: {
          x: ((target.x * 1.85 + offset.x * 0.45) / len) * 1.92,
          y: ((target.y * 1.85 + offset.y * 0.45) / len) * 1.92,
          z: ((target.z * 1.85 + offset.z * 0.45) / len) * 1.92,
        },
        target,
        progress: (i * 0.16) % 1,
        speed: 0.011 + (i % 3) * 0.0028,
        label: THREAT_LABELS[i % THREAT_LABELS.length],
        impactFired: false,
      };
    });

    const impactWaves: ImpactWave[] = [];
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
    const onCanvasClick = () => {
      sweepWave = -1.1;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onCanvasClick);

    let tick = 0;
    let frameCounter = 0;

    const drawFrame = (advance: boolean) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      const isLight = themeRef.current === "light";
      const isHardened = modeRef.current === "hardened";

      pointer.x += (pointer.targetX - pointer.x) * 0.07;
      pointer.y += (pointer.targetY - pointer.y) * 0.07;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.52;
      const cy = h * 0.48;
      const radius = Math.min(w, h) * 0.305;
      const camDist = 3.6;

      const yaw = tick * 0.0048 + pointer.x * 0.45;
      const pitch = 0.24 + Math.sin(tick * 0.0025) * 0.1 + pointer.y * 0.34;

      if (advance && sweepWave < 1.3) {
        sweepWave += 0.032;
      }

      // Soft ambient volumetric halo behind the 3D sphere
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.65);
      if (isHardened) {
        halo.addColorStop(
          0,
          isLight ? "rgba(0, 22, 210, 0.12)" : "rgba(243, 213, 135, 0.13)"
        );
        halo.addColorStop(
          0.5,
          isLight ? "rgba(154, 107, 22, 0.05)" : "rgba(59, 130, 246, 0.06)"
        );
        halo.addColorStop(1, "transparent");
      } else {
        halo.addColorStop(
          0,
          isLight ? "rgba(180, 35, 24, 0.13)" : "rgba(239, 68, 68, 0.16)"
        );
        halo.addColorStop(1, "transparent");
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Advance attacks & impact waves
      if (advance) {
        attacks.forEach((arc, idx) => {
          arc.progress += arc.speed;
          const hitProgress = isHardened ? 0.62 : 0.92;
          if (!arc.impactFired && arc.progress >= hitProgress) {
            arc.impactFired = true;
            impactWaves.push({
              normal: { ...arc.target },
              radius: 0.04,
              alpha: 0.95,
              blocked: isHardened,
            });
            // Illuminate nearby sphere nodes
            spherePts.forEach((pt) => {
              const dot =
                pt.x * arc.target.x + pt.y * arc.target.y + pt.z * arc.target.z;
              if (dot > 0.86) {
                pt.flare = Math.max(pt.flare, (dot - 0.86) / 0.14);
              }
            });
            // Emit deflection or core breach sparks
            const hitPos = isHardened
              ? arc.target
              : {
                  x: arc.target.x * 0.28,
                  y: arc.target.y * 0.28,
                  z: arc.target.z * 0.28,
                };
            for (let s = 0; s < 6; s++) {
              const rv = randomUnitVec(tick * 0.1 + s * 7.3 + idx);
              sparks.push({
                x: hitPos.x,
                y: hitPos.y,
                z: hitPos.z,
                vx: (hitPos.x * 0.6 + rv.x) * 0.018,
                vy: (hitPos.y * 0.6 + rv.y) * 0.018,
                vz: (hitPos.z * 0.6 + rv.z) * 0.018,
                alpha: 0.95,
                blocked: isHardened,
              });
            }
            frameCounter += 1;
            if (isHardened && frameCounter % 3 === 0) {
              setBlockedCount((c) => c + 1);
            }
          }
          if (arc.progress >= hitProgress + 0.24) {
            arc.progress = 0;
            arc.impactFired = false;
            const nextT = randomUnitVec(tick * 0.03 + idx * 11.7);
            const nextOff = randomUnitVec(tick * 0.07 + idx * 3.1);
            const len = Math.hypot(
              nextT.x * 1.85 + nextOff.x * 0.4,
              nextT.y * 1.85 + nextOff.y * 0.4,
              nextT.z * 1.85 + nextOff.z * 0.4
            );
            arc.target = nextT;
            arc.origin = {
              x: ((nextT.x * 1.85 + nextOff.x * 0.4) / len) * 1.92,
              y: ((nextT.y * 1.85 + nextOff.y * 0.4) / len) * 1.92,
              z: ((nextT.z * 1.85 + nextOff.z * 0.4) / len) * 1.92,
            };
          }
        });
      }

      // Draw Back Half of 3D Orbital Rings (z < 0)
      const drawRingHalf = (backHalf: boolean) => {
        ORBITAL_RINGS.forEach((ring, rIdx) => {
          const steps = 72;
          const spin = tick * ring.speed * (isHardened ? 1 : 0.45);
          ctx.beginPath();
          let started = false;
          for (let s = 0; s <= steps; s++) {
            const a = (s / steps) * Math.PI * 2;
            const local: Vec3 = {
              x: Math.cos(a) * ring.radiusScale,
              y: 0,
              z: Math.sin(a) * ring.radiusScale,
            };
            const tilted = rotateArbitrary(local, ring.rx, ring.rz, spin);
            const rot = rotatePoint(tilted, yaw * 0.35, pitch * 0.35);
            const proj = project3D(rot, cx, cy, radius, camDist);
            const matchHalf = backHalf ? rot.z < 0 : rot.z >= 0;
            if (matchHalf) {
              if (!started) {
                ctx.moveTo(proj.sx, proj.sy);
                started = true;
              } else {
                ctx.lineTo(proj.sx, proj.sy);
              }
            } else {
              started = false;
            }
          }
          const alpha = backHalf ? 0.14 : 0.34;
          ctx.strokeStyle = isHardened
            ? isLight
              ? rIdx === 0
                ? `rgba(0, 22, 210, ${alpha})`
                : `rgba(154, 107, 22, ${alpha})`
              : rIdx === 0
                ? `rgba(243, 213, 135, ${alpha})`
                : `rgba(96, 165, 250, ${alpha})`
            : isLight
              ? `rgba(180, 35, 24, ${alpha})`
              : `rgba(248, 113, 113, ${alpha})`;
          ctx.lineWidth = backHalf ? 0.9 : 1.25;
          ctx.stroke();

          // Orbiting Scanner Node on each gimbal
          const nodeLocal: Vec3 = {
            x: Math.cos(spin * 2.2 + rIdx) * ring.radiusScale,
            y: 0,
            z: Math.sin(spin * 2.2 + rIdx) * ring.radiusScale,
          };
          const nRot = rotatePoint(
            rotateArbitrary(nodeLocal, ring.rx, ring.rz, spin),
            yaw * 0.35,
            pitch * 0.35
          );
          if ((backHalf && nRot.z < 0) || (!backHalf && nRot.z >= 0)) {
            const np = project3D(nRot, cx, cy, radius, camDist);
            ctx.beginPath();
            ctx.arc(np.sx, np.sy, backHalf ? 2 : 3.2, 0, Math.PI * 2);
            ctx.fillStyle = isHardened
              ? isLight
                ? "#0016d2"
                : "#f3d587"
              : "#ef4444";
            ctx.fill();
          }
        });
      };

      drawRingHalf(true);

      // Draw Back-Hemisphere Geodesic Sphere Points
      const projectedPoints = spherePts.map((pt) => {
        if (advance && pt.flare > 0) {
          pt.flare = Math.max(0, pt.flare - 0.032);
        }
        const rot = rotatePoint(pt, yaw, pitch);
        const proj = project3D(rot, cx, cy, radius, camDist);
        const waveDelta = Math.abs(pt.y - sweepWave);
        const waveBoost = waveDelta < 0.14 ? 1 - waveDelta / 0.14 : 0;
        const boost = Math.max(pt.flare, waveBoost);
        return { ...proj, boost };
      });
      projectedPoints.sort((a, b) => a.z - b.z);

      // Draw Inner Armored Core (Rotated Geodesic Crystal inside the shield)
      const innerScale = radius * (isHardened ? 0.36 : 0.42);
      const innerVerts = icoVerts.map((v) => {
        const rot = rotatePoint(v, -yaw * 1.45, pitch * 0.85);
        return project3D(rot, cx, cy, innerScale, camDist);
      });

      const renderSphereBatch = (front: boolean) => {
        for (const p of projectedPoints) {
          if (front ? p.z < 0 : p.z >= 0) continue;
          const depthAlpha = front
            ? 0.34 + (p.z + 0.1) * 0.45
            : 0.06 + Math.max(0, (p.z + 1) * 0.11);
          const alpha = Math.min(1, depthAlpha + p.boost * 0.65);
          const size = Math.max(0.8, (front ? 1.55 : 0.95) * p.persp + p.boost * 1.8);

          if (p.boost > 0.25 && front) {
            ctx.fillStyle = isHardened
              ? isLight
                ? `rgba(0, 22, 210, ${alpha.toFixed(2)})`
                : `rgba(243, 213, 135, ${alpha.toFixed(2)})`
              : `rgba(248, 113, 113, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = isHardened
              ? isLight
                ? `rgba(16, 21, 38, ${alpha.toFixed(2)})`
                : `rgba(196, 212, 242, ${alpha.toFixed(2)})`
              : isLight
                ? `rgba(156, 74, 66, ${alpha.toFixed(2)})`
                : `rgba(229, 115, 115, ${alpha.toFixed(2)})`;
          }
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      renderSphereBatch(false);

      // Draw Outer Geodesic Wireframe Mesh Facets
      const outerMeshVerts = icoVerts.map((v) =>
        project3D(rotatePoint(v, yaw, pitch), cx, cy, radius * 1.02, camDist)
      );
      icoEdges.forEach(([i, j]) => {
        const a = outerMeshVerts[i];
        const b = outerMeshVerts[j];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = avgZ > 0 ? 0.22 : 0.06;
        ctx.strokeStyle = isHardened
          ? isLight
            ? `rgba(0, 22, 210, ${alpha})`
            : `rgba(243, 213, 135, ${alpha})`
          : `rgba(239, 68, 68, ${(alpha * 1.15).toFixed(2)})`;
        ctx.lineWidth = avgZ > 0 ? 1.05 : 0.65;
        ctx.setLineDash(isHardened ? [] : [5, 5]);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw Inner Protected Application Core Crystal + Glow
      const coreGlow = ctx.createRadialGradient(
        cx,
        cy,
        2,
        cx,
        cy,
        innerScale * 1.5
      );
      coreGlow.addColorStop(
        0,
        isHardened
          ? isLight
            ? "rgba(0, 22, 210, 0.36)"
            : "rgba(96, 165, 250, 0.38)"
          : "rgba(239, 68, 68, 0.45)"
      );
      coreGlow.addColorStop(1, "transparent");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, innerScale * 1.5, 0, Math.PI * 2);
      ctx.fill();

      icoEdges.forEach(([i, j]) => {
        const a = innerVerts[i];
        const b = innerVerts[j];
        ctx.strokeStyle = isHardened
          ? isLight
            ? "rgba(0, 22, 210, 0.65)"
            : "rgba(147, 197, 253, 0.72)"
          : "rgba(248, 113, 113, 0.85)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      renderSphereBatch(true);

      // Draw Curved 3D Adversarial Attack Beams + Telemetry Callouts
      attacks.forEach((arc, idx) => {
        const rotO = rotatePoint(arc.origin, yaw * 0.45, pitch * 0.45);
        const rotT = rotatePoint(arc.target, yaw, pitch);
        const stopFactor = isHardened ? 1.0 : 0.28;
        const rotDest: Vec3 = {
          x: rotT.x * stopFactor,
          y: rotT.y * stopFactor,
          z: rotT.z * stopFactor,
        };
        const pOrigin = project3D(rotO, cx, cy, radius, camDist);
        const pDest = project3D(rotDest, cx, cy, radius, camDist);

        // Control point arched slightly outward in 3D space
        const mid: Vec3 = {
          x: (rotO.x + rotDest.x) * 0.52 + (idx % 2 === 0 ? 0.24 : -0.24),
          y: (rotO.y + rotDest.y) * 0.52 - 0.22,
          z: (rotO.z + rotDest.z) * 0.52,
        };
        const pMid = project3D(mid, cx, cy, radius, camDist);

        const maxT = Math.min(1, arc.progress / (isHardened ? 0.62 : 0.92));
        const headT = Math.min(1, maxT);
        const tailT = Math.max(0, headT - 0.34);

        const bezierPt = (t: number) => {
          const mt = 1 - t;
          return {
            x: mt * mt * pOrigin.sx + 2 * mt * t * pMid.sx + t * t * pDest.sx,
            y: mt * mt * pOrigin.sy + 2 * mt * t * pMid.sy + t * t * pDest.sy,
          };
        };

        // Faint full trajectory trace
        ctx.strokeStyle = isLight ? "rgba(18, 22, 34, 0.08)" : "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(pOrigin.sx, pOrigin.sy);
        ctx.quadraticCurveTo(pMid.sx, pMid.sy, pDest.sx, pDest.sy);
        ctx.stroke();

        // Active glowing exploit beam tail -> head
        const pHead = bezierPt(headT);
        const pTail = bezierPt(tailT);
        const beamGrad = ctx.createLinearGradient(pTail.x, pTail.y, pHead.x, pHead.y);
        const beamCol = isHardened
          ? isLight
            ? "rgba(154, 107, 22, 0.95)"
            : "rgba(243, 213, 135, 0.98)"
          : isLight
            ? "rgba(180, 35, 24, 0.95)"
            : "rgba(248, 113, 113, 0.98)";
        beamGrad.addColorStop(0, "transparent");
        beamGrad.addColorStop(1, beamCol);

        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        const segs = 12;
        for (let k = 0; k <= segs; k++) {
          const st = tailT + ((headT - tailT) * k) / segs;
          const pt = bezierPt(st);
          if (k === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        // Bright beam plasma tip
        ctx.beginPath();
        ctx.arc(pHead.x, pHead.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = isHardened ? (isLight ? "#0016d2" : "#fff7d6") : "#ef4444";
        ctx.fill();

        // Subtle Threat Origin Tag (show 3 cleanest front-facing tags without crowding)
        if (idx < 3 && pOrigin.z > -0.7) {
          ctx.beginPath();
          ctx.arc(pOrigin.sx, pOrigin.sy, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = isHardened
            ? isLight
              ? "rgba(0, 22, 210, 0.72)"
              : "rgba(243, 213, 135, 0.78)"
            : "rgba(248, 113, 113, 0.85)";
          ctx.fill();

          ctx.font = "500 9.5px ui-monospace, SFMono-Regular, monospace";
          ctx.fillStyle = isLight
            ? "rgba(16, 21, 38, 0.74)"
            : "rgba(220, 218, 210, 0.72)";
          ctx.fillText(arc.label, pOrigin.sx + 7, pOrigin.sy + 3);
        }
      });

      // Draw Shield Surface Impact Shockwaves
      for (let i = impactWaves.length - 1; i >= 0; i--) {
        const iw = impactWaves[i];
        if (advance) {
          iw.radius += 0.015;
          iw.alpha *= 0.91;
        }
        if (iw.alpha < 0.04) {
          impactWaves.splice(i, 1);
          continue;
        }
        const pos = iw.blocked
          ? iw.normal
          : { x: iw.normal.x * 0.28, y: iw.normal.y * 0.28, z: iw.normal.z * 0.28 };
        const rot = rotatePoint(pos, yaw, pitch);
        const proj = project3D(rot, cx, cy, radius, camDist);
        const ringR = iw.radius * radius * 2.1 * proj.persp;
        ctx.beginPath();
        ctx.ellipse(
          proj.sx,
          proj.sy,
          ringR,
          Math.max(3, ringR * (0.45 + Math.abs(rot.z) * 0.55)),
          Math.atan2(rot.y, rot.x),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = iw.blocked
          ? isLight
            ? `rgba(0, 22, 210, ${iw.alpha.toFixed(2)})`
            : `rgba(243, 213, 135, ${iw.alpha.toFixed(2)})`
          : `rgba(239, 68, 68, ${iw.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Draw Deflection / Breach Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        if (advance) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.z += sp.vz;
          sp.alpha *= 0.92;
        }
        if (sp.alpha < 0.05) {
          sparks.splice(i, 1);
          continue;
        }
        const rot = rotatePoint(sp, yaw, pitch);
        const p = project3D(rot, cx, cy, radius, camDist);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = sp.blocked
          ? isLight
            ? `rgba(154, 107, 22, ${sp.alpha.toFixed(2)})`
            : `rgba(255, 240, 190, ${sp.alpha.toFixed(2)})`
          : `rgba(248, 113, 113, ${sp.alpha.toFixed(2)})`;
        ctx.fill();
      }

      // Front Half of 3D Orbital Rings (z >= 0)
      drawRingHalf(false);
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
      canvas.removeEventListener("click", onCanvasClick);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      {/* Open 3D Stage (no rigid card frame — floats natively inside hero like the Homepage Globe) */}
      <div className="relative h-[22rem] w-full sm:h-[27rem] lg:h-[32rem]">
        <canvas
          ref={canvasRef}
          aria-label={
            mode === "hardened"
              ? "Interactive 3D Geodesic Defense Sphere intercepting AI exploit beams in real time"
              : "Legacy perimeter simulation showing multi-step exploit beams penetrating the inner core"
          }
          className="block h-full w-full cursor-crosshair"
        />
      </div>

      {/* Sleek Floating Telemetry Pill below 3D Defense Core */}
      <div className="relative z-20 -mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0b0c0f]/78 px-3 py-1.5 backdrop-blur-md">
        <div
          role="tablist"
          aria-label="Security posture simulation"
          className="inline-flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "legacy"}
            onClick={() => onModeChange("legacy")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
              mode === "legacy"
                ? "border border-[#dca59e]/45 bg-[#9c4a42]/25 text-[#f2dbd7]"
                : "border border-white/10 text-[#a8a69e] hover:border-white/25 hover:text-white"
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
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
              mode === "hardened"
                ? "border border-amber-300/45 bg-amber-300/12 text-[#f3d587]"
                : "border border-white/10 text-[#a8a69e] hover:border-white/25 hover:text-white"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AAS Hardened</span>
          </button>
        </div>

        <span className="hidden h-3.5 w-px bg-white/15 sm:inline-block" aria-hidden="true" />

        <span
          className={`hidden font-mono text-[11px] sm:inline ${
            mode === "hardened" ? "text-[#dcdad2]" : "text-[#e5b3ac]"
          }`}
        >
          {mode === "hardened"
            ? `Deflected ${blockedCount}+ chains · Click 3D core`
            : "Perimeter bypassed · Logic core exposed"}
        </span>

        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play 3D attack simulation" : "Pause 3D attack simulation"}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#c8c5bc] transition hover:border-white/25 hover:text-white"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Play 3D</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause 3D</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
