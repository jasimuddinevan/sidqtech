"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface CloudParticle extends Vec3 {
  size: number;
  phase: number;
  flare: number;
}

interface ThreatBeam {
  origin: Vec3;
  impact: Vec3;
  progress: number;
  speed: number;
  label: string;
  fired: boolean;
}

interface ShieldShockwave {
  pos: Vec3;
  radius: number;
  alpha: number;
}

interface DeflectEmber {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  alpha: number;
}

interface InternalPacket {
  colIdx: number;
  t: number;
  speed: number;
}

const THREAT_VECTORS = [
  "AI AGENT",
  "HTTP/2 RACE",
  "API CHAIN",
  "PROMPT INJECT",
  "TOKEN REPLAY",
] as const;

const SERVER_TIERS = [
  { y: -0.34, halfW: 0.44, halfD: 0.44, depth: 0.075, tag: "EDGE / AUTH" },
  { y: 0.0, halfW: 0.48, halfD: 0.48, depth: 0.085, tag: "API / LOGIC" },
  { y: 0.36, halfW: 0.44, halfD: 0.44, depth: 0.095, tag: "CORE VAULT" },
] as const;

const CONDUIT_OFFSETS: readonly [number, number][] = [
  [-0.22, -0.22],
  [0.22, -0.22],
  [-0.22, 0.22],
  [0.22, 0.22],
];

