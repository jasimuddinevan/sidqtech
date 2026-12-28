"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

// Shared mediump float u_isLight precision across BOTH shaders to guarantee strict WebGL linking
const RIBBON_VERTEX_SHADER = `
  attribute vec2 a_uv;
  attribute float a_ribbonSeed;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_aspect;
  uniform float u_pulseTime;
  uniform mediump float u_isLight;

  varying float v_t;
  varying float v_energy;
  varying float v_alpha;

  void main() {
    float t = a_uv.x;
    float r = a_uv.y; // 0..1 across stacked ribbons

    float spread = (r - 0.5) * 2.35;
    float x = (t - 0.5) * 4.9;

    // Sweeping architectural S-ribbon flowing visibly across left headline -> console focal ridge
    float arch = sin(t * 3.14159 * 1.2 - 0.15) * 0.68;
    float twist = sin(t * 5.0 - u_time * 0.68 + r * 3.8 + a_ribbonSeed * 4.0) * (0.16 + 0.08 * sin(u_time * 0.4 + r * 6.0));
    float yBase = spread * (0.44 + 0.36 * sin(t * 2.7 + 0.35)) + arch * 0.52 + twist - 0.08;
    float zBase = cos(t * 3.5 + r * 2.9 + u_time * 0.32) * 0.52 + (r - 0.5) * 0.68;

    // Cursor acts as a subtle gravitational lens bending nearby ribbons
    vec2 screenApprox = vec2(x * 0.44, yBase * 0.62);
    vec2 mousePos = (u_mouse - vec2(0.5)) * vec2(1.85, 1.35);
    float dMouse = length(screenApprox - mousePos);
    float lens = exp(-(dMouse * dMouse) * 3.4) * 0.28;
    yBase += (screenApprox.y >= mousePos.y ? 1.0 : -1.0) * lens * (0.55 + 0.45 * sin(t * 8.0 - u_time * 2.2));

    // Meridian echo pulse triggered by hero click
    float echoDist = t - mod(u_pulseTime * 0.95, 1.6);
    float echo = (u_pulseTime < 2.2 && u_pulseTime > 0.0) ? exp(-(echoDist * echoDist) * 42.0) * (1.0 - u_pulseTime / 2.2) : 0.0;

    // Subtle 3D perspective camera shift tracking pointer
    float yaw = -0.10 + (u_mouse.x - 0.5) * 0.22;
    float pitch = 0.20 + (u_mouse.y - 0.5) * 0.14;

    float cy = cos(yaw), sy = sin(yaw);
    float rx = cy * x + sy * zBase;
    float rz = -sy * x + cy * zBase;

    float cp = cos(pitch), sp = sin(pitch);
    float ry = cp * yBase - sp * rz;
    float rz2 = sp * yBase + cp * rz + 2.75;

    float persp = 1.68 / max(0.5, rz2);
    vec2 ndc = vec2((rx * persp) / u_aspect + 0.02, ry * persp + 0.02);
    gl_Position = vec4(ndc, 0.0, 1.0);

    float edgeFade = smoothstep(0.0, 0.09, t) * smoothstep(1.0, 0.88, t);
    float ridge = smoothstep(0.18, 0.88, t) * exp(-pow(abs(r - 0.5) * 2.0, 2.0));
    float energy = clamp(ridge * 0.95 + echo * 1.15 + lens * 1.6, 0.0, 1.0);

    v_t = t;
    v_energy = energy;
    v_alpha = edgeFade * mix(0.46 + energy * 0.52, 0.52 + energy * 0.46, u_isLight);
  }
`;

