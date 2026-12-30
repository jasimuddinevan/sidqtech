"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const VERTEX_SHADER = `
  attribute vec3 a_pos;
  attribute float a_kind;
  attribute float a_seed;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_aspect;
  uniform float u_dpr;

  varying float v_kind;
  varying float v_alpha;
  varying float v_seed;

  void main() {
    float angle = u_time * 0.11 + (u_mouse.x - 0.5) * 0.48;
    float tiltX = 0.36 + (u_mouse.y - 0.5) * 0.24;

    float ca = cos(angle);
    float sa = sin(angle);
    float ct = cos(tiltX);
    float st = sin(tiltX);

    vec3 p = a_pos;
    float drift = sin(u_time * 0.8 + a_seed * 6.283) * 0.028;
    p.y += drift;

    // Rotate around Y
    float x1 = ca * p.x + sa * p.z;
    float z1 = -sa * p.x + ca * p.z;
    float y1 = p.y;

    // Tilt around X
    float y2 = ct * y1 - st * z1;
    float z2 = st * y1 + ct * z1 + 3.1;

    float persp = 1.95 / max(0.6, z2);
    vec2 ndc = vec2((x1 * persp) / u_aspect + 0.14, y2 * persp + 0.02);
    gl_Position = vec4(ndc, 0.0, 1.0);

    float sizeScale = a_kind > 0.7 ? 7.6 : a_kind > 0.3 ? 4.8 : 2.8;
    gl_PointSize = clamp(sizeScale * persp * u_dpr, 2.0, 20.0);

    float depthFade = smoothstep(5.0, 1.5, z2);
    v_kind = a_kind;
    v_seed = a_seed;
    v_alpha = depthFade * (0.72 + 0.28 * sin(u_time * 1.4 + a_seed * 12.0));
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform mediump float u_isLight;
  varying float v_kind;
  varying float v_alpha;
  varying float v_seed;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;
    float glow = exp(-r * r * 7.2) + exp(-r * r * 26.0) * 0.45;

    vec3 darkCore = vec3(0.97, 0.85, 0.54);
    vec3 darkHub = vec3(0.45, 0.71, 1.00);
    vec3 darkDust = vec3(0.78, 0.80, 0.86);

    vec3 lightCore = vec3(0.60, 0.42, 0.09);
    vec3 lightHub = vec3(0.00, 0.09, 0.82);
    vec3 lightDust = vec3(0.30, 0.33, 0.40);

    vec3 core = mix(darkCore, lightCore, u_isLight);
    vec3 hub = mix(darkHub, lightHub, u_isLight);
    vec3 dust = mix(darkDust, lightDust, u_isLight);

    vec3 col = v_kind > 0.7 ? core : v_kind > 0.3 ? hub : dust;
    float baseAlpha = v_kind > 0.7 ? 0.95 : v_kind > 0.3 ? 0.82 : 0.46;
    gl_FragColor = vec4(col, min(1.0, glow * v_alpha * baseAlpha));
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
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

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function SeoHeroCanvas() {
  const theme = useTheme();
  const isLightRef = useRef(theme === "light");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const [userPaused, setUserPaused] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useEffect(() => {
    isLightRef.current = theme === "light";
  }, [theme]);

  useEffect(() => {
    pausedRef.current = userPaused || reducedMotion;
  }, [userPaused, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // Deterministic 3D Internal Knowledge & Hub Lattice
    const points: number[] = [];
    const rings = 5;
    const golden = Math.PI * (3 - Math.sqrt(5));

    // Inner Core Codebase Lattice (kind = 1.0)
    for (let i = 0; i < 42; i += 1) {
      const y = 1 - (i / 41) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y)) * 0.42;
      const theta = golden * i;
      points.push(Math.cos(theta) * rad, y * 0.42, Math.sin(theta) * rad, 0.95, (i * 0.17) % 1);
    }

    // Concentric Internal Hub Rings (kind = 0.5)
    for (let r = 1; r <= rings; r += 1) {
      const radius = 0.56 + r * 0.21;
      const yPlane = (r - 3) * 0.12;
      const count = 26 + r * 8;
      for (let i = 0; i < count; i += 1) {
        const theta = (i / count) * Math.PI * 2 + r * 0.35;
        points.push(
          Math.cos(theta) * radius,
          yPlane + Math.sin(theta * 2) * 0.08,
          Math.sin(theta) * radius,
          i % 4 === 0 ? 0.9 : 0.5,
          ((r * 19 + i) * 0.13) % 1
        );
      }
    }

    // Outer Discovery Cloud (kind = 0.1)
    for (let i = 0; i < 220; i += 1) {
      const y = 1 - (i / 219) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y)) * (1.25 + ((i * 7) % 11) * 0.045);
      const theta = golden * (i + 17);
      points.push(Math.cos(theta) * rad, y * 0.95, Math.sin(theta) * rad, 0.15, (i * 0.09) % 1);
    }

    const data = new Float32Array(points);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const stride = 5 * 4;
    const posLoc = gl.getAttribLocation(program, "a_pos");
    const kindLoc = gl.getAttribLocation(program, "a_kind");
    const seedLoc = gl.getAttribLocation(program, "a_seed");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(kindLoc);
    gl.vertexAttribPointer(kindLoc, 1, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(seedLoc);
    gl.vertexAttribPointer(seedLoc, 1, gl.FLOAT, false, stride, 4 * 4);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");
    const aspectLoc = gl.getUniformLocation(program, "u_aspect");
    const dprLoc = gl.getUniformLocation(program, "u_dpr");
    const isLightLoc = gl.getUniformLocation(program, "u_isLight");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let dpr = 1;
    let width = 1;
    let height = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const targetMouse = { x: 0.5, y: 0.5 };
    const mouse = { x: 0.5, y: 0.5 };
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", resize);

    let inView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    let raf = 0;
    let elapsed = 0;
    let lastTs = 0;
    const count = points.length / 5;

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      if (!inView || document.hidden) {
        lastTs = ts;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      if (!pausedRef.current) {
        elapsed += dt;
      }
      mouse.x += (targetMouse.x - mouse.x) * 0.06;
      mouse.y += (targetMouse.y - mouse.y) * 0.06;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouse.x, mouse.y);
      gl.uniform1f(aspectLoc, width / Math.max(1, height));
      gl.uniform1f(dprLoc, dpr);
      gl.uniform1f(isLightLoc, isLightRef.current ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const isLight = theme === "light";

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 74% 62% at 68% 42%, rgba(0, 22, 210, 0.07), rgba(154, 107, 22, 0.05) 45%, rgba(245, 243, 238, 0) 76%)"
            : "radial-gradient(ellipse 74% 62% at 68% 42%, rgba(56, 98, 216, 0.14), rgba(243, 213, 135, 0.08) 44%, rgba(9, 9, 11, 0) 76%)",
        }}
      />
      <canvas ref={canvasRef} aria-hidden="true" className="h-full w-full" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: isLight
            ? "linear-gradient(90deg, rgba(245, 243, 238, 0.88) 0%, rgba(245, 243, 238, 0.42) 48%, rgba(245, 243, 238, 0) 100%)"
            : "linear-gradient(90deg, rgba(9, 9, 11, 0.9) 0%, rgba(9, 9, 11, 0.46) 48%, rgba(9, 9, 11, 0) 100%)",
        }}
      />
      <button
        type="button"
        onClick={() => setUserPaused((p) => !p)}
        aria-label={userPaused ? "Resume SEO topology motion" : "Pause SEO topology motion"}
        className={`pointer-events-auto absolute right-5 bottom-5 z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] backdrop-blur-md transition focus-visible:outline-2 focus-visible:outline-amber-300 sm:right-8 sm:bottom-8 ${
          isLight
            ? "border-stone-900/15 bg-white/80 text-stone-700 hover:border-stone-900/30 hover:text-[#0d0e11]"
            : "border-white/15 bg-black/40 text-stone-300 hover:border-white/30 hover:text-white"
        }`}
      >
        {userPaused ? (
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
  );
}
