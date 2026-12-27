"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import createGlobe, { type Arc, type Marker } from "cobe";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface HubCity {
  id: string;
  name: string;
  location: [number, number];
  size: number;
}

const HUB_CITIES: readonly HubCity[] = [
  { id: "ny", name: "New York", location: [40.7128, -74.006], size: 0.058 },
  { id: "la", name: "Los Angeles", location: [34.0522, -118.2437], size: 0.044 },
  { id: "lon", name: "London", location: [51.5074, -0.1278], size: 0.06 },
  { id: "dxb", name: "Dubai", location: [25.2048, 55.2708], size: 0.054 },
  { id: "dac", name: "Dhaka", location: [23.8103, 90.4125], size: 0.054 },
  { id: "sin", name: "Singapore", location: [1.3521, 103.8198], size: 0.048 },
  { id: "tyo", name: "Tokyo", location: [35.6762, 139.6503], size: 0.052 },
  { id: "syd", name: "Sydney", location: [-33.8688, 151.2093], size: 0.044 },
];

const BASE_MARKERS: Marker[] = HUB_CITIES.map((city) => ({
  id: city.id,
  location: city.location,
  size: city.size,
}));

interface RouteDef {
  id: string;
  from: [number, number];
  to: [number, number];
  speed: number;
  offset: number;
}

const GLOBAL_ROUTES: readonly RouteDef[] = [
  { id: "ny-lon", from: [40.7128, -74.006], to: [51.5074, -0.1278], speed: 0.22, offset: 0.0 },
  { id: "lon-dxb", from: [51.5074, -0.1278], to: [25.2048, 55.2708], speed: 0.19, offset: 0.25 },
  { id: "dxb-dac", from: [25.2048, 55.2708], to: [23.8103, 90.4125], speed: 0.26, offset: 0.45 },
  { id: "dac-sin", from: [23.8103, 90.4125], to: [1.3521, 103.8198], speed: 0.24, offset: 0.15 },
  { id: "sin-tyo", from: [1.3521, 103.8198], to: [35.6762, 139.6503], speed: 0.21, offset: 0.6 },
  { id: "sin-syd", from: [1.3521, 103.8198], to: [-33.8688, 151.2093], speed: 0.18, offset: 0.78 },
  { id: "la-ny", from: [34.0522, -118.2437], to: [40.7128, -74.006], speed: 0.25, offset: 0.35 },
  { id: "mia-lon", from: [25.7617, -80.1918], to: [51.5074, -0.1278], speed: 0.17, offset: 0.5 },
];

