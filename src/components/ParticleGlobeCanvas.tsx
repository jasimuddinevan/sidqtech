"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import createGlobe, { type Arc, type Marker } from "cobe";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface HubCity {
  id: string;
  name: string;
  region: string;
  timezone: string;
  focus: string;
  overlap: string;
  phi: number;
  location: [number, number];
  size: number;
}

const HUB_CITIES: readonly HubCity[] = [
  {
    id: "ny",
    name: "New York",
    region: "Americas Hub",
    timezone: "UTC-5 · EST/EDT",
    focus: "DTC, SaaS & B2B paid acquisition pacing",
    overlap: "Daily North America review window",
    phi: -1.35,
    location: [40.7128, -74.006],
    size: 0.058,
  },
  {
    id: "la",
    name: "Los Angeles",
    region: "West Coast",
    timezone: "UTC-8 · PST/PDT",
    focus: "Creator-led UGC & brand creative testing",
    overlap: "Pacific afternoon briefing support",
    phi: -2.05,
    location: [34.0522, -118.2437],
    size: 0.044,
  },
  {
    id: "lon",
    name: "London",
    region: "Europe Hub",
    timezone: "UTC+0 · GMT/BST",
    focus: "Cross-border Meta scale & technical SEO",
    overlap: "UK & EU full business-day overlap",
    phi: -0.05,
    location: [51.5074, -0.1278],
    size: 0.06,
  },
  {
    id: "dxb",
    name: "Dubai",
    region: "MENA Hub",
    timezone: "UTC+4 · GST",
    focus: "High-AOV regional e-commerce scaling",
    overlap: "MENA & South Asia bridge hours",
    phi: 0.95,
    location: [25.2048, 55.2708],
    size: 0.054,
  },
  {
    id: "dac",
    name: "Dhaka",
    region: "Engineering Hub",
    timezone: "UTC+6 · BST",
    focus: "Core software SEO, Next.js & CAPI engineering",
    overlap: "Dedicated build & QA sprint desk",
    phi: 1.55,
    location: [23.8103, 90.4125],
    size: 0.054,
  },
  {
    id: "sin",
    name: "Singapore",
    region: "SEA Hub",
    timezone: "UTC+8 · SGT",
    focus: "Multi-market SaaS attribution & analytics",
    overlap: "APAC morning reporting window",
    phi: 1.82,
    location: [1.3521, 103.8198],
    size: 0.048,
  },
  {
    id: "tyo",
    name: "Tokyo",
    region: "East Asia Hub",
    timezone: "UTC+9 · JST",
    focus: "Landing conversion speed & creative sprints",
    overlap: "APAC mid-day performance checks",
    phi: 2.42,
    location: [35.6762, 139.6503],
    size: 0.052,
  },
  {
    id: "syd",
    name: "Sydney",
    region: "Oceania Hub",
    timezone: "UTC+10 · AEST",
    focus: "E-commerce lifecycle & margin retention",
    overlap: "ANZ launch & weekly pacing reviews",
    phi: 2.65,
    location: [-33.8688, 151.2093],
    size: 0.044,
  },
];

// Omit `id` on markers and arcs so cobe skips its layout-thrashing hidden DOM anchor & <style> loop.
const LABEL_CITIES = HUB_CITIES.filter((city) => city.id !== "la");
const BASE_MARKERS: Marker[] = HUB_CITIES.map((city) => ({
  location: city.location,
  size: city.size,
}));

interface RouteDef {
  from: [number, number];
  to: [number, number];
  speed: number;
  offset: number;
}

const GLOBAL_ROUTES: readonly RouteDef[] = [
  { from: [40.7128, -74.006], to: [51.5074, -0.1278], speed: 0.16, offset: 0.0 },
  { from: [51.5074, -0.1278], to: [25.2048, 55.2708], speed: 0.14, offset: 0.25 },
  { from: [25.2048, 55.2708], to: [23.8103, 90.4125], speed: 0.18, offset: 0.45 },
  { from: [23.8103, 90.4125], to: [1.3521, 103.8198], speed: 0.17, offset: 0.15 },
  { from: [1.3521, 103.8198], to: [35.6762, 139.6503], speed: 0.15, offset: 0.6 },
  { from: [1.3521, 103.8198], to: [-33.8688, 151.2093], speed: 0.13, offset: 0.78 },
  { from: [34.0522, -118.2437], to: [40.7128, -74.006], speed: 0.18, offset: 0.35 },
  { from: [25.7617, -80.1918], to: [51.5074, -0.1278], speed: 0.13, offset: 0.5 },
];

