"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import {
  computeOpticalProgress,
  renderOpticalScene,
  type OpticalSceneKind,
} from "@/lib/aas-3d-engine";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerReducedMotionSnapshot() {
  return false;
}

interface AasOpticalViewportProps {
  kind: OpticalSceneKind;
  ariaLabel: string;
  activeIndex?: number;
  className?: string;
  canvasClassName?: string;
  buttonTone?: "dark" | "light" | "adaptive";
}

/**
 * Reusable interactive 3D optical viewport managing responsive DPR scaling,
 * IntersectionObserver viewport pausing, scroll-driven reveals, pointer scrub/tilt,
 * and WCAG-compliant Pause/Play control.
 */
export function AasOpticalViewport({
  kind,
  ariaLabel,
  activeIndex = 0,
  className = "",
  canvasClassName = "",
  buttonTone = "dark",
}: AasOpticalViewportProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );
  const [manualPause, setManualPause] = useState<boolean | null>(null);
  const paused = manualPause ?? reduceMotion;

  const pausedRef = useRef(paused);
  const themeRef = useRef(theme);
  const activeRef = useRef(activeIndex);
  const wakeupRef = useRef<() => void>(() => {});

  const isChart = kind === "escalation" || kind === "stress24h" || kind === "hardening";

  useEffect(() => {
    themeRef.current = theme;
    wakeupRef.current();
  }, [theme]);

  useEffect(() => {
    activeRef.current = activeIndex;
    wakeupRef.current();
  }, [activeIndex]);

  useEffect(() => {
    pausedRef.current = paused;
    wakeupRef.current();
  }, [paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let visible = false;
    let hasPainted = false;
    let rafId = 0;
    let prevNow = 0;
    let time = 0;
    let progress = 0;
    let target = 0;
    let mouseTilt = 0;
    let tilt = 0;
    let inspectX: number | null = null;

    const queue = () => {
      if (visible && !rafId && !document.hidden && width > 0 && height > 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const drawFrame = (dt: number) => {
      if (!width || !height) return;
      if (!pausedRef.current) time += dt;
      const smooth = pausedRef.current || !hasPainted ? 1 : 1 - Math.exp(-dt * 15);
      progress += (target - progress) * smooth;
      if (Math.abs(progress - target) < 0.0005) progress = target;
      tilt += (mouseTilt - tilt) * 0.14;
      hasPainted = true;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderOpticalScene(ctx, {
        kind,
        width,
        height,
        time,
        progress,
        tilt,
        active: activeRef.current,
        inspectX,
        isLight: themeRef.current === "light",
      });
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden || !width || !height) return;
      const dt = prevNow ? Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000)) : 1 / 60;
      prevNow = now;
      drawFrame(dt);

      const stillMoving = !pausedRef.current && (!isChart || progress !== target);
      if (stillMoving) queue();
    };

    const updateScroll = () => {
      inspectX = null;
      target = computeOpticalProgress(wrap, kind);
      if (pausedRef.current || !visible || !hasPainted) progress = target;
      queue();
    };

    const resize = () => {
      const nextW = wrap.clientWidth;
      const nextH = wrap.clientHeight;
      if (!nextW || !nextH) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      target = computeOpticalProgress(wrap, kind);
      if (!hasPainted) progress = target;
      prevNow = performance.now();
      drawFrame(0);
      queue();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = visible;
        visible = entry?.isIntersecting ?? false;
        if (visible && !wasVisible) {
          prevNow = performance.now();
          target = computeOpticalProgress(wrap, kind);
          if (!hasPainted) progress = target;
          drawFrame(0);
          queue();
        }
      },
      { rootMargin: "90px" }
    );

    const ro = new ResizeObserver(resize);
    io.observe(wrap);
    ro.observe(wrap);

    const onPointerMove = (e: PointerEvent) => {
      if (isChart) {
        inspectX = e.clientX - canvas.getBoundingClientRect().left;
        if (!visible) return;
        drawFrame(0);
        queue();
        return;
      }
      if (e.pointerType === "mouse" && width > 0) {
        mouseTilt = (e.clientX - canvas.getBoundingClientRect().left) / width - 0.5;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isChart) return;
      inspectX = e.clientX - canvas.getBoundingClientRect().left;
      drawFrame(0);
      queue();
    };

    const onPointerLeave = () => {
      mouseTilt = 0;
      inspectX = null;
      drawFrame(0);
      queue();
    };

    const onVisibility = () => {
      prevNow = performance.now();
      if (!document.hidden) queue();
    };

    wakeupRef.current = () => {
      prevNow = performance.now();
      drawFrame(0);
      queue();
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);

    resize();

    return () => {
      wakeupRef.current = () => {};
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
    };
  }, [isChart, kind]);

  const useLightBtn =
    buttonTone === "light" || (buttonTone === "adaptive" && theme === "light");

  return (
    <div
      ref={wrapRef}
      className={`relative h-full w-full overflow-hidden isolation-auto ${className}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        style={{ touchAction: "pan-y pinch-zoom" }}
        className={`block h-full w-full ${isChart ? "cursor-crosshair" : ""} ${canvasClassName}`}
      />
      <button
        type="button"
        onClick={() => setManualPause(!paused)}
        aria-label={paused ? "Play animation" : "Pause animation"}
        className={`absolute top-2 right-2 z-10 grid h-7 w-7 place-items-center rounded-full border transition-opacity opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 ${
          useLightBtn
            ? "border-stone-900/15 bg-white/90 text-[#36383f] shadow-sm focus-visible:outline-[#9a6b16]"
            : "border-[#8193b4]/35 bg-[#131921]/85 text-[#e2e8f0] focus-visible:outline-[#f3d587]"
        }`}
      >
        {paused ? (
          <Play className="h-3 w-3 translate-x-[0.5px]" aria-hidden="true" />
        ) : (
          <Pause className="h-3 w-3" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