const RIBBON_FRAGMENT_SHADER = `
  precision mediump float;

  uniform mediump float u_isLight;

  varying float v_t;
  varying float v_energy;
  varying float v_alpha;

  void main() {
    // Dark mode: crisp graphite slate -> luminous champagne gold -> warm ivory crest
    vec3 dBase = vec3(0.46, 0.48, 0.54);
    vec3 dGold = vec3(0.96, 0.83, 0.49);
    vec3 dPeak = vec3(0.99, 0.96, 0.89);
    vec3 dCol = mix(dBase, dGold, smoothstep(0.14, 0.72, v_energy + v_t * 0.28));
    dCol = mix(dCol, dPeak, smoothstep(0.68, 1.0, v_energy) * 0.5);

    // Light mode: sharp architectural charcoal-ink -> rich dark burnished bronze
    vec3 lInk = vec3(0.11, 0.11, 0.13);
    vec3 lBronze = vec3(0.62, 0.34, 0.03);
    vec3 lCol = mix(lInk, lBronze, smoothstep(0.20, 0.80, v_energy * 0.9 + v_t * 0.22));

    vec3 col = mix(dCol, lCol, u_isLight);
    float alpha = mix(v_alpha * 0.92, v_alpha * 0.78, u_isLight);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

const PARTICLE_VERTEX_SHADER = `
  attribute float a_r;
  attribute float a_offset;
  attribute float a_speed;
  attribute float a_size;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_aspect;
  uniform float u_dpr;
  uniform float u_pulseTime;
  uniform mediump float u_isLight;

  varying float v_alpha;
  varying float v_energy;

  void main() {
    float t = fract(a_offset + u_time * a_speed);
    float r = a_r;
    float spread = (r - 0.5) * 2.35;
    float x = (t - 0.5) * 4.9;

    float arch = sin(t * 3.14159 * 1.2 - 0.15) * 0.68;
    float twist = sin(t * 5.0 - u_time * 0.68 + r * 3.8 + a_offset * 4.0) * (0.16 + 0.08 * sin(u_time * 0.4 + r * 6.0));
    float yBase = spread * (0.44 + 0.36 * sin(t * 2.7 + 0.35)) + arch * 0.52 + twist - 0.08;
    float zBase = cos(t * 3.5 + r * 2.9 + u_time * 0.32) * 0.52 + (r - 0.5) * 0.68;

    vec2 screenApprox = vec2(x * 0.44, yBase * 0.62);
    vec2 mousePos = (u_mouse - vec2(0.5)) * vec2(1.85, 1.35);
    float dMouse = length(screenApprox - mousePos);
    float lens = exp(-(dMouse * dMouse) * 3.4) * 0.28;
    yBase += (screenApprox.y >= mousePos.y ? 1.0 : -1.0) * lens * (0.55 + 0.45 * sin(t * 8.0 - u_time * 2.2));

    float echoDist = t - mod(u_pulseTime * 0.95, 1.6);
    float echo = (u_pulseTime < 2.2 && u_pulseTime > 0.0) ? exp(-(echoDist * echoDist) * 42.0) * (1.0 - u_pulseTime / 2.2) : 0.0;

    float yaw = -0.10 + (u_mouse.x - 0.5) * 0.22;
    float pitch = 0.20 + (u_mouse.y - 0.5) * 0.14;

    float cy = cos(yaw), sy = sin(yaw);
    float rx = cy * x + sy * zBase;
    float rz = -sy * x + cy * zBase;

    float cp = cos(pitch), sp = sin(pitch);
    float ry = cp * yBase - sp * rz;
    float rz2 = sp * yBase + cp * rz + 2.75;

    float persp = 1.68 / max(0.5, rz2);
    vec2 ndc = vec2((rx * persp) / u_aspect + 0.02, ry * persp + 0.02);
    gl_Position = vec4(ndc, 0.0, 1.0);

    float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.9, t);
    float energy = clamp(smoothstep(0.2, 0.85, t) * 0.78 + echo * 1.1 + lens * 1.5, 0.0, 1.0);

    v_energy = energy;
    v_alpha = edgeFade * clamp(0.58 + energy * 0.42, 0.0, 1.0);

    float baseSize = (a_size + energy * 2.4) * persp * 2.15 * u_dpr * mix(1.0, 1.18, u_isLight);
    gl_PointSize = clamp(baseSize, 2.4 * u_dpr, 11.5 * u_dpr);
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  precision mediump float;

  uniform mediump float u_isLight;

  varying float v_alpha;
  varying float v_energy;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = mix(smoothstep(0.5, 0.06, d), smoothstep(0.5, 0.2, d), u_isLight);

    vec3 dCol = mix(vec3(0.75, 0.64, 0.42), vec3(0.99, 0.92, 0.68), v_energy);
    vec3 lCol = mix(vec3(0.18, 0.17, 0.19), vec3(0.60, 0.34, 0.05), smoothstep(0.18, 0.85, v_energy));

    vec3 col = mix(dCol, lCol, u_isLight);
    float alpha = v_alpha * core * mix(0.88, 0.80, u_isLight);
    gl_FragColor = vec4(col, alpha);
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

function linkProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  return program;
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

/**
 * Home Hero 3D WebGL Floating Ribbons & Data-Flow Particle Stream.
 * Distinct from Meta Ads' dotted auction wave: sleek sweeping streamlines carrying
 * luminous data packets toward the layered Globe + Executive Console focal ridge.
 */
export function HomeFlowFieldCanvas({
  className = "",
  showControls = true,
}: {
  className?: string;
  showControls?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const pulseStartRef = useRef(-10);
  const [isPaused, setIsPaused] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const theme = useTheme();
  const isLight = theme === "light";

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

    const ribbonProgram = linkProgram(gl, RIBBON_VERTEX_SHADER, RIBBON_FRAGMENT_SHADER);
    const particleProgram = linkProgram(gl, PARTICLE_VERTEX_SHADER, PARTICLE_FRAGMENT_SHADER);
    if (!ribbonProgram || !particleProgram) {
      setWebglReady(false);
      return;
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, isLight ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);

    const isMobile = window.innerWidth < 768;
    const ribbonCount = isMobile ? 24 : 42;
    const segs = isMobile ? 56 : 84;
    const lineVertices = ribbonCount * segs * 2;

    const ribbonUv = new Float32Array(lineVertices * 2);
    const ribbonSeed = new Float32Array(lineVertices);
    let ptr = 0;
    for (let r = 0; r < ribbonCount; r++) {
      const rv = r / Math.max(1, ribbonCount - 1);
      const seed = ((r * 97 + 31) % 251) / 251;
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        ribbonUv[ptr * 2] = t0;
        ribbonUv[ptr * 2 + 1] = rv;
        ribbonSeed[ptr] = seed;
        ptr++;
        ribbonUv[ptr * 2] = t1;
        ribbonUv[ptr * 2 + 1] = rv;
        ribbonSeed[ptr] = seed;
        ptr++;
      }
    }

    const rUvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, ribbonUv, gl.STATIC_DRAW);

    const rSeedBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rSeedBuf);
    gl.bufferData(gl.ARRAY_BUFFER, ribbonSeed, gl.STATIC_DRAW);

    // Data-flow particle stream riding along the exact same streamlines
    const particleCount = isMobile ? 200 : 460;
    const pR = new Float32Array(particleCount);
    const pOff = new Float32Array(particleCount);
    const pSpd = new Float32Array(particleCount);
    const pSize = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const ribbonIdx = i % ribbonCount;
      pR[i] = ribbonIdx / Math.max(1, ribbonCount - 1);
      pOff[i] = ((i * 173 + 19) % 997) / 997;
      pSpd[i] = 0.022 + (((i * 59) % 101) / 101) * 0.038;
      pSize[i] = 1.6 + (((i * 37) % 89) / 89) * 2.2;
    }

    const pRBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pRBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pR, gl.STATIC_DRAW);

    const pOffBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pOffBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pOff, gl.STATIC_DRAW);

    const pSpdBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pSpdBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pSpd, gl.STATIC_DRAW);

    const pSizeBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pSizeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pSize, gl.STATIC_DRAW);

    const rLoc = {
      uv: gl.getAttribLocation(ribbonProgram, "a_uv"),
      seed: gl.getAttribLocation(ribbonProgram, "a_ribbonSeed"),
      time: gl.getUniformLocation(ribbonProgram, "u_time"),
      mouse: gl.getUniformLocation(ribbonProgram, "u_mouse"),
      aspect: gl.getUniformLocation(ribbonProgram, "u_aspect"),
      pulse: gl.getUniformLocation(ribbonProgram, "u_pulseTime"),
      isLight: gl.getUniformLocation(ribbonProgram, "u_isLight"),
    };
    const pLoc = {
      r: gl.getAttribLocation(particleProgram, "a_r"),
      off: gl.getAttribLocation(particleProgram, "a_offset"),
      spd: gl.getAttribLocation(particleProgram, "a_speed"),
      size: gl.getAttribLocation(particleProgram, "a_size"),
      time: gl.getUniformLocation(particleProgram, "u_time"),
      mouse: gl.getUniformLocation(particleProgram, "u_mouse"),
      aspect: gl.getUniformLocation(particleProgram, "u_aspect"),
      dpr: gl.getUniformLocation(particleProgram, "u_dpr"),
      pulse: gl.getUniformLocation(particleProgram, "u_pulseTime"),
      isLight: gl.getUniformLocation(particleProgram, "u_isLight"),
    };

    const mouseTarget = { x: 0.58, y: 0.45 };
    const mouseCurrent = { x: 0.58, y: 0.45 };
    let width = 1;
    let height = 1;
    let dpr = 1;
    let elapsed = 0;
    let lastTs = performance.now();

    const drawFrame = () => {
      const pulseAge = elapsed - pulseStartRef.current;
      const aspect = width / Math.max(1, height);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // 1) Draw 3D architectural ribbons
      gl.useProgram(ribbonProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, rUvBuf);
      gl.enableVertexAttribArray(rLoc.uv);
      gl.vertexAttribPointer(rLoc.uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, rSeedBuf);
      gl.enableVertexAttribArray(rLoc.seed);
      gl.vertexAttribPointer(rLoc.seed, 1, gl.FLOAT, false, 0, 0);
      gl.uniform1f(rLoc.time, elapsed);
      gl.uniform2f(rLoc.mouse, mouseCurrent.x, mouseCurrent.y);
      gl.uniform1f(rLoc.aspect, aspect);
      gl.uniform1f(rLoc.pulse, pulseAge);
      gl.uniform1f(rLoc.isLight, isLight ? 1.0 : 0.0);
      gl.drawArrays(gl.LINES, 0, lineVertices);

      // 2) Draw luminous data-flow particles riding the ribbons
      gl.useProgram(particleProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, pRBuf);
      gl.enableVertexAttribArray(pLoc.r);
      gl.vertexAttribPointer(pLoc.r, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, pOffBuf);
      gl.enableVertexAttribArray(pLoc.off);
      gl.vertexAttribPointer(pLoc.off, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, pSpdBuf);
      gl.enableVertexAttribArray(pLoc.spd);
      gl.vertexAttribPointer(pLoc.spd, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, pSizeBuf);
      gl.enableVertexAttribArray(pLoc.size);
      gl.vertexAttribPointer(pLoc.size, 1, gl.FLOAT, false, 0, 0);
      gl.uniform1f(pLoc.time, elapsed);
      gl.uniform2f(pLoc.mouse, mouseCurrent.x, mouseCurrent.y);
      gl.uniform1f(pLoc.aspect, aspect);
      gl.uniform1f(pLoc.dpr, dpr);
      gl.uniform1f(pLoc.pulse, pulseAge);
      gl.uniform1f(pLoc.isLight, isLight ? 1.0 : 0.0);
      gl.drawArrays(gl.POINTS, 0, particleCount);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, rect.width < 768 ? 1.4 : 1.75);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      drawFrame();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseTarget.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };
    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        pulseStartRef.current = elapsed;
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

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
          elapsed += delta * 0.46;
        }
        mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.04;
        mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.04;
        drawFrame();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(rUvBuf);
      gl.deleteBuffer(rSeedBuf);
      gl.deleteBuffer(pRBuf);
      gl.deleteBuffer(pOffBuf);
      gl.deleteBuffer(pSpdBuf);
      gl.deleteBuffer(pSizeBuf);
      gl.deleteProgram(ribbonProgram);
      gl.deleteProgram(particleProgram);
    };
  }, [reducedMotion, isLight]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="home-hero-bg absolute inset-0" />
      <div className="hero-grid-overlay absolute inset-0 opacity-35" aria-hidden="true" />

      {showControls && !reducedMotion && webglReady && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full opacity-95"
          aria-hidden="true"
        />
      )}

      <div aria-hidden="true" className="home-hero-veil absolute inset-0" />
      <div aria-hidden="true" className="home-hero-fade absolute inset-x-0 bottom-0 h-40" />
      <div className="noise-overlay absolute inset-0" aria-hidden="true" />

      {showControls && !reducedMotion && webglReady && (
        <button
          type="button"
          aria-label={isPaused ? "Play 3D animation" : "Pause 3D animation"}
          onClick={() => setIsPaused((prev) => !prev)}
          className="pointer-events-auto absolute top-[4.65rem] right-4 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0d0d10]/80 p-2 text-[11px] font-medium tracking-wide text-stone-300 backdrop-blur-md transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:top-auto sm:bottom-5 sm:right-8 sm:px-3 sm:py-1.5"
        >
          {isPaused ? (
            <>
              <Play className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Play 3D</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Pause 3D</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
