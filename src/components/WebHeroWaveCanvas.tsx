"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface WebHeroWaveCanvasProps {
  className?: string;
  paused?: boolean;
  onTogglePause?: () => void;
}

function subscribeReducedMotion(callback: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function createSoftMistSprite(rgb: [number, number, number]): HTMLCanvasElement {
  const size = 32;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const half = size * 0.5;
  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  const [r, g, b] = rgb;
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.45)`);
  grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.12)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/**
 * Hero wave background mirroring the /us/meta-ads topology with a soft, understated
 * near-white platinum mist aesthetic so the foreground 3D hardware architecture pops cleanly.
 */
export function WebHeroWaveCanvas({
  className = "",
  paused = false,
  onTogglePause,
}: WebHeroWaveCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const isLight = theme === "light";

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const pausedRef = useRef(paused || reducedMotion);
  const isLightRef = useRef(isLight);

  useEffect(() => {
    pausedRef.current = paused || reducedMotion;
  }, [paused, reducedMotion]);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Soft, muted near-white / platinum-mist sprites in dark mode; delicate slate-taupe in light mode
    const darkSprites = [
      createSoftMistSprite([112, 118, 130]), // muted graphite mist
      createSoftMistSprite([178, 183, 194]), // soft silver mist
      createSoftMistSprite([222, 224, 228]), // pale snow mist
      createSoftMistSprite([246, 245, 242]), // soft warm white peak
    ];
    const lightSprites = [
      createSoftMistSprite([110, 114, 122]), // soft cool slate
      createSoftMistSprite([138, 132, 120]), // warm stone mist
      createSoftMistSprite([156, 136, 104]), // gentle muted champagne
    ];

    const mobile = typeof window !== "undefined" && window.innerWidth < 768;
    const cols = mobile ? 52 : 82;
    const rows = mobile ? 34 : 50;
    const total = cols * rows;

    const gx = new Float32Array(total);
    const gz = new Float32Array(total);
    const seed = new Float32Array(total);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        gx[idx] = c / (cols - 1);
        gz[idx] = r / (rows - 1);
        seed[idx] = ((r * 73 + c * 151) % 997) / 997;
        idx++;
      }
    }

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let elapsed = 1.25;
    let lastTs = performance.now();

    const drawFrame = () => {
      const light = isLightRef.current;
      const aspect = cssW / Math.max(1, cssH);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";

      const pitch = 0.44 + (mouseCurrent.y - 0.5) * 0.16;
      const yaw = -0.18 + (mouseCurrent.x - 0.5) * 0.22;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const ridgeShift = Math.sin(elapsed * 0.45) * 0.35;
      const pulseMod = (elapsed * 0.65) % 2.8;
      const sprites = light ? lightSprites : darkSprites;

      for (let i = 0; i < total; i++) {
        const u = gx[i];
        const v = gz[i];
        const x = (u - 0.5) * 4.6;
        const z = (v - 0.5) * 3.5;

        const wave1 = Math.sin(x * 1.55 - elapsed * 1.05 + z * 0.85) * 0.25;
        const wave2 = Math.cos(z * 1.95 + elapsed * 0.8 - x * 0.65) * 0.18;
        const ridgeX = x - 0.65 + ridgeShift;
        const ridgeZ = z + 0.15;
        const ridge = Math.exp(-(ridgeX * ridgeX) * 1.15 - ridgeZ * ridgeZ * 1.25) * 0.62;
        const pdx = x - 0.55;
        const pdz = z + 0.1;
        const pulseDist = Math.hypot(pdx, pdz) - pulseMod;
        const pulse = Math.exp(-(pulseDist * pulseDist) * 9.0);
        const y = wave1 + wave2 + ridge + pulse * 0.2 - 0.15;

        const rx = cy * x + sy * z;
        const rz = -sy * x + cy * z;
        const ry = cp * y - sp * rz;
        const rz2 = sp * y + cp * rz + 2.7;

        const persp = 1.75 / Math.max(0.45, rz2);
        const ndcX = (rx * persp) / aspect;
        const ndcY = ry * persp + 0.1;
        if (ndcX < -1.15 || ndcX > 1.15 || ndcY < -1.15 || ndcY > 1.15) continue;

        const sx = (ndcX * 0.5 + 0.5) * cssW;
        const syScreen = (0.5 - ndcY * 0.5) * cssH;

        const distFade = light
          ? smoothstep(5.8, 1.0, rz2) * smoothstep(0.35, 0.95, rz2)
          : smoothstep(5.0, 1.2, rz2) * smoothstep(0.45, 1.15, rz2);
        if (distFade <= 0.02) continue;

        const energy = Math.min(
          1,
          Math.max(0, ridge * 1.55 + pulse * 1.1 + smoothstep(-0.08, 0.45, y + 0.15) * 0.42)
        );
        const flicker = 0.84 + 0.16 * Math.sin(elapsed * 1.4 + seed[i] * 12.0);
        // Subtle, soft mist opacity so waves frame the 3D focal point delicately
        const alpha = light
          ? Math.min(0.34, (0.14 + energy * 0.22) * distFade)
          : Math.min(0.38, (0.14 + energy * 0.28) * distFade * flicker);
        if (alpha <= 0.015) continue;

        const baseRadius = (light ? 1.45 + energy * 1.35 : 1.5 + energy * 1.75) * persp * 1.38;
        const radius = Math.min(light ? 5.6 : 6.4, Math.max(1.2, baseRadius));
        const mixVal = Math.min(1, u * 0.72 + energy * 0.28);

        let spriteIdx = 0;
        if (light) {
          spriteIdx = energy > 0.65 ? 2 : mixVal > 0.45 || energy > 0.3 ? 1 : 0;
        } else {
          spriteIdx = energy > 0.8 ? 3 : energy > 0.45 ? 2 : mixVal > 0.32 ? 1 : 0;
        }

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[spriteIdx], sx - radius, syScreen - radius, radius * 2, radius * 2);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, rect.width < 768 ? 1.35 : 1.75);
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      drawFrame();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseTarget.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let tabVisible = !document.hidden;
    const onVisibility = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    let prevLight = isLightRef.current;

    const loop = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const themeChanged = prevLight !== isLightRef.current;
      prevLight = isLightRef.current;

      if (inView && tabVisible) {
        const shouldStep = !pausedRef.current;
        if (shouldStep || themeChanged) {
          if (shouldStep) elapsed += dt;
          mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.06;
          mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.06;
          drawFrame();
        }
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="meta-hero-bg absolute inset-0" />
      <div className="hero-grid-overlay absolute inset-0 opacity-25" aria-hidden="true" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-90"
        aria-hidden="true"
      />

      <div aria-hidden="true" className="meta-hero-veil absolute inset-0" />
      <div aria-hidden="true" className="meta-hero-fade absolute inset-x-0 bottom-0 h-44" />
      <div className="noise-overlay absolute inset-0" aria-hidden="true" />

      {onTogglePause && !reducedMotion && (
        <button
          type="button"
          onClick={onTogglePause}
          className="pointer-events-auto absolute bottom-6 right-5 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0d0d10]/80 px-3 py-1.5 text-[11px] font-medium tracking-wide text-stone-300 backdrop-blur-md transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 md:right-8"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span>Play 3D</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span>Pause 3D</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
