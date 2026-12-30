"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import {
  computeOpticalProgress,
  hitTestOpticalScene,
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
  onSelectIndex?: (idx: number) => void;
  className?: string;
  canvasClassName?: string;
  buttonTone?: "dark" | "light" | "adaptive";
}

/**
 * Interactive 3D optical viewport managing responsive DPR scaling,
 * IntersectionObserver pausing, smooth eased state/cursor damping,
 * 2-axis tilt, click pulses, and bidirectional target selection.
 */
export function AasOpticalViewport({
  kind,
  ariaLabel,
  activeIndex = 0,
  onSelectIndex,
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
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const paused = manualPause ?? reduceMotion;

  const pausedRef = useRef(paused);
  const themeRef = useRef(theme);
  const activeRef = useRef(activeIndex);
  const selectCbRef = useRef(onSelectIndex);
  const triggerPulseRef = useRef<() => void>(() => {});
  const wakeupRef = useRef<() => void>(() => {});

  const isChart = kind === "escalation" || kind === "stress24h" || kind === "hardening";

  useEffect(() => {
    themeRef.current = theme;
    wakeupRef.current();
  }, [theme]);

  useEffect(() => {
    selectCbRef.current = onSelectIndex;
  }, [onSelectIndex]);

  useEffect(() => {
    const changed = activeRef.current !== activeIndex;
    activeRef.current = activeIndex;
    if (changed && kind === "trace") triggerPulseRef.current();
    wakeupRef.current();
  }, [activeIndex, kind]);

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
    let mouseTiltX = 0;
    let mouseTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let activeSmooth = activeRef.current;
    let pulse = 1.6;
    let targetInspectX: number | null = null;
    let smoothInspectX: number | null = null;
    let pointerX: number | null = null;
    let pointerY: number | null = null;
    let hoveredIdx: number | null = null;

    const queue = () => {
      if (visible && !rafId && !document.hidden && width > 0 && height > 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    triggerPulseRef.current = () => {
      pulse = 0;
      queue();
    };

    const drawFrame = (dt: number) => {
      if (!width || !height) return;
      if (!pausedRef.current) {
        time += dt;
        if (pulse < 1.55) pulse += dt * 1.15;
      }

      const dampFast = pausedRef.current || !hasPainted ? 1 : 1 - Math.exp(-dt * 14);
      const dampTilt = pausedRef.current || !hasPainted ? 1 : 1 - Math.exp(-dt * 9.5);

      progress += (target - progress) * dampFast;
      if (Math.abs(progress - target) < 0.0005) progress = target;

      tiltX += (mouseTiltX - tiltX) * dampTilt;
      tiltY += (mouseTiltY - tiltY) * dampTilt;

      activeSmooth += (activeRef.current - activeSmooth) * (pausedRef.current ? 1 : 1 - Math.exp(-dt * 9));
      if (Math.abs(activeRef.current - activeSmooth) < 0.001) activeSmooth = activeRef.current;

      if (targetInspectX === null) {
        smoothInspectX = null;
      } else if (smoothInspectX === null || pausedRef.current) {
        smoothInspectX = targetInspectX;
      } else {
        smoothInspectX += (targetInspectX - smoothInspectX) * (1 - Math.exp(-dt * 18));
      }

      hasPainted = true;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderOpticalScene(ctx, {
        kind,
        width,
        height,
        time,
        progress,
        tiltX,
        tiltY,
        active: activeRef.current,
        activeSmooth,
        pulse,
        inspectX: smoothInspectX,
        hoveredIdx,
        isLight: themeRef.current === "light",
      });
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden || !width || !height) return;
      const dt = prevNow ? Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000)) : 1 / 60;
      prevNow = now;
      drawFrame(dt);

      if (!pausedRef.current) queue();
    };

    const updateScroll = () => {
      targetInspectX = null;
      smoothInspectX = null;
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

    const updatePointerHit = () => {
      hoveredIdx = hitTestOpticalScene(kind, width, height, pointerX, pointerY);
      const canClickTarget =
        Boolean(selectCbRef.current) &&
        hoveredIdx !== null &&
        (kind === "offense" || (kind === "radar" && hoveredIdx < 3));
      setHoverInteractive(Boolean(canClickTarget || kind === "hero"));
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerX = px;
      pointerY = py;

      if (isChart) {
        targetInspectX = px;
        if (!visible) return;
        drawFrame(0);
        queue();
        return;
      }

      if (e.pointerType === "mouse" && width > 0 && height > 0) {
        mouseTiltX = px / width - 0.5;
        mouseTiltY = py / height - 0.5;
      }
      updatePointerHit();
      queue();
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerX = px;
      pointerY = py;

      if (isChart) {
        targetInspectX = px;
        smoothInspectX = px;
        drawFrame(0);
        queue();
        return;
      }

      if (kind === "hero") {
        pulse = 0;
        drawFrame(0);
        queue();
        return;
      }

      const hit = hitTestOpticalScene(kind, width, height, px, py);
      if (hit !== null && selectCbRef.current) {
        if (kind === "offense") {
          selectCbRef.current(Math.floor(hit / 2));
        } else if (kind === "radar" && hit < 3) {
          selectCbRef.current(hit);
        } else if (kind === "trace" && hit < 3) {
          selectCbRef.current(hit);
        }
      }
    };

    const onPointerLeave = () => {
      mouseTiltX = 0;
      mouseTiltY = 0;
      targetInspectX = null;
      pointerX = null;
      pointerY = null;
      hoveredIdx = null;
      setHoverInteractive(false);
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
      triggerPulseRef.current = () => {};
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

  const cursorClass = isChart
    ? "cursor-crosshair"
    : hoverInteractive
      ? "cursor-pointer"
      : "";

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
        className={`block h-full w-full ${cursorClass} ${canvasClassName}`}
      />
      <button
        type="button"
        onClick={() => setManualPause(!paused)}
        aria-label={paused ? "Play animation" : "Pause animation"}
        className={`absolute top-2.5 right-3 z-10 grid h-7 w-7 place-items-center rounded-full border transition-opacity opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 ${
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