const GLOBE_RADIUS = 0.8;
const MARKER_ELEVATION = 0.025;
const GLOBE_SCALE = 1.04;
const CARD_WIDTH = 248;
const CARD_HEIGHT = 148;

/** Exact cobe v2 spherical projection (flatten = 0, offset = [0, 0], square box). */
function projectCity(
  location: [number, number],
  phi: number,
  theta: number
): { x: number; y: number; visible: boolean } {
  const lat = (location[0] * Math.PI) / 180;
  const lon = (location[1] * Math.PI) / 180 - Math.PI;
  const cLat = Math.cos(lat);
  const r = GLOBE_RADIUS + MARKER_ELEVATION;

  const p0 = -cLat * Math.cos(lon) * r;
  const p1 = Math.sin(lat) * r;
  const p2 = cLat * Math.sin(lon) * r;

  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  const rx = cp * p0 + sp * p2;
  const ry = p1;
  const rz = cp * p2 - sp * p0;

  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const gy = ct * ry - st * rz;
  const gz = st * ry + ct * rz;

  return {
    x: (rx * GLOBE_SCALE + 1) / 2,
    y: (-gy * GLOBE_SCALE + 1) / 2,
    visible: gz > 0.04,
  };
}

function computeDetailOffset(
  px: number,
  py: number,
  boxSize: number
): { left: number; top: number } {
  const gap = 16;
  const preferLeft = px > boxSize * 0.52;
  const rawX = preferLeft ? px - CARD_WIDTH - gap : px + gap;
  const rawY = py - 24;
  return {
    left: Math.max(-24, Math.min(boxSize - CARD_WIDTH + 24, rawX)),
    top: Math.max(8, Math.min(boxSize - CARD_HEIGHT - 8, rawY)),
  };
}