function seededUnit(seed: number): Vec3 {
  const u = Math.sin(seed * 12.9898) * 43758.5453;
  const v = Math.sin(seed * 78.233) * 28461.1234;
  const phi = (u - Math.floor(u)) * Math.PI * 2;
  const cosTheta = (v - Math.floor(v)) * 1.4 - 0.7;
  const sinTheta = Math.sqrt(Math.max(0.05, 1 - cosTheta * cosTheta));
  return {
    x: sinTheta * Math.cos(phi),
    y: cosTheta,
    z: sinTheta * Math.sin(phi),
  };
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

function project3D(
  p: Vec3,
  cx: number,
  cy: number,
  scale: number,
  camDist: number
): { sx: number; sy: number; z: number; persp: number } {
  const persp = camDist / Math.max(0.8, camDist - p.z);
  return {
    sx: cx + p.x * scale * persp,
    sy: cy + p.y * scale * persp,
    z: p.z,
    persp,
  };
}

function buildParticleShell(count: number): CloudParticle[] {
  const pts: CloudParticle[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const rBase = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const layer = i % 5 === 0 ? 1.18 : i % 3 === 0 ? 0.98 : 0.88;
    pts.push({
      x: Math.cos(theta) * rBase * layer,
      y: y * layer,
      z: Math.sin(theta) * rBase * layer,
      size: i % 5 === 0 ? 1.7 : 1.2,
      phase: (i * 0.37) % (Math.PI * 2),
      flare: 0,
    });
  }
  return pts;
}

/**
 * Advanced 3D Volumetric Application Architecture System under Slow-Motion AI Attack.
 * Depicts a 3-tier extruded 3D Server Stack (Edge/Auth -> API/Logic -> Core Vault)
 * connected by vertical data-bus conduits, enclosed inside a slow-moving particle shield
 * intercepting curved incoming attack streams with smooth tangential shockwaves.
 * No interactive mode toggles — runs cleanly as a cohesive living security showcase.
 */
export function AasHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const [paused, setPaused] = useState(false);

  const themeRef = useRef(theme);
  const pausedRef = useRef(paused);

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
    let scanSweep = -1.4;

    const cloud = buildParticleShell(1450);

    const beams: ThreatBeam[] = Array.from({ length: 5 }, (_, i) => {
      const impactDir = seededUnit(i + 2.3);
      const impact = {
        x: impactDir.x * 0.88,
        y: impactDir.y * 0.88,
        z: impactDir.z * 0.88,
      };
      const offset = seededUnit(i + 17.9);
      const ox = impactDir.x * 1.75 + offset.x * 0.35;
      const oy = impactDir.y * 1.75 + offset.y * 0.35;
      const oz = impactDir.z * 1.75 + offset.z * 0.35;
      const olen = Math.hypot(ox, oy, oz);
      return {
        origin: { x: (ox / olen) * 1.78, y: (oy / olen) * 1.78, z: (oz / olen) * 1.78 },
        impact,
        progress: (i * 0.2) % 1,
        speed: 0.0042 + (i % 3) * 0.0008, // Deliberately slow, readable motion
        label: THREAT_VECTORS[i % THREAT_VECTORS.length],
        fired: false,
      };
    });

    const shockwaves: ShieldShockwave[] = [];
    const embers: DeflectEmber[] = [];
    const packets: InternalPacket[] = Array.from({ length: 8 }, (_, i) => ({
      colIdx: i % CONDUIT_OFFSETS.length,
      t: (i * 0.13) % 1,
      speed: 0.0028,
    }));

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
      scanSweep = -1.1;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onCanvasClick);

    let tick = 0;

    const drawSlab = (
      tier: (typeof SERVER_TIERS)[number],
      yaw: number,
      pitch: number,
      cx: number,
      cy: number,
      scale: number,
      camDist: number,
      isLight: boolean
    ) => {
      const topY = tier.y;
      const botY = tier.y + tier.depth;
      const hw = tier.halfW;
      const hd = tier.halfD;

      const cornersTop: Vec3[] = [
        { x: -hw, y: topY, z: -hd },
        { x: hw, y: topY, z: -hd },
        { x: hw, y: topY, z: hd },
        { x: -hw, y: topY, z: hd },
      ];
      const cornersBot: Vec3[] = [
        { x: -hw, y: botY, z: -hd },
        { x: hw, y: botY, z: -hd },
        { x: hw, y: botY, z: hd },
        { x: -hw, y: botY, z: hd },
      ];

      const ptTop = cornersTop.map((c) => project3D(rotate3D(c, yaw, pitch), cx, cy, scale, camDist));
      const ptBot = cornersBot.map((c) => project3D(rotate3D(c, yaw, pitch), cx, cy, scale, camDist));

      const fillTop = isLight ? "rgba(255, 255, 255, 0.78)" : "rgba(20, 26, 44, 0.78)";
      const fillSide = isLight ? "rgba(218, 224, 240, 0.72)" : "rgba(12, 16, 28, 0.88)";
      const strokeEdge = isLight ? "rgba(0, 22, 210, 0.45)" : "rgba(147, 197, 253, 0.42)";

      // Side extrusions (draw visible front-facing faces smoothly)
      for (let e = 0; e < 4; e++) {
        const next = (e + 1) % 4;
        const avgZ = (ptTop[e].z + ptTop[next].z) * 0.5;
        if (avgZ < -0.15) continue;
        ctx.beginPath();
        ctx.moveTo(ptTop[e].sx, ptTop[e].sy);
        ctx.lineTo(ptTop[next].sx, ptTop[next].sy);
        ctx.lineTo(ptBot[next].sx, ptBot[next].sy);
        ctx.lineTo(ptBot[e].sx, ptBot[e].sy);
        ctx.closePath();
        ctx.fillStyle = fillSide;
        ctx.fill();
        ctx.strokeStyle = strokeEdge;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Top Isometric Plate
      ctx.beginPath();
      ptTop.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.closePath();
      ctx.fillStyle = fillTop;
      ctx.fill();
      ctx.strokeStyle = isLight ? "rgba(0, 22, 210, 0.65)" : "rgba(243, 213, 135, 0.55)";
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Internal micro-circuit grid lines inside each 3D slab
      ctx.strokeStyle = isLight ? "rgba(0, 22, 210, 0.14)" : "rgba(147, 197, 253, 0.16)";
      ctx.lineWidth = 0.7;
      for (const offset of [-0.18, 0, 0.18]) {
        const a = project3D(
          rotate3D({ x: -hw * 0.82, y: topY, z: offset }, yaw, pitch),
          cx,
          cy,
          scale,
          camDist
        );
        const b = project3D(
          rotate3D({ x: hw * 0.82, y: topY, z: offset }, yaw, pitch),
          cx,
          cy,
          scale,
          camDist
        );
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Crisp small tier beacon node at front edge
      const labelPt = project3D(
        rotate3D({ x: hw + 0.06, y: topY + tier.depth * 0.4, z: hd * 0.5 }, yaw, pitch),
        cx,
        cy,
        scale,
        camDist
      );
      if (labelPt.z > -0.3) {
        ctx.font = "600 9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillStyle = isLight ? "rgba(0, 22, 210, 0.82)" : "rgba(243, 213, 135, 0.84)";
        ctx.fillText(tier.tag, labelPt.sx + 4, labelPt.sy + 3);
      }
    };

    const drawFrame = (advance: boolean) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      const isLight = themeRef.current === "light";

      // Gentle cursor lag for calm 3D camera sway
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.49;
      const scale = Math.min(w, h) * 0.34;
      const camDist = 4.0;

      // Ultra-calm slow camera rotation (about 0.25x speed)
      const yaw = 0.62 + tick * 0.0014 + pointer.x * 0.34;
      const pitch = 0.34 + Math.sin(tick * 0.0009) * 0.06 + pointer.y * 0.22;

      if (advance && scanSweep < 1.35) {
        scanSweep += 0.016;
      }

      // Soft ambient volumetric aura around the 3D System
      const aura = ctx.createRadialGradient(cx, cy, scale * 0.12, cx, cy, scale * 1.55);
      aura.addColorStop(0, isLight ? "rgba(0, 22, 210, 0.11)" : "rgba(59, 130, 246, 0.13)");
      aura.addColorStop(0.55, isLight ? "rgba(154, 107, 22, 0.05)" : "rgba(243, 213, 135, 0.06)");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Advance slow-motion attack streams & containment shockwaves
      if (advance) {
        beams.forEach((bm, idx) => {
          bm.progress += bm.speed;
          if (!bm.fired && bm.progress >= 0.72) {
            bm.fired = true;
            shockwaves.push({ pos: { ...bm.impact }, radius: 0.04, alpha: 0.92 });
            cloud.forEach((pt) => {
              const dist = Math.hypot(
                pt.x - bm.impact.x,
                pt.y - bm.impact.y,
                pt.z - bm.impact.z
              );
              if (dist < 0.34) {
                pt.flare = Math.max(pt.flare, 1 - dist / 0.34);
              }
            });
            for (let k = 0; k < 5; k++) {
              const rv = seededUnit(tick * 0.04 + k * 5.7 + idx);
              embers.push({
                x: bm.impact.x,
                y: bm.impact.y,
                z: bm.impact.z,
                vx: (bm.impact.x * 0.55 + rv.x) * 0.0085,
                vy: (bm.impact.y * 0.55 + rv.y) * 0.0085,
                vz: (bm.impact.z * 0.55 + rv.z) * 0.0085,
                alpha: 0.88,
              });
            }
          }
          if (bm.progress >= 1.0) {
            bm.progress = 0;
            bm.fired = false;
            const nextDir = seededUnit(tick * 0.013 + idx * 14.3);
            const nextOff = seededUnit(tick * 0.029 + idx * 4.1);
            const ox = nextDir.x * 1.72 + nextOff.x * 0.32;
            const oy = nextDir.y * 1.72 + nextOff.y * 0.32;
            const oz = nextDir.z * 1.72 + nextOff.z * 0.32;
            const olen = Math.hypot(ox, oy, oz);
            bm.impact = { x: nextDir.x * 0.88, y: nextDir.y * 0.88, z: nextDir.z * 0.88 };
            bm.origin = { x: (ox / olen) * 1.78, y: (oy / olen) * 1.78, z: (oz / olen) * 1.78 };
          }
        });

        packets.forEach((pk) => {
          pk.t += pk.speed;
          if (pk.t > 1) pk.t = 0;
        });
      }

      // Depth-sort containment cloud particles
      const projectedCloud = cloud.map((pt) => {
        if (advance && pt.flare > 0) {
          pt.flare = Math.max(0, pt.flare - 0.014);
        }
        const rot = rotate3D(pt, yaw * 0.65, pitch * 0.5);
        const proj = project3D(rot, cx, cy, scale, camDist);
        const pulse =
          0.5 + 0.5 * Math.sin(tick * 0.016 + pt.phase);
        const sweepDist = Math.abs(pt.y - scanSweep);
        const sweepBoost = sweepDist < 0.16 ? 1 - sweepDist / 0.16 : 0;
        const boost = Math.max(pt.flare, sweepBoost);
        return { ...proj, size: pt.size, pulse, boost };
      });
      projectedCloud.sort((a, b) => a.z - b.z);

      const drawParticleHalf = (front: boolean) => {
        for (const p of projectedCloud) {
          if (front ? p.z < 0 : p.z >= 0) continue;
          const baseAlpha = front
            ? 0.22 + (p.z + 0.1) * 0.28 + p.pulse * 0.08
            : 0.05 + Math.max(0, (p.z + 1.1) * 0.08);
          const alpha = Math.min(0.95, baseAlpha + p.boost * 0.72);
          const radiusPx = Math.max(0.75, p.size * 0.78 * p.persp + p.boost * 1.45);

          if (p.boost > 0.22) {
            ctx.fillStyle = isLight
              ? `rgba(0, 22, 210, ${alpha.toFixed(2)})`
              : `rgba(243, 213, 135, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = isLight
              ? `rgba(16, 21, 38, ${alpha.toFixed(2)})`
              : `rgba(165, 190, 232, ${alpha.toFixed(2)})`;
          }
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, radiusPx, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      // 1. Back hemisphere containment particles
      drawParticleHalf(false);

      // 2. Vertical 3D Data-Bus Conduits threading all 3 Server Tiers
      CONDUIT_OFFSETS.forEach(([ox, oz]) => {
        const topP = project3D(rotate3D({ x: ox, y: -0.44, z: oz }, yaw, pitch), cx, cy, scale, camDist);
        const botP = project3D(rotate3D({ x: ox, y: 0.50, z: oz }, yaw, pitch), cx, cy, scale, camDist);
        ctx.strokeStyle = isLight ? "rgba(0, 22, 210, 0.26)" : "rgba(147, 197, 253, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(topP.sx, topP.sy);
        ctx.lineTo(botP.sx, botP.sy);
        ctx.stroke();
      });

      // 3. Three 3D Extruded Server Slabs (draw bottom -> middle -> top cleanly)
      for (let tIdx = SERVER_TIERS.length - 1; tIdx >= 0; tIdx--) {
        drawSlab(SERVER_TIERS[tIdx], yaw, pitch, cx, cy, scale, camDist, isLight);
      }

      // Vertical clean internal telemetry packets moving smoothly inside conduits
      packets.forEach((pk) => {
        const [ox, oz] = CONDUIT_OFFSETS[pk.colIdx];
        const py = -0.40 + pk.t * 0.86;
        const p = project3D(rotate3D({ x: ox, y: py, z: oz }, yaw, pitch), cx, cy, scale, camDist);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.2 * p.persp, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? "#0016d2" : "#93c5fd";
        ctx.fill();
      });

      // 4. Front hemisphere containment particles
      drawParticleHalf(true);

      // 5. Slow-Motion Curved 3D Attack Streams hitting the Hex Shield
      beams.forEach((bm, idx) => {
        const rOrigin = rotate3D(bm.origin, yaw * 0.5, pitch * 0.45);
        const rImpact = rotate3D(bm.impact, yaw * 0.65, pitch * 0.5);
        const pOrigin = project3D(rOrigin, cx, cy, scale, camDist);
        const pImpact = project3D(rImpact, cx, cy, scale, camDist);

        const mid: Vec3 = {
          x: (rOrigin.x + rImpact.x) * 0.54 + (idx % 2 === 0 ? 0.2 : -0.2),
          y: (rOrigin.y + rImpact.y) * 0.54 - 0.18,
          z: (rOrigin.z + rImpact.z) * 0.54,
        };
        const pMid = project3D(mid, cx, cy, scale, camDist);

        const headT = Math.min(1, bm.progress / 0.72);
        const tailT = Math.max(0, headT - 0.38);

        const sample = (t: number) => {
          const mt = 1 - t;
          return {
            x: mt * mt * pOrigin.sx + 2 * mt * t * pMid.sx + t * t * pImpact.sx,
            y: mt * mt * pOrigin.sy + 2 * mt * t * pMid.sy + t * t * pImpact.sy,
          };
        };

        // Faint vector path preview
        ctx.strokeStyle = isLight ? "rgba(180, 35, 24, 0.12)" : "rgba(248, 113, 113, 0.12)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(pOrigin.sx, pOrigin.sy);
        ctx.quadraticCurveTo(pMid.sx, pMid.sy, pImpact.sx, pImpact.sy);
        ctx.stroke();

        if (bm.progress < 0.78) {
          const pHead = sample(headT);
          const pTail = sample(tailT);
          const grad = ctx.createLinearGradient(pTail.x, pTail.y, pHead.x, pHead.y);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(
            1,
            isLight ? "rgba(180, 35, 24, 0.92)" : "rgba(248, 113, 113, 0.95)"
          );
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let k = 0; k <= 12; k++) {
            const pt = sample(tailT + ((headT - tailT) * k) / 12);
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pHead.x, pHead.y, 2.9, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? "#b42318" : "#fca5a5";
          ctx.fill();
        }

        // Crisp threat emitter tag (only 3 clean labels without crowding)
        if (idx < 3 && pOrigin.z > -0.8) {
          ctx.beginPath();
          ctx.arc(pOrigin.sx, pOrigin.sy, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? "#b42318" : "#f87171";
          ctx.fill();
          ctx.font = "500 9.5px ui-monospace, SFMono-Regular, monospace";
          ctx.fillStyle = isLight ? "rgba(16, 21, 38, 0.76)" : "rgba(220, 218, 210, 0.76)";
          ctx.fillText(bm.label, pOrigin.sx + 7, pOrigin.sy + 3);
        }
      });

      // 6. Slow-Expanding Hexagonal Deflection Ripples & Gold Embers
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        if (advance) {
          sw.radius += 0.0085;
          sw.alpha *= 0.945;
        }
        if (sw.alpha < 0.04) {
          shockwaves.splice(i, 1);
          continue;
        }
        const rPos = rotate3D(sw.pos, yaw * 0.65, pitch * 0.5);
        const p = project3D(rPos, cx, cy, scale, camDist);
        const rx = sw.radius * scale * 2.2 * p.persp;
        ctx.beginPath();
        ctx.ellipse(
          p.sx,
          p.sy,
          rx,
          Math.max(3, rx * (0.45 + Math.abs(rPos.z) * 0.5)),
          Math.atan2(rPos.y, rPos.x),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = isLight
          ? `rgba(0, 22, 210, ${sw.alpha.toFixed(2)})`
          : `rgba(243, 213, 135, ${sw.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.45;
        ctx.stroke();
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const em = embers[i];
        if (advance) {
          em.x += em.vx;
          em.y += em.vy;
          em.z += em.vz;
          em.alpha *= 0.94;
        }
        if (em.alpha < 0.05) {
          embers.splice(i, 1);
          continue;
        }
        const p = project3D(rotate3D(em, yaw * 0.65, pitch * 0.5), cx, cy, scale, camDist);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(154, 107, 22, ${em.alpha.toFixed(2)})`
          : `rgba(255, 240, 190, ${em.alpha.toFixed(2)})`;
        ctx.fill();
      }
    };

    const loop = () => {
      if (inView && !pausedRef.current && !reduceMotion) {
        tick += 1;
        drawFrame(true);
      } else {
        drawFrame(false);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    drawFrame(false);
    rafId = window.requestAnimationFrame(loop);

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
      <div className="relative h-[24rem] w-full sm:h-[29rem] lg:h-[33rem]">
        <canvas
          ref={canvasRef}
          aria-label="3D multi-tier application server architecture under live AI attack with autonomous shield deflection"
          className="block h-full w-full cursor-crosshair"
        />
      </div>

      {/* Minimal non-selector telemetry readout & single Pause 3D button */}
      <div className="relative z-20 -mt-2 inline-flex flex-wrap items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#0b0c0f]/75 px-3.5 py-1.5 backdrop-blur-md">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#f3d587]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#f3d587]" aria-hidden="true" />
          <span>AAS 3-TIER CORE · LIVE ATTACK DEFLECTION</span>
        </span>
        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play 3D system simulation" : "Pause 3D system simulation"}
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
