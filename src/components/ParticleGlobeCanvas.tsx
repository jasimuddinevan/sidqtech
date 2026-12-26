"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

interface CityPin {
  name: string;
  lat: number;
  lng: number;
  hub?: boolean;
  labelOffset?: "above" | "below";
}

const GLOBAL_CITIES: readonly CityPin[] = [
  { name: "New York", lat: 40.71, lng: -74.01, hub: true },
  { name: "Los Angeles", lat: 34.05, lng: -118.24 },
  { name: "Miami", lat: 21.5, lng: -80.19, labelOffset: "below" },
  { name: "London", lat: 51.51, lng: -0.13, hub: true, labelOffset: "above" },
  { name: "Dubai", lat: 25.2, lng: 55.27, hub: true, labelOffset: "above" },
  { name: "Dhaka", lat: 23.81, lng: 90.41, hub: true, labelOffset: "below" },
  { name: "Singapore", lat: -1.5, lng: 103.82, hub: true, labelOffset: "below" },
  { name: "Tokyo", lat: 37.5, lng: 139.69, hub: true, labelOffset: "above" },
  { name: "Sydney", lat: -33.87, lng: 151.21 },
];

const VERTEX_SHADER = `
  attribute vec3 a_position;
  attribute float a_seed;
  attribute float a_size;
  attribute float a_isHalo;

  uniform float u_time;
  uniform float u_rotY;
  uniform float u_rotX;
  uniform float u_aspect;
  uniform float u_scale;
  uniform float u_dpr;

  varying float v_alpha;
  varying float v_warmth;
  varying float v_energy;

  vec3 rotateY(vec3 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  }

  vec3 rotateX(vec3 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  }

  void main() {
    vec3 p = a_position;

    // Gentle organic breathing ripple across the sphere surface
    float ripple = sin(p.x * 5.2 + u_time * 0.9) * cos(p.y * 4.8 - u_time * 0.7) * 0.018;
    float haloDrift = a_isHalo * (0.045 * sin(u_time * 0.55 + a_seed * 18.0));
    p = normalize(p) * (length(p) + ripple + haloDrift);

    // Subtle slow drift for outer atmospheric dust
    vec3 world = rotateY(p, u_rotY + a_isHalo * u_time * 0.06);
    world = rotateX(world, u_rotX);

    // Sweeping diagonal luminous equatorial energy band (inspired by motion.dev globe)
    float tiltWave = sin(u_time * 0.34) * 0.38 + 0.16;
    float bandCoord = p.y * cos(tiltWave) + p.z * sin(tiltWave);
    float sweepCenter = sin(u_time * 0.48) * 0.16;
    float bandDist = abs(bandCoord - sweepCenter);
    float bandCore = exp(-bandDist * bandDist * 26.0);
    float bandPulse = 0.78 + 0.22 * sin(p.x * 3.2 - u_time * 1.4 + a_seed * 6.28);

    // Slight radial pop on energized band particles
    world *= 1.0 + bandCore * 0.022 * (1.0 - a_isHalo);

    // Front/back depth shading
    float depth = smoothstep(-1.25, 1.05, world.z);
    float rim = pow(clamp(1.0 - abs(world.z) / max(length(world), 0.001), 0.0, 1.0), 1.65);

    // Secondary soft spotlight swirl
    float swirl = 0.5 + 0.5 * sin(p.x * 2.4 + p.y * 1.9 - u_time * 0.65);

    float energy = clamp(bandCore * bandPulse * 1.45 + rim * 0.65 + swirl * 0.22, 0.0, 1.0);
    float frontVis = mix(0.14, 1.0, pow(depth, 1.35));
    float haloVis = mix(0.5, 1.0, 0.5 + 0.5 * sin(u_time * 0.8 + a_seed * 31.4)) * 0.42;

    v_energy = energy;
    v_warmth = clamp(rim * 0.65 + (1.0 - depth) * 0.4 + (1.0 - bandCore) * 0.25, 0.0, 1.0);
    v_alpha = clamp(mix(frontVis * (0.42 + energy * 0.95), haloVis, a_isHalo), 0.0, 1.0);

    // Perspective projection
    float camZ = 3.1;
    float persp = 1.0 / (camZ - world.z);
    vec2 ndc = vec2((world.x * persp * u_scale) / u_aspect, world.y * persp * u_scale);
    gl_Position = vec4(ndc, -world.z * 0.1, 1.0);

    float baseSize = a_size * (0.95 + energy * 1.2) * persp * 3.25 * u_dpr;
    gl_PointSize = clamp(baseSize, 1.35, 9.5 * u_dpr);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float v_alpha;
  varying float v_warmth;
  varying float v_energy;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp luminous core with soft golden bloom falloff
    float core = smoothstep(0.5, 0.08, d);
    float hot = pow(core, 2.2);

    // Exact Warm Champagne Gold / Amber / Burnt Orange palette
    vec3 champagne = vec3(1.00, 0.94, 0.68);
    vec3 gold      = vec3(0.98, 0.76, 0.22);
    vec3 amber     = vec3(0.91, 0.48, 0.12);
    vec3 ember     = vec3(0.62, 0.22, 0.06);

    vec3 col = mix(gold, amber, smoothstep(0.18, 0.78, v_warmth));
    col = mix(col, ember, smoothstep(0.75, 1.0, v_warmth) * 0.55);
    col = mix(col, champagne, clamp(v_energy * 0.68 + hot * 0.35, 0.0, 1.0));

    gl_FragColor = vec4(col, v_alpha * core);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

// Deterministic pseudo-random helper for stable particle layout across renders
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function latLngToVec3(latDeg: number, lngDeg: number, radius = 1.0): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lng = (lngDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return [
    radius * cosLat * Math.sin(lng),
    radius * Math.sin(lat),
    radius * cosLat * Math.cos(lng),
  ];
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

const CITY_VECTORS = GLOBAL_CITIES.map((city) => ({
  ...city,
  pos: latLngToVec3(city.lat, city.lng, 1.035),
}));

export function ParticleGlobeCanvas({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || reducedMotion) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglReady(false);
      return;
    }
    gl.useProgram(program);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    // Build Fibonacci sphere surface + subtle atmospheric halo dust
    const isNarrow = window.innerWidth < 768;
    const sphereCount = isNarrow ? 5400 : 10800;
    const haloCount = isNarrow ? 700 : 1450;
    const totalCount = sphereCount + haloCount;

    const positions = new Float32Array(totalCount * 3);
    const seeds = new Float32Array(totalCount);
    const sizes = new Float32Array(totalCount);
    const isHalo = new Float32Array(totalCount);

    const rng = mulberry32(20261227);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < sphereCount; i++) {
      const y = 1 - (i / (sphereCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i + (rng() - 0.5) * 0.14;
      const rJitter = 0.985 + rng() * 0.03;

      positions[i * 3] = Math.cos(theta) * radiusAtY * rJitter;
      positions[i * 3 + 1] = y * rJitter;
      positions[i * 3 + 2] = Math.sin(theta) * radiusAtY * rJitter;

      seeds[i] = rng();
      sizes[i] = 0.72 + Math.pow(rng(), 2.2) * 1.45;
      isHalo[i] = 0.0;
    }

    for (let j = 0; j < haloCount; j++) {
      const i = sphereCount + j;
      const u = rng();
      const v = rng();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 1.08 + Math.pow(rng(), 1.6) * 0.58;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      seeds[i] = rng();
      sizes[i] = 0.6 + rng() * 0.95;
      isHalo[i] = 1.0;
    }

    const bindAttr = (name: string, data: Float32Array, size: number) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buffer;
    };

    const bufPos = bindAttr("a_position", positions, 3);
    const bufSeed = bindAttr("a_seed", seeds, 1);
    const bufSize = bindAttr("a_size", sizes, 1);
    const bufHalo = bindAttr("a_isHalo", isHalo, 1);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const rotYLoc = gl.getUniformLocation(program, "u_rotY");
    const rotXLoc = gl.getUniformLocation(program, "u_rotX");
    const aspectLoc = gl.getUniformLocation(program, "u_aspect");
    const scaleLoc = gl.getUniformLocation(program, "u_scale");
    const dprLoc = gl.getUniformLocation(program, "u_dpr");

    let width = 1;
    let height = 1;
    let dpr = 1;
    let sphereScale = 1.75;

    // Rotation state with silky drag inertia
    let rotY = -0.35; // Starts framing Atlantic / Europe / Americas nicely
    let rotX = 0.24;
    let velY = 0;
    let velX = 0;
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let hoverTiltX = 0;
    let hoverTiltY = 0;

    let elapsed = 0;
    let lastTs = performance.now();

    const updateCityMarkers = (ry: number, rx: number) => {
      const aspect = width / Math.max(1, height);
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const camZ = 3.1;
      const cssW = width / dpr;
      const cssH = height / dpr;

      for (let i = 0; i < CITY_VECTORS.length; i++) {
        const el = pinRefs.current[i];
        if (!el) continue;
        const [px, py, pz] = CITY_VECTORS[i].pos;

        // Exact same rotation order as vertex shader: rotateY then rotateX
        const x1 = cy * px + sy * pz;
        const z1 = -sy * px + cy * pz;
        const y2 = cx * py - sx * z1;
        const z2 = sx * py + cx * z1;

        const persp = 1.0 / (camZ - z2);
        const ndcX = (x1 * persp * sphereScale) / aspect;
        const ndcY = y2 * persp * sphereScale;

        const screenX = (ndcX * 0.5 + 0.5) * cssW;
        const screenY = (-ndcY * 0.5 + 0.5) * cssH;

        // Smooth front-hemisphere fade so back cities never clutter the view
        const vis = Math.max(0, Math.min(1, (z2 - 0.14) / 0.42));
        const smoothAlpha = vis * vis * (3 - 2 * vis);

        const offsetY =
          CITY_VECTORS[i].labelOffset === "above"
            ? -8
            : CITY_VECTORS[i].labelOffset === "below"
              ? 8
              : 0;
        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${(screenY + offsetY).toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = smoothAlpha.toFixed(3);
      }
    };

    const drawFrame = () => {
      const aspect = width / Math.max(1, height);
      const activeRotX = Math.max(-0.55, Math.min(0.62, rotX + hoverTiltX));
      const activeRotY = rotY + hoverTiltY;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform1f(rotYLoc, activeRotY);
      gl.uniform1f(rotXLoc, activeRotX);
      gl.uniform1f(aspectLoc, aspect);
      gl.uniform1f(scaleLoc, sphereScale);
      gl.uniform1f(dprLoc, dpr);
      gl.drawArrays(gl.POINTS, 0, totalCount);

      updateCityMarkers(activeRotY, activeRotX);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, rect.width < 768 ? 1.5 : 2.0);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      // Fill its dedicated showcase frame generously without clipping edge city pins
      sphereScale = rect.width < 768 ? 1.52 : 1.78;
      drawFrame();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      setIsDragging(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;

      if (pointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.0052;
        velX = dy * 0.0038;
        rotY += velY;
        rotX = Math.max(-0.52, Math.min(0.58, rotX + velX));
      } else {
        hoverTiltY += (nx * 0.14 - hoverTiltY) * 0.08;
        hoverTiltX += (ny * 0.09 - hoverTiltX) * 0.08;
      }
    };

    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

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
    const loop = (ts: number) => {
      const delta = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (inView && tabVisible) {
        if (!pausedRef.current) {
          elapsed += delta;
          if (!pointerDown) {
            // Smooth continuous auto-rotation + drag coasting inertia
            rotY += 0.14 * delta + velY;
            rotX = Math.max(-0.52, Math.min(0.58, rotX + velX));
            velY *= 0.94;
            velX *= 0.94;
          }
        }
        drawFrame();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(bufPos);
      gl.deleteBuffer(bufSeed);
      gl.deleteBuffer(bufSize);
      gl.deleteBuffer(bufHalo);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      {/* Subtle warm core halo right behind the golden sphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(217,119,6,0.18)_0%,rgba(120,53,15,0.1)_34%,transparent_68%)]"
      />

      {/* Fallback radial globe for reduced-motion / non-WebGL browsers */}
      {(reducedMotion || !webglReady) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-400/25 bg-[radial-gradient(circle_at_45%_40%,rgba(251,191,36,0.28),rgba(217,119,6,0.14)_45%,transparent_72%)] blur-[1px] sm:h-[32rem] sm:w-[32rem]"
        />
      )}

      {/* GPU Particle Globe WebGL Canvas */}
      {!reducedMotion && webglReady && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
      )}

      {/* Synchronized 3D-projected global city pins & labels */}
      {!reducedMotion && webglReady && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CITY_VECTORS.map((city, idx) => (
            <div
              key={city.name}
              ref={(el) => {
                pinRefs.current[idx] = el;
              }}
              style={{ opacity: 0, willChange: "transform, opacity" }}
              className="absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap"
            >
              <span
                className={`relative flex items-center justify-center rounded-full ${
                  city.hub
                    ? "h-2 w-2 bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                    : "h-1.5 w-1.5 bg-amber-200/90 shadow-[0_0_8px_rgba(251,191,36,0.75)]"
                }`}
              >
                {city.hub && (
                  <span className="absolute h-4 w-4 rounded-full border border-amber-300/45" />
                )}
              </span>
              <span
                className={`rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] backdrop-blur-sm sm:text-[10px] ${
                  city.hub
                    ? "border-amber-300/35 bg-[#090806]/75 font-medium text-amber-100"
                    : "border-white/12 bg-[#090806]/65 text-amber-100/80"
                }`}
              >
                {city.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Subtle bottom control bar for Drag hint + Pause 3D */}
      {!reducedMotion && webglReady && (
        <div className="pointer-events-auto absolute bottom-3 right-3 z-20 flex items-center gap-2 sm:bottom-4 sm:right-4">
          <span className="hidden rounded-md border border-white/10 bg-[#0b0a08]/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-amber-200/75 backdrop-blur-md sm:inline-block">
            Drag Globe
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/25 bg-[#0b0a08]/80 px-2.5 py-1 text-[10px] font-medium tracking-wide text-amber-100/90 backdrop-blur-md transition hover:border-amber-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            {isPaused ? (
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
        </div>
      )}
    </div>
  );
}