function buildAnimatedArcs(elapsed: number): Arc[] {
  return GLOBAL_ROUTES.map((route) => {
    const t = (elapsed * route.speed + route.offset) % 1.35;
    const head = Math.min(1, t);
    const tail = Math.max(0, t - 0.52);
    return {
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
  const sphereBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const detailPosRef = useRef<HTMLDivElement>(null);
  const cityPosRef = useRef<Record<string, { px: number; py: number; visible: boolean }>>({});
  const activeCityIdRef = useRef<string | null>(null);
  const pausedRef = useRef(false);
  const focusPhiRef = useRef<number | null>(focusPhi);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [pinnedCityId, setPinnedCityId] = useState<string | null>(null);
  const theme = useTheme();
  const isLight = theme === "light";

  const activeCityId = pinnedCityId ?? hoveredCityId;
  const activeCity = HUB_CITIES.find((c) => c.id === activeCityId) ?? null;

  useEffect(() => {
    activeCityIdRef.current = activeCityId;
    pausedRef.current = isPaused || Boolean(activeCityId);
    for (const city of LABEL_CITIES) {
      const btn = labelRefs.current[city.id];
      const pos = cityPosRef.current[city.id];
      if (!btn || !pos) continue;
      if (!pos.visible) {
        btn.style.opacity = "0";
        btn.style.pointerEvents = "none";
      } else if (activeCityId && city.id !== activeCityId) {
        btn.style.opacity = "0.14";
        btn.style.pointerEvents = "none";
      } else {
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
      }
    }
    if (activeCityId) {
      const box = sphereBoxRef.current;
      const pos = cityPosRef.current[activeCityId];
      const detailEl = detailPosRef.current;
      if (box && pos && detailEl) {
        const { left, top } = computeDetailOffset(pos.px, pos.py, box.clientWidth || 480);
        detailEl.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
      }
    }
  }, [isPaused, activeCityId]);

  useEffect(() => {
    focusPhiRef.current = focusPhi;
  }, [focusPhi]);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    const stage = stageRef.current;
    const sphereBox = sphereBoxRef.current;
    const canvas = canvasRef.current;
    if (!stage || !sphereBox || !canvas) return;

    const getSize = () => {
      const rect = stage.getBoundingClientRect();
      return Math.max(280, Math.min(Math.floor(rect.width), Math.floor(rect.height), 560));
    };

    let size = getSize();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let phi = -1.25;
    let theta = 0.24;
    let velPhi = 0;
    let velTheta = 0;
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const syncLabelsAndCard = (boxSize: number) => {
      if (boxSize <= 0) return;
      const activeId = activeCityIdRef.current;
      for (const city of LABEL_CITIES) {
        const proj = projectCity(city.location, phi, theta);
        const px = proj.x * boxSize;
        const py = proj.y * boxSize;
        cityPosRef.current[city.id] = { px, py, visible: proj.visible };

        const btn = labelRefs.current[city.id];
        if (btn) {
          btn.style.transform = `translate3d(${px.toFixed(2)}px, ${(py - 10).toFixed(2)}px, 0) translate(-50%, -100%)`;
          if (!proj.visible) {
            btn.style.opacity = "0";
            btn.style.pointerEvents = "none";
          } else if (activeId && city.id !== activeId) {
            btn.style.opacity = "0.14";
            btn.style.pointerEvents = "none";
          } else {
            btn.style.opacity = "1";
            btn.style.pointerEvents = "auto";
          }
        }
      }

      const detailEl = detailPosRef.current;
      if (activeId && detailEl) {
        const pos = cityPosRef.current[activeId];
        if (pos) {
          const { left, top } = computeDetailOffset(pos.px, pos.py, boxSize);
          detailEl.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
        }
      }
    };

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi,
      theta,
      shading: isLight ? 0.15 : 1,
      dark: isLight ? 0 : 1,
      diffuse: isLight ? 1.0 : 1.45,
      mapSamples: size < 380 ? 11000 : 16000,
      mapBrightness: isLight ? 3.2 : 4.8,
      mapBaseBrightness: isLight ? 0 : 0.06,
      baseColor: isLight ? [0.95, 0.94, 0.90] : [0.14, 0.15, 0.18],
      mapColor: isLight ? [0.28, 0.3, 0.34] : [0.68, 0.7, 0.74],
      mapFade: isLight ? 0.18 : 0,
      markerColor: isLight ? [0.68, 0.45, 0.08] : [0.92, 0.9, 0.85],
      glowColor: isLight ? [0.92, 0.89, 0.82] : [0.4, 0.42, 0.48],
      arcColor: isLight ? [0.68, 0.45, 0.08] : [0.96, 0.82, 0.46],
      arcWidth: 0.48,
      arcHeight: 0.28,
      markerElevation: MARKER_ELEVATION,
      scale: GLOBE_SCALE,
      opacity: isLight ? 1 : 0.96,
      markers: BASE_MARKERS,
      arcs: GLOBAL_ROUTES.map((r) => ({ from: r.from, to: r.to, progress: [0, 1] })),
    });

    // Position labels on frame 0 before first tick
    syncLabelsAndCard(sphereBox.clientWidth || size);

    const resizeObserver = new ResizeObserver(() => {
      const next = getSize();
      if (Math.abs(next - size) > 2) {
        size = next;
        globe.update({ width: size * dpr, height: size * dpr });
      }
      syncLabelsAndCard(sphereBox.clientWidth || size);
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
              phi += (ambient ? 0.1 : 0.17) * delta + velPhi;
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
        syncLabelsAndCard(sphereBox.clientWidth || size);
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

  const positionCardNow = (cityId: string) => {
    const box = sphereBoxRef.current;
    const pos = cityPosRef.current[cityId];
    const detailEl = detailPosRef.current;
    if (box && pos && detailEl) {
      const { left, top } = computeDetailOffset(pos.px, pos.py, box.clientWidth || 480);
      detailEl.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
    }
  };

  return (
    <div
      ref={stageRef}
      onClick={() => setPinnedCityId(null)}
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

      {/* Built-in Vercel COBE v2 WebGL Globe + GPU-synced city labels */}
      <div
        ref={sphereBoxRef}
        className={`relative aspect-square ${
          ambient ? "w-full max-w-[560px]" : "w-[min(92vw,512px)] max-h-[512px] max-w-[512px]"
        }`}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Interactive 3D global client coverage globe"
        />

        {/* Smooth 60fps GPU-projected city buttons (zero CSS anchor thrashing) */}
        {showLabels &&
          LABEL_CITIES.map((city) => {
            const isSelected = activeCityId === city.id;
            return (
              <button
                key={city.id}
                ref={(el) => {
                  labelRefs.current[city.id] = el;
                }}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseEnter={() => {
                  setHoveredCityId(city.id);
                  positionCardNow(city.id);
                }}
                onMouseLeave={() => setHoveredCityId((prev) => (prev === city.id ? null : prev))}
                onFocus={() => {
                  setHoveredCityId(city.id);
                  positionCardNow(city.id);
                }}
                onBlur={() => setHoveredCityId((prev) => (prev === city.id ? null : prev))}
                onClick={(e) => {
                  e.stopPropagation();
                  setPinnedCityId((prev) => (prev === city.id ? null : city.id));
                  focusPhiRef.current = city.phi;
                  positionCardNow(city.id);
                }}
                aria-expanded={isSelected}
                aria-label={`${city.name} hub details`}
                className={`cobe-city-label left-0 top-0 hidden cursor-pointer will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:inline-flex ${
                  isSelected ? "cobe-city-label-active" : ""
                }`}
                style={{ position: "absolute", opacity: 0 }}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isSelected
                      ? "bg-[#f3d587] shadow-[0_0_8px_rgba(243,213,135,0.95)]"
                      : "bg-white shadow-[0_0_6px_rgba(255,255,255,0.85)]"
                  }`}
                />
                <span>{city.name}</span>
              </button>
            );
          })}

        {/* Transparent, low-radius City Hub Detail Card anchored directly beside hovered city */}
        <div
          ref={detailPosRef}
          className="pointer-events-none absolute left-0 top-0 z-30 will-change-transform"
          style={{ width: `${CARD_WIDTH}px` }}
        >
          <AnimatePresence mode="wait">
            {activeCity && (
              <motion.div
                key={activeCity.id}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6, scale: 0.98 }
                }
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, scale: 0.98 }
                }
                transition={{
                  duration: reducedMotion ? 0.1 : 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className={`cobe-detail-card pointer-events-auto rounded-md border p-3.5 backdrop-blur-md ${
                  isLight
                    ? "border-stone-900/16 bg-[#f5f3ee]/45 text-[#141519]"
                    : "border-white/18 bg-[#08080a]/30 text-[#faf9f6]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className={`font-sans text-[11px] font-medium tracking-[0.03em] ${
                        isLight ? "text-[#9a6b16]" : "text-[#f3d587]"
                      }`}
                    >
                      {activeCity.region}
                    </p>
                    <p className="mt-0.5 font-display text-[15px] font-medium tracking-[-0.01em]">
                      {activeCity.name}
                    </p>
                  </div>
                  {pinnedCityId === activeCity.id && (
                    <button
                      type="button"
                      onClick={() => setPinnedCityId(null)}
                      aria-label="Close hub details"
                      className={`inline-flex h-5 w-5 items-center justify-center rounded border transition ${
                        isLight
                          ? "border-stone-900/16 text-stone-700 hover:bg-stone-900/5"
                          : "border-white/18 text-stone-300 hover:bg-white/10"
                      }`}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <p
                  className={`mt-1.5 font-sans text-[12px] font-normal leading-[1.52] ${
                    isLight ? "text-[#2c2e34]" : "text-[#e6e4dc]"
                  }`}
                >
                  {activeCity.focus}
                </p>
                <div
                  className={`mt-2.5 space-y-0.5 border-t pt-2 font-sans text-[11px] ${
                    isLight
                      ? "border-stone-900/14 text-[#4c4e56]"
                      : "border-white/14 text-[#c6c3ba]"
                  }`}
                >
                  <p className="font-medium">{activeCity.timezone}</p>
                  <p>{activeCity.overlap}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
