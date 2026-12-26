"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const VERTEX_SHADER = `
  attribute vec2 a_grid;
  attribute float a_seed;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_aspect;
  uniform float u_dpr;
  uniform mediump float u_isLight;

  varying float v_alpha;
  varying float v_mix;
  varying float v_peak;
  varying float v_dist;

  void main() {
    float x = (a_grid.x - 0.5) * 4.6;
    float z = (a_grid.y - 0.5) * 3.5;

    float wave1 = sin(x * 1.55 - u_time * 1.05 + z * 0.85) * 0.25;
    float wave2 = cos(z * 1.95 + u_time * 0.8 - x * 0.65) * 0.18;
    float ridgeX = x - 0.65 + sin(u_time * 0.45) * 0.35;
    float ridgeZ = z + 0.15;
    float ridge = exp(-(ridgeX * ridgeX) * 1.15 - (ridgeZ * ridgeZ) * 1.25) * 0.62;
    float pulseDist = length(vec2(x - 0.55, z + 0.1)) - mod(u_time * 0.65, 2.8);
    float pulse = exp(-(pulseDist * pulseDist) * 9.0);

    float y = wave1 + wave2 + ridge + pulse * 0.2 - 0.15;

    float pitch = 0.44 + (u_mouse.y - 0.5) * 0.18;
    float yaw = -0.18 + (u_mouse.x - 0.5) * 0.26;

    float cy = cos(yaw), sy = sin(yaw);
    float rx = cy * x + sy * z;
    float rz = -sy * x + cy * z;

    float cp = cos(pitch), sp = sin(pitch);
    float ry = cp * y - sp * rz;
    float rz2 = sp * y + cp * rz + 2.7;

    float persp = 1.75 / max(0.45, rz2);
    vec2 ndc = vec2((rx * persp) / u_aspect, ry * persp + 0.10);
    gl_Position = vec4(ndc, 0.0, 1.0);

    float distFade = mix(
      smoothstep(5.0, 1.2, rz2) * smoothstep(0.45, 1.15, rz2),
      smoothstep(5.8, 1.0, rz2) * smoothstep(0.35, 0.95, rz2),
      u_isLight
    );
    float energy = clamp(ridge * 1.55 + pulse * 1.1 + smoothstep(-0.08, 0.45, y + 0.15) * 0.42, 0.0, 1.0);

    v_alpha = clamp((0.36 + energy * 0.85) * distFade * (0.82 + 0.18 * sin(u_time * 1.5 + a_seed * 12.0)), 0.0, 1.0);
    v_mix = clamp(a_grid.x * 0.72 + energy * 0.28, 0.0, 1.0);
    v_peak = energy;
    v_dist = distFade;

    float sizeBoost = mix(1.0, 1.14, u_isLight);
    float baseSize = mix(1.9 + energy * 2.9, 2.0 + energy * 2.4, u_isLight);
    float size = baseSize * persp * 1.85 * u_dpr * sizeBoost;
    gl_PointSize = clamp(size, mix(1.8, 2.2 * u_dpr, u_isLight), 10.5 * u_dpr);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform mediump float u_isLight;

  varying float v_alpha;
  varying float v_mix;
  varying float v_peak;
  varying float v_dist;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float coreDark = smoothstep(0.5, 0.08, d);
    float coreLight = smoothstep(0.5, 0.24, d);
    float hot = pow(coreDark, 2.4);

    // Dark mode: warm slate -> muted champagne gold
    vec3 dSlate = vec3(0.36, 0.39, 0.46);
    vec3 dWarm  = vec3(0.76, 0.60, 0.34);
    vec3 dGold  = vec3(0.92, 0.78, 0.46);
    vec3 dIvory = vec3(0.97, 0.94, 0.86);
    vec3 dCol = mix(dSlate, dWarm, smoothstep(0.18, 0.75, v_mix));
    dCol = mix(dCol, dGold, smoothstep(0.45, 0.95, v_peak) * 0.8);
    dCol = mix(dCol, dIvory, hot * v_peak * 0.35);

    // Light mode: crisp charcoal-ink -> rich dark burnished bronze (high contrast on #f5f3ee)
    vec3 lInk    = vec3(0.12, 0.12, 0.14);
    vec3 lBronze = vec3(0.54, 0.31, 0.04);
    vec3 lCol = mix(lInk, lBronze, smoothstep(0.24, 0.88, v_peak * 0.85 + v_mix * 0.2));

    vec3 col = mix(dCol, lCol, u_isLight);
    float aDark = v_alpha * coreDark * 0.76;
    float aLight = clamp((0.38 + v_peak * 0.52) * v_dist * coreLight, 0.0, 0.86);
    float alpha = mix(aDark, aLight, u_isLight);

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
 * Meta Ads-specific 3D WebGL Signal Topology:
 * Flowing auction-data waves & conversion peaks representing targeting precision,
 * CAPI signal recovery, and compounding revenue scale.
 */
export function MetaSignalCanvas({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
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
    if (isLight) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }

    const cols = window.innerWidth < 768 ? 60 : 104;
    const rows = window.innerWidth < 768 ? 44 : 68;
    const total = cols * rows;

    const grid = new Float32Array(total * 2);
    const seeds = new Float32Array(total);
    let ptr = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        grid[ptr * 2] = c / (cols - 1);
        grid[ptr * 2 + 1] = r / (rows - 1);
        seeds[ptr] = ((r * 73 + c * 151) % 997) / 997;
        ptr++;
      }
    }

    const bufGrid = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufGrid);
    gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
    const gridLoc = gl.getAttribLocation(program, "a_grid");
    gl.enableVertexAttribArray(gridLoc);
    gl.vertexAttribPointer(gridLoc, 2, gl.FLOAT, false, 0, 0);

    const bufSeed = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufSeed);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const seedLoc = gl.getAttribLocation(program, "a_seed");
    gl.enableVertexAttribArray(seedLoc);
    gl.vertexAttribPointer(seedLoc, 1, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");
    const aspectLoc = gl.getUniformLocation(program, "u_aspect");
    const dprLoc = gl.getUniformLocation(program, "u_dpr");
    const isLightLoc = gl.getUniformLocation(program, "u_isLight");

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    let width = 1;
    let height = 1;
    let dpr = 1;
    let elapsed = 0;
    let lastTs = performance.now();

    const drawFrame = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouseCurrent.x, mouseCurrent.y);
      gl.uniform1f(aspectLoc, width / Math.max(1, height));
      gl.uniform1f(dprLoc, dpr);
      gl.uniform1f(isLightLoc, isLight ? 1.0 : 0.0);
      gl.drawArrays(gl.POINTS, 0, total);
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
    const loop = (ts: number) => {
      const delta = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (inView && tabVisible) {
        if (!pausedRef.current) {
          elapsed += delta;
        }
        mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.06;
        mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.06;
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
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(bufGrid);
      gl.deleteBuffer(bufSeed);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion, isLight]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="meta-hero-bg absolute inset-0" />
      <div className="hero-grid-overlay absolute inset-0 opacity-35" aria-hidden="true" />

      {!reducedMotion && webglReady && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full opacity-95"
          aria-hidden="true"
        />
      )}

      <div aria-hidden="true" className="meta-hero-veil absolute inset-0" />
      <div aria-hidden="true" className="meta-hero-fade absolute inset-x-0 bottom-0 h-44" />
      <div className="noise-overlay absolute inset-0" aria-hidden="true" />

      {!reducedMotion && webglReady && (
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className="pointer-events-auto absolute bottom-6 right-5 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0d0d10]/80 px-3 py-1.5 text-[11px] font-medium tracking-wide text-stone-300 backdrop-blur-md transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 md:right-8"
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
      )}
    </div>
  );
}