function buildAnimatedArcs(elapsed: number): Arc[] {
  return GLOBAL_ROUTES.map((route) => {
    const t = (elapsed * route.speed + route.offset) % 1.35;
    const head = Math.min(1, t);
    const tail = Math.max(0, t - 0.52);
    return {
      id: route.id,
      from: route.from,
      to: route.to,
      progress: [tail, head],
    };
  });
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

interface ParticleGlobeCanvasProps {
  className?: string;
  ambient?: boolean;
  showControls?: boolean;
  showLabels?: boolean;
  focusPhi?: number | null;
}

export function ParticleGlobeCanvas({
  className = "",
  ambient = false,
  showControls = true,
  showLabels = true,
  focusPhi = null,
}: ParticleGlobeCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const focusPhiRef = useRef<number | null>(focusPhi);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const theme = useTheme();
  const isLight = theme === "light";

  useEffect(() => {
    focusPhiRef.current = focusPhi;
  }, [focusPhi]);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const getSize = () => {
      const rect = stage.getBoundingClientRect();
      return Math.max(280, Math.min(Math.floor(rect.width), Math.floor(rect.height), 560));
    };

    let size = getSize();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Start angled cleanly across North America / Atlantic / Europe / Dubai
    let phi = -1.25;
    let theta = 0.24;
    let velPhi = 0;
    let velTheta = 0;
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi,
      theta,
      shading: isLight ? 0.15 : 1,
      dark: isLight ? 0 : 1,
      diffuse: isLight ? 1.0 : 1.45,
      mapSamples: size < 380 ? 14000 : 22000,
      mapBrightness: isLight ? 3.2 : 7.2,
      mapBaseBrightness: isLight ? 0 : 0.08,
      baseColor: isLight ? [0.95, 0.94, 0.90] : [0.22, 0.19, 0.13],
      mapColor: isLight ? [0.34, 0.28, 0.18] : undefined,
      mapFade: isLight ? 0.18 : 0,
      markerColor: isLight ? [0.68, 0.45, 0.08] : [0.98, 0.80, 0.34],
      glowColor: isLight ? [0.92, 0.89, 0.82] : [0.46, 0.35, 0.17],
      arcColor: isLight ? [0.68, 0.45, 0.08] : [0.96, 0.78, 0.36],
      arcWidth: 0.48,
      arcHeight: 0.28,
      markerElevation: 0.025,
      scale: 1.04,
      opacity: isLight ? 1 : 0.96,
      markers: BASE_MARKERS,
      arcs: GLOBAL_ROUTES.map((r) => ({ id: r.id, from: r.from, to: r.to, progress: [0, 1] })),
    });

    const resizeObserver = new ResizeObserver(() => {
      const next = getSize();
      if (Math.abs(next - size) > 2) {
        size = next;
        globe.update({ width: size * dpr, height: size * dpr });
      }
    });
    resizeObserver.observe(stage);

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velPhi = 0;
      velTheta = 0;
      setIsDragging(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velPhi = dx * 0.0065;
      velTheta = dy * 0.0045;
      phi += velPhi;
      theta = Math.max(-0.42, Math.min(0.68, theta + velTheta));
    };

    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
    };

    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(stage);

    let tabVisible = !document.hidden;
    const onVisibility = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    const tick = (ts: number) => {
      const delta = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (inView && tabVisible) {
        if (!pausedRef.current && !reducedMotion) {
          elapsed += delta;
          if (!pointerDown) {
            if (focusPhiRef.current !== null) {
              const diff = focusPhiRef.current - phi;
              phi += diff * Math.min(1, delta * 3.8);
              if (Math.abs(diff) < 0.01) {
                focusPhiRef.current = null;
              }
            } else {
              phi += (ambient ? 0.14 : 0.22) * delta + velPhi;
            }
            theta = Math.max(-0.42, Math.min(0.68, theta + velTheta));
            velPhi *= 0.93;
            velTheta *= 0.93;
          }
        }
        globe.update({
          phi,
          theta,
          arcs: reducedMotion ? undefined : buildAnimatedArcs(elapsed),
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      globe.destroy();
    };
  }, [reducedMotion, isLight, ambient]);

  return (
    <div
      ref={stageRef}
      className={`relative flex h-full w-full items-center justify-center select-none ${
        ambient ? "bg-transparent" : isLight ? "bg-[#f5f3ee]" : "bg-[#080808]"
      } ${isDragging ? "cursor-grabbing" : "cursor-grab"} ${className}`}
    >
      {!ambient && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isLight
              ? "bg-[radial-gradient(circle_at_50%_50%,rgba(154,107,22,0.06)_0%,transparent_64%)]"
              : "bg-[radial-gradient(circle_at_50%_50%,rgba(217,164,65,0.09)_0%,rgba(120,84,28,0.04)_38%,transparent_68%)]"
          }`}
        />
      )}

      {/* Built-in Vercel COBE v2 WebGL Globe */}
      <div
        className={`relative aspect-square ${
          ambient ? "w-full max-w-[560px]" : "w-[min(92vw,512px)] max-h-[512px] max-w-[512px]"
        }`}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Interactive 3D global client coverage globe"
        />

        {/* Native CSS Anchor city labels synced automatically by cobe v2 */}
        {showLabels &&
          HUB_CITIES.filter((city) => city.id !== "la").map((city) => (
          <div
            key={city.id}
            className="cobe-city-label pointer-events-none hidden sm:flex"
            style={
              {
                positionAnchor: `--cobe-${city.id}`,
                opacity: `var(--cobe-visible-${city.id}, 0)`,
              } as React.CSSProperties
            }
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
            <span>{city.name}</span>
          </div>
        ))}
      </div>

      {/* Subtle corner controls */}
      {showControls && !reducedMotion && (
        <div className="pointer-events-auto absolute bottom-3 right-3 z-20 flex items-center gap-2 sm:bottom-4 sm:right-4">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500 sm:inline-block">
            Drag Globe
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPaused((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0e0e10]/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-neutral-300 backdrop-blur-md transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            {isPaused ? (
              <>
                <Play className="h-3 w-3 text-amber-300" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-amber-300" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
