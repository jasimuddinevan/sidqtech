"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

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

interface LiquidOrbCanvasProps {
  variant?: "home" | "meta";
  className?: string;
  showControl?: boolean;
}

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Smooth 3D raymarched dark liquid-glass morphing orb with Fresnel iridescence,
// chromatic rim dispersion, soft orbiting droplets, and studio rim lighting.
const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_variant;

  // Polynomial smooth min for seamless liquid metaball blending
  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  // Subtle organic liquid surface wave displacement
  float liquidDisp(vec3 p, float t) {
    float w1 = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 1.9 - t * 0.7) * sin(p.z * 2.0 + t * 0.6);
    float w2 = sin(p.x * 3.7 - t * 1.2 + p.z * 2.4) * cos(p.y * 3.1 + t * 0.85);
    return w1 * 0.14 + w2 * 0.055;
  }

  float mapScene(vec3 p) {
    float t = u_time * 0.55;

    // Slight mouse tilt for living 3D depth
    float angY = (u_mouse.x - 0.5) * 0.45 + sin(t * 0.35) * 0.12;
    float angX = (u_mouse.y - 0.5) * -0.32 + cos(t * 0.28) * 0.08;
    float cy = cos(angY), sy = sin(angY);
    float cx = cos(angX), sx = sin(angX);
    p.xz = mat2(cy, -sy, sy, cy) * p.xz;
    p.yz = mat2(cx, -sx, sx, cx) * p.yz;

    // Offset slightly right on desktop for Meta variant composition
    vec3 coreCenter = vec3(mix(0.0, 0.22, u_variant), -0.02 + sin(t * 0.7) * 0.07, 0.0);
    vec3 q = p - coreCenter;

    // Primary morphing liquid glass core
    float core = length(q) - 1.02 + liquidDisp(q, t);

    // Three smoothly orbiting satellite liquid lobes
    vec3 orb1Pos = coreCenter + vec3(cos(t * 0.75) * 0.82, sin(t * 0.95) * 0.52, sin(t * 0.65) * 0.58);
    vec3 orb2Pos = coreCenter + vec3(sin(t * 0.62 + 2.1) * 0.94, cos(t * 0.82 + 1.4) * 0.48, cos(t * 0.58) * 0.54);
    vec3 orb3Pos = coreCenter + vec3(cos(t * 0.54 + 4.0) * 0.72, -sin(t * 0.7 + 0.8) * 0.68, sin(t * 0.84 + 2.0) * 0.44);

    float d1 = length(p - orb1Pos) - 0.46;
    float d2 = length(p - orb2Pos) - 0.39;
    float d3 = length(p - orb3Pos) - 0.32;

    float d = smin(core, d1, 0.58);
    d = smin(d, d2, 0.52);
    d = smin(d, d3, 0.46);
    return d;
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0025, -0.0025);
    return normalize(
      e.xyy * mapScene(p + e.xyy) +
      e.yyx * mapScene(p + e.yyx) +
      e.yxy * mapScene(p + e.yxy) +
      e.xxx * mapScene(p + e.xxx)
    );
  }

  // Iridescent thin-film liquid glass palette
  vec3 iridescence(float f, float t) {
    vec3 indigo = vec3(0.39, 0.40, 0.95);
    vec3 violet = vec3(0.58, 0.32, 0.96);
    vec3 cyan   = vec3(0.13, 0.83, 0.93);
    vec3 mint   = vec3(0.08, 0.72, 0.56);

    float shift = 0.5 + 0.5 * sin(f * 5.2 - t * 0.45);
    vec3 colA = mix(indigo, cyan, smoothstep(0.1, 0.9, shift));
    vec3 colB = mix(violet, mint, smoothstep(0.0, 1.0, 0.5 + 0.5 * cos(f * 4.4 + t * 0.35)));
    return mix(colA, colB, u_variant * 0.42 + 0.18 * sin(t * 0.25));
  }

  // Studio environment reflection for dark liquid glass
  vec3 envReflection(vec3 r, vec3 n, float t) {
    float up = smoothstep(-0.4, 0.9, r.y);
    float side = smoothstep(-0.8, 0.8, r.x);
    vec3 base = mix(vec3(0.02, 0.024, 0.05), vec3(0.07, 0.08, 0.18), up);

    // Sweeping softbox ribbons
    float rib1 = pow(max(0.0, dot(r, normalize(vec3(0.7, 0.65, 0.3)))), 14.0);
    float rib2 = pow(max(0.0, dot(r, normalize(vec3(-0.75, 0.25, 0.55)))), 10.0);
    float rib3 = pow(max(0.0, dot(r, normalize(vec3(0.15, -0.7, 0.65)))), 16.0);

    vec3 glassGlow = iridescence(dot(n, r) * 0.6 + side * 0.5 + up * 0.4, t);
    return base
      + rib1 * mix(vec3(0.65, 0.78, 1.0), vec3(0.32, 0.92, 0.98), u_variant * 0.4) * 1.15
      + rib2 * mix(vec3(0.62, 0.42, 0.98), vec3(0.28, 0.54, 1.0), 0.35) * 0.92
      + rib3 * vec3(0.10, 0.78, 0.72) * 0.55
      + glassGlow * (0.14 + 0.16 * up);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    vec2 rawUv = gl_FragCoord.xy / u_resolution.xy;

    // Deep obsidian studio backdrop with subtle ambient halos
    vec3 bg = vec3(0.019, 0.020, 0.032);
    float halo1 = exp(-length(uv - vec2(mix(0.0, 0.22, u_variant), 0.02)) * 2.15);
    float halo2 = exp(-length(uv - vec2(-0.42, -0.35)) * 2.4);
    bg += vec3(0.22, 0.20, 0.58) * halo1 * 0.42;
    bg += vec3(0.05, 0.42, 0.54) * halo2 * 0.22;

    // Ray setup
    vec3 ro = vec3(0.0, 0.0, 3.65);
    vec3 rd = normalize(vec3(uv * 0.96, -1.0));

    // Raymarch
    float dist = 0.0;
    float hit = 0.0;
    float minGlow = 999.0;
    vec3 p = ro;
    for (int i = 0; i < 64; i++) {
      p = ro + rd * dist;
      float d = mapScene(p);
      minGlow = min(minGlow, d);
      if (d < 0.002) {
        hit = 1.0;
        break;
      }
      dist += d;
      if (dist > 7.5) break;
    }

    vec3 color = bg;

    // Volumetric soft liquid aura around the orb
    float aura = exp(-max(minGlow, 0.0) * 3.8);
    vec3 auraTint = mix(vec3(0.35, 0.36, 0.92), vec3(0.14, 0.72, 0.88), rawUv.x * 0.75 + u_variant * 0.15);
    color += auraTint * aura * 0.28;

    if (hit > 0.5) {
      vec3 n = calcNormal(p);
      vec3 v = -rd;
      float ndotv = clamp(dot(n, v), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 3.2);
      float innerRim = pow(1.0 - ndotv, 1.6);

      // Subtle RGB dispersion along refracted/reflected glass edges
      vec3 rDir = reflect(rd, n);
      vec3 env = envReflection(rDir, n, u_time);

      // Core obsidian glass interior tinted with internal subsurface scattering
      vec3 interior = mix(
        vec3(0.025, 0.028, 0.068),
        iridescence(ndotv + p.y * 0.22, u_time) * 0.32,
        innerRim * 0.72
      );

      // Sharp dual specular highlights for wet liquid-glass realism
      vec3 l1 = normalize(vec3(1.1, 1.35, 1.25));
      vec3 l2 = normalize(vec3(-1.3, 0.4, 0.9));
      float spec1 = pow(max(dot(reflect(-l1, n), v), 0.0), 68.0);
      float spec2 = pow(max(dot(reflect(-l2, n), v), 0.0), 34.0);

      // Chromatic glass rim dispersion
      vec3 dispCol = vec3(
        iridescence(ndotv + 0.08, u_time).r,
        iridescence(ndotv, u_time).g,
        iridescence(ndotv - 0.08, u_time).b
      );

      vec3 glassColor = interior + env * (0.42 + 0.88 * fresnel);
      glassColor += dispCol * fresnel * 1.05;
      glassColor += vec3(0.90, 0.95, 1.0) * spec1 * 0.68;
      glassColor += vec3(0.45, 0.85, 1.0) * spec2 * 0.36;

      // Soft anti-aliased edge blend against atmospheric backdrop
      color = mix(color, glassColor, smoothstep(0.0, 0.08, ndotv + 0.08));
    }

    // Gentle vignette so hero typography stays razor-sharp
    float vig = 1.0 - smoothstep(0.48, 1.25, length(rawUv - 0.5) * 1.35);
    color *= mix(0.62, 1.0, vig);

    // Filmic tone mapping
    color = color / (1.0 + color * 0.38);
    color = pow(max(color, 0.0), vec3(0.96));

    // Tiny dither to eliminate dark-gradient banding
    float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.008;
    color += dither;

    gl_FragColor = vec4(color, 1.0);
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

export function LiquidOrbCanvas({
  variant = "home",
  className = "",
  showControl = true,
}: LiquidOrbCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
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
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || reducedMotion) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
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

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");
    const variantLoc = gl.getUniformLocation(program, "u_variant");

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouseTarget.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    let elapsed = 0;
    let lastTs = performance.now();
    let renderedFirstFrame = false;

    const drawCurrentFrame = () => {
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouseCurrent.x, mouseCurrent.y);
      gl.uniform1f(variantLoc, variant === "meta" ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      renderedFirstFrame = true;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      // Cap DPR for silky performance on mobile & retina displays
      const isNarrow = rect.width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.15 : 1.5);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        // Immediately redraw after resize because resizing clears the WebGL drawing buffer
        drawCurrentFrame();
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let tabVisible = !document.hidden;
    const handleVisibility = () => {
      tabVisible = !document.hidden;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    let rafId = 0;

    const renderFrame = (ts: number) => {
      const delta = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const shouldAnimate = inView && tabVisible && !pausedRef.current;
      if (shouldAnimate || !renderedFirstFrame) {
        if (shouldAnimate) {
          elapsed += delta;
        }
        mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.06;
        mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.06;
        drawCurrentFrame();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [variant, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Always-present rich CSS fallback layer beneath canvas */}
      <div className="liquid-orb-fallback absolute inset-0" aria-hidden="true" />

      {!reducedMotion && webglReady && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full opacity-95"
          aria-hidden="true"
        />
      )}

      {/* Subtle architectural grid, contrast veil & grain for tactile dark luxury finish */}
      <div className="hero-grid-overlay absolute inset-0" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,5,8,0.16)_0%,rgba(5,5,8,0.52)_100%)]"
        aria-hidden="true"
      />
      <div className="noise-overlay absolute inset-0" aria-hidden="true" />

      {/* Bottom fade seamlessly blending hero into obsidian page body */}
      <div
        className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050508] via-[#050508]/70 to-transparent"
        aria-hidden="true"
      />

      {/* WCAG 2.2.2 Pause / Play control for continuous background animation */}
      {showControl && !reducedMotion && webglReady && (
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className="pointer-events-auto absolute bottom-6 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0b0c14]/70 px-3 py-1.5 text-[11px] font-medium tracking-wide text-slate-300 backdrop-blur-md transition hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 md:right-8"
        >
          {isPaused ? (
            <>
              <Play className="h-3 w-3 text-cyan-300" aria-hidden="true" />
              <span>Play 3D</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-indigo-300" aria-hidden="true" />
              <span>Pause 3D</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
