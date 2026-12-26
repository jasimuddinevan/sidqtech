"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

interface CityPin {
  name: string;
  lat: number;
  lng: number;
  hub?: boolean;
  labelOffset?: number;
}

const GLOBAL_CITIES: readonly CityPin[] = [
  { name: "New York", lat: 40.71, lng: -74.01, hub: true, labelOffset: -4 },
  { name: "Los Angeles", lat: 34.05, lng: -118.24, labelOffset: 0 },
  { name: "Miami", lat: 21.5, lng: -80.19, labelOffset: 10 },
  { name: "London", lat: 51.51, lng: -0.13, hub: true, labelOffset: -8 },
  { name: "Dubai", lat: 25.2, lng: 55.27, hub: true, labelOffset: -10 },
  { name: "Dhaka", lat: 23.81, lng: 90.41, hub: true, labelOffset: 12 },
  { name: "Singapore", lat: -1.5, lng: 103.82, hub: true, labelOffset: 8 },
  { name: "Tokyo", lat: 37.5, lng: 139.69, hub: true, labelOffset: -8 },
  { name: "Sydney", lat: -33.87, lng: 151.21, labelOffset: 4 },
];

const MAX_RIPPLES = 6;

const VERTEX_SHADER = `
  attribute vec3 a_position;
  attribute float a_seed;
  attribute float a_size;
  attribute float a_kind; // 0 = outer shell, 1 = internal 3D slab/band, 2 = halo veil

  uniform float u_time;
  uniform float u_rotY;
  uniform float u_rotX;
  uniform float u_aspect;
  uniform float u_scale;
  uniform float u_dpr;
  uniform float u_dragEnergy;
  uniform vec2 u_dragDir;
  uniform vec3 u_rippleOrigin[${MAX_RIPPLES}];
  uniform float u_rippleAge[${MAX_RIPPLES}];

  varying float v_alpha;
  varying float v_light;
  varying float v_ember;
  varying float v_rippleGlow;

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
    float pLen = max(length(p), 0.0001);
    vec3 dir = p / pLen;

    // Gentle living surface micro-ripple on outer shell
    float idleWave = 0.0;
    if (a_kind < 0.5) {
      idleWave =
        sin(dir.x * 6.5 + u_time * 0.72) *
        cos(dir.y * 5.8 - u_time * 0.56) *
        sin(dir.z * 6.2 + u_time * 0.44) * 0.011;
    } else if (a_kind > 1.5) {
      idleWave = sin(u_time * 0.38 + a_seed * 25.1) * 0.032;
    }

    // Localized elastic shockwave ripples triggered by clicks on the sphere (exact motion.dev feel)
    float radialDisp = idleWave;
    float rippleGlow = 0.0;
    float scatterPush = 0.0;

    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      float age = u_rippleAge[i];
      if (age >= 0.0 && age < 1.35) {
        float cosTheta = clamp(dot(dir, normalize(u_rippleOrigin[i])), -1.0, 1.0);
        float geoDist = acos(cosTheta); // radians across the sphere surface [0..PI]

        // Expanding primary crest + subtle secondary trailing ring
        float waveFront = age * 2.15;
        float distDiff = geoDist - waveFront;
        float crest = exp(-distDiff * distDiff * 56.0) * sin(distDiff * 18.0);
        float trailFront = max(0.0, age - 0.14) * 1.85;
        float trailDiff = geoDist - trailFront;
        float trail = exp(-trailDiff * trailDiff * 36.0) * 0.45;

        // Smooth elastic damping over ~1.1s
        float decay = exp(-age * 2.85) * smoothstep(0.0, 0.035, age);
        float dispScale = a_kind > 1.5 ? 0.19 : (a_kind > 0.5 ? 0.095 : 0.155);

        radialDisp += (crest * 1.0 + trail) * dispScale * decay;
        rippleGlow += (exp(-distDiff * distDiff * 42.0) * 1.15 + trail * 0.55) * decay;

        // Delicate outward particle blush/mist right at the leading shockwave edge
        float edgeMask = exp(-distDiff * distDiff * 32.0);
        scatterPush += edgeMask * (a_seed - 0.35) * 0.11 * decay;
      }
    }

    // Fast-drag elastic silhouette wobble
    vec3 world = rotateY(p + dir * (radialDisp + scatterPush), u_rotY + (a_kind > 1.5 ? u_time * 0.04 : 0.0));
    world = rotateX(world, u_rotX);

    if (u_dragEnergy > 0.001) {
      float dragLag = sin(world.y * 5.0 + u_time * 7.5) * u_dragEnergy * 0.035;
      world.xy += u_dragDir * dragLag * (a_kind > 1.5 ? 1.6 : 0.7);
    }

    float wLen = max(length(world), 0.0001);
    vec3 wn = world / wLen;

    // Directional studio key light from UPPER-LEFT (exact motion.dev crescent lighting)
    vec3 keyLightDir = normalize(vec3(-0.78, 0.56, 0.28));
    float ndotl = dot(wn, keyLightDir);

    // Grazing-angle limb accumulation produces the razor-crisp lit arc
    float fresnel = pow(clamp(1.0 - abs(wn.z), 0.0, 1.0), 2.15);
    float litArc = smoothstep(-0.28, 0.92, ndotl);
    float shadowSide = smoothstep(0.28, -0.82, ndotl);

    // Crisp hollow-core shell visibility: bright grazing edge, restrained center dots
    float frontFace = smoothstep(-0.95, 0.85, wn.z);

    if (a_kind < 0.5) {
      // Outer crisp Fibonacci particle shell
      float centerSparse = 0.24 + 0.76 * fresnel;
      float shellAlpha = (0.22 + litArc * 1.15) * centerSparse * (0.4 + 0.6 * frontFace);
      // Keep a delicate glowing amber-ember rim visible on the shadow right side (exact motion.dev)
      shellAlpha *= mix(1.0, 0.48, shadowSide * (1.0 - fresnel * 0.8));
      v_alpha = clamp(shellAlpha + rippleGlow * 0.9, 0.0, 1.0);
      v_light = clamp(litArc * 0.82 + fresnel * 0.62 + rippleGlow * 0.72, 0.0, 1.0);
      v_ember = clamp(shadowSide * 0.95 - litArc * 0.22, 0.0, 1.0);
    } else if (a_kind < 1.5) {
      // Dense internal tilted 3D prism band slicing across the hollow core
      float bandLit = smoothstep(-0.78, 0.82, dot(normalize(vec3(wn.x, wn.y * 0.4, wn.z)), keyLightDir));
      float bandDepth = smoothstep(-0.92, 0.62, wn.z);
      v_alpha = clamp((0.36 + bandLit * 0.9) * (0.48 + 0.52 * bandDepth) + rippleGlow * 0.55, 0.0, 1.0);
      v_light = clamp(0.54 + bandLit * 0.5 + rippleGlow * 0.48, 0.0, 1.0);
      v_ember = clamp((1.0 - bandLit) * 0.72, 0.0, 1.0);
    } else {
      // Delicate outer concentric dust veil extending ~20-26% past the sphere
      float haloFade = smoothstep(-0.52, 0.85, ndotl) * 0.78 + 0.2;
      float twinkle = 0.65 + 0.35 * sin(u_time * 0.9 + a_seed * 41.0);
      v_alpha = clamp((haloFade * 0.32 * twinkle) + rippleGlow * 0.42, 0.0, 0.8);
      v_light = clamp(litArc * 0.65 + rippleGlow * 0.45, 0.0, 1.0);
      v_ember = clamp(shadowSide * 0.85, 0.0, 1.0);
    }

    v_rippleGlow = clamp(rippleGlow, 0.0, 1.0);

    // Perspective projection
    float camZ = 3.25;
    float persp = 1.0 / (camZ - world.z);
    vec2 ndc = vec2((world.x * persp * u_scale) / u_aspect, world.y * persp * u_scale);
    gl_Position = vec4(ndc, -world.z * 0.1, 1.0);

    // Pin-point crisp grain (NOT fat blurry blobs!) — calibrated to motion.dev luminance
    float basePx = a_size * (1.12 + v_rippleGlow * 0.65) * persp * 2.55 * u_dpr;
    gl_PointSize = clamp(basePx, 1.15 * u_dpr, 4.0 * u_dpr);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float v_alpha;
  varying float v_light;
  varying float v_ember;
  varying float v_rippleGlow;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp pinpoint dot with delicate sub-pixel antialiasing
    float dotMask = smoothstep(0.5, 0.14, d);

    // Exact motion.dev color stops: champagne ivory -> warm gold -> amber -> reddish ember
    vec3 ivoryChampagne = vec3(1.00, 0.96, 0.80);
    vec3 metallicGold   = vec3(0.98, 0.78, 0.30);
    vec3 warmAmber      = vec3(0.90, 0.48, 0.14);
    vec3 burntEmber     = vec3(0.66, 0.24, 0.07);

    vec3 col = mix(warmAmber, metallicGold, smoothstep(0.18, 0.76, v_light));
    col = mix(col, ivoryChampagne, smoothstep(0.68, 1.05, v_light) * 0.82);
    col = mix(col, burntEmber, v_ember * (1.0 - v_rippleGlow * 0.45) * 0.78);

    // Local blush highlight matching the lit/shadow hue on click shockwave crest
    vec3 blushTint = mix(vec3(1.00, 0.95, 0.76), vec3(0.98, 0.52, 0.16), v_ember * 0.72);
    col = mix(col, blushTint, v_rippleGlow * 0.65);

    gl_FragColor = vec4(col, v_alpha * dotMask);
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

function rotateInverseY(v: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(-a);
  const s = Math.sin(-a);
  return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]];
}

function rotateInverseX(v: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(-a);
  const s = Math.sin(-a);
  return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]];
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
  pos: latLngToVec3(city.lat, city.lng, 1.025),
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
      alpha: false,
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

    // High-density pinpoint point cloud matching motion.dev's crisp grain
    const isNarrow = window.innerWidth < 768;
    const shellCount = isNarrow ? 9000 : 17500;
    const bandCount = isNarrow ? 2600 : 4800;
    const haloCount = isNarrow ? 1200 : 2400;
    const totalCount = shellCount + bandCount + haloCount;

    const positions = new Float32Array(totalCount * 3);
    const seeds = new Float32Array(totalCount);
    const sizes = new Float32Array(totalCount);
    const kinds = new Float32Array(totalCount);

    const rng = mulberry32(20261227);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // 1) Crisp Fibonacci outer spherical shell
    for (let i = 0; i < shellCount; i++) {
      const y = 1 - (i / (shellCount - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i + (rng() - 0.5) * 0.08;
      const jitter = 0.992 + rng() * 0.016;

      positions[i * 3] = Math.cos(theta) * rAtY * jitter;
      positions[i * 3 + 1] = y * jitter;
      positions[i * 3 + 2] = Math.sin(theta) * rAtY * jitter;

      seeds[i] = rng();
      sizes[i] = 0.68 + rng() * 0.72;
      kinds[i] = 0.0;
    }

    // 2) Dense tilted internal 3D geometric ribbon/prism band (slices cleanly through the hollow core)
    const bandTilt = 0.14;
    const btC = Math.cos(bandTilt);
    const btS = Math.sin(bandTilt);
    for (let j = 0; j < bandCount; j++) {
      const i = shellCount + j;
      // Distribute densely inside a tilted disc-like horizontal belt with crisp edges
      const angle = rng() * Math.PI * 2;
      const radius = 0.25 + Math.pow(rng(), 0.55) * 0.73;
      const thickness = (rng() - 0.5) * 0.24;

      const x0 = Math.cos(angle) * radius;
      const z0 = Math.sin(angle) * radius;
      const y0 = thickness;

      // Tilt slightly for dynamic edge-on diagonal presentation
      const y1 = y0 * btC - x0 * btS;
      const x1 = y0 * btS + x0 * btC;

      positions[i * 3] = x1;
      positions[i * 3 + 1] = y1;
      positions[i * 3 + 2] = z0;

      seeds[i] = rng();
      sizes[i] = 0.75 + rng() * 0.85;
      kinds[i] = 1.0;
    }

    // 3) Delicate outer concentric dust veil (halo sparkles extending ~18–26% past the sphere)
    for (let j = 0; j < haloCount; j++) {
      const i = shellCount + bandCount + j;
      const u = rng();
      const v = rng();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 1.08 + Math.pow(rng(), 1.35) * 0.24;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      seeds[i] = rng();
      sizes[i] = 0.55 + rng() * 0.65;
      kinds[i] = 2.0;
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
    const bufKind = bindAttr("a_kind", kinds, 1);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const rotYLoc = gl.getUniformLocation(program, "u_rotY");
    const rotXLoc = gl.getUniformLocation(program, "u_rotX");
    const aspectLoc = gl.getUniformLocation(program, "u_aspect");
    const scaleLoc = gl.getUniformLocation(program, "u_scale");
    const dprLoc = gl.getUniformLocation(program, "u_dpr");
    const dragEnergyLoc = gl.getUniformLocation(program, "u_dragEnergy");
    const dragDirLoc = gl.getUniformLocation(program, "u_dragDir");
    const rippleOriginLoc = gl.getUniformLocation(program, "u_rippleOrigin");
    const rippleAgeLoc = gl.getUniformLocation(program, "u_rippleAge");

    // Pre-allocated ring buffer of up to 6 live shockwave ripples
    const rippleOrigins = new Float32Array(MAX_RIPPLES * 3);
    const rippleAges = new Float32Array(MAX_RIPPLES).fill(-1);
    let nextRippleSlot = 0;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let sphereScale = 2.18;

    let rotY = -0.35;
    let rotX = 0.22;
    let velY = 0;
    let velX = 0;
    let dragEnergy = 0;
    let dragDirX = 1;
    let dragDirY = 0;
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;

    let elapsed = 0;
    let lastTs = performance.now();

    const triggerRippleAtClientPoint = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const aspect = width / Math.max(1, height);
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);

      // Ray-unit-sphere intersection in rotated world space matching vertex shader projection
      const camZ = 3.25;
      let rx = (ndcX * aspect) / sphereScale;
      let ry = ndcY / sphereScale;
      let rz = -1.0;
      const rLen = Math.hypot(rx, ry, rz);
      rx /= rLen;
      ry /= rLen;
      rz /= rLen;

      // Quadratic: t^2 + 2*(ro·rd)*t + (ro·ro - 1) = 0 with ro = (0,0,camZ)
      const b = 2 * camZ * rz;
      const c = camZ * camZ - 1.0;
      const disc = b * b - 4 * c;

      let hitWorld: [number, number, number];
      if (disc >= 0) {
        const t = (-b - Math.sqrt(disc)) * 0.5;
        hitWorld = [rx * t, ry * t, camZ + rz * t];
      } else {
        // Click slightly outside rim -> clamp to nearest silhouette point for crisp edge crest
        const normXY = Math.max(0.0001, Math.hypot(rx, ry));
        hitWorld = [rx / normXY, ry / normXY, 0.0];
      }

      // Un-rotate into sphere's local coordinate frame so the wave stays pinned while globe spins
      const unX = rotateInverseX(hitWorld, rotX);
      const local = rotateInverseY(unX, rotY);
      const lLen = Math.max(0.0001, Math.hypot(local[0], local[1], local[2]));

      const slot = nextRippleSlot % MAX_RIPPLES;
      nextRippleSlot++;
      rippleOrigins[slot * 3] = local[0] / lLen;
      rippleOrigins[slot * 3 + 1] = local[1] / lLen;
      rippleOrigins[slot * 3 + 2] = local[2] / lLen;
      rippleAges[slot] = 0.0;
    };

    const updateCityMarkers = (ry: number, rx: number) => {
      const aspect = width / Math.max(1, height);
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const camZ = 3.25;
      const cssW = width / dpr;
      const cssH = height / dpr;

      for (let i = 0; i < CITY_VECTORS.length; i++) {
        const el = pinRefs.current[i];
        if (!el) continue;
        const [px, py, pz] = CITY_VECTORS[i].pos;

        const x1 = cy * px + sy * pz;
        const z1 = -sy * px + cy * pz;
        const y2 = cx * py - sx * z1;
        const z2 = sx * py + cx * z1;

        const persp = 1.0 / (camZ - z2);
        const ndcX = (x1 * persp * sphereScale) / aspect;
        const ndcY = y2 * persp * sphereScale;

        const screenX = (ndcX * 0.5 + 0.5) * cssW;
        const screenY = (-ndcY * 0.5 + 0.5) * cssH + (CITY_VECTORS[i].labelOffset ?? 0);

        // Smooth front-hemisphere fade so back cities stay completely hidden
        const vis = Math.max(0, Math.min(1, (z2 - 0.16) / 0.42));
        const smoothAlpha = vis * vis * (3 - 2 * vis);

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = smoothAlpha.toFixed(3);
      }
    };

    const drawFrame = () => {
      const aspect = width / Math.max(1, height);

      // Seamless matte #080808 canvas matching motion.dev
      gl.clearColor(8 / 255, 8 / 255, 8 / 255, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform1f(rotYLoc, rotY);
      gl.uniform1f(rotXLoc, rotX);
      gl.uniform1f(aspectLoc, aspect);
      gl.uniform1f(scaleLoc, sphereScale);
      gl.uniform1f(dprLoc, dpr);
      gl.uniform1f(dragEnergyLoc, dragEnergy);
      gl.uniform2f(dragDirLoc, dragDirX, dragDirY);
      gl.uniform3fv(rippleOriginLoc, rippleOrigins);
      gl.uniform1fv(rippleAgeLoc, rippleAges);
      gl.drawArrays(gl.POINTS, 0, totalCount);

      updateCityMarkers(rotY, rotX);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, rect.width < 768 ? 1.5 : 2.0);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      // Proportion matched to motion.dev (~440px diameter on desktop)
      sphereScale = rect.width < 768 ? 1.85 : 2.22;
      drawFrame();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastX = e.clientX;
      lastY = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
      velX = 0;
      velY = 0;
      setIsDragging(true);
      // Trigger the signature elastic shockwave ripple immediately on press!
      triggerRippleAtClientPoint(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      velY = dx * 0.0055;
      velX = dy * 0.004;
      rotY += velY;
      rotX = Math.max(-0.55, Math.min(0.62, rotX + velX));

      const speed = Math.hypot(dx, dy);
      if (speed > 0.5) {
        dragDirX = dx / speed;
        dragDirY = -dy / speed;
        dragEnergy = Math.min(1.0, dragEnergy + speed * 0.02);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      // Suppress unused warning while letting clean click release keep momentum
      void (Math.hypot(e.clientX - downX, e.clientY - downY));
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
        // Always advance active click ripples smoothly even if user paused orbit
        for (let i = 0; i < MAX_RIPPLES; i++) {
          if (rippleAges[i] >= 0) {
            rippleAges[i] += delta;
            if (rippleAges[i] > 1.35) rippleAges[i] = -1;
          }
        }
        dragEnergy *= 0.9;

        if (!pausedRef.current) {
          elapsed += delta;
          if (!pointerDown) {
            rotY += 0.13 * delta + velY;
            rotX = Math.max(-0.55, Math.min(0.62, rotX + velX));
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
      gl.deleteBuffer(bufKind);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#080808] select-none ${
        isDragging ? "cursor-grabbing" : "cursor-pointer"
      } ${className}`}
    >
      {/* Fallback radial globe for reduced-motion / non-WebGL browsers */}
      {(reducedMotion || !webglReady) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-400/25 bg-[radial-gradient(circle_at_30%_30%,rgba(253,224,71,0.22),rgba(217,119,6,0.12)_48%,#080808_78%)] sm:h-[28rem] sm:w-[28rem]"
        />
      )}

      {/* Exact #080808 seamless WebGL Particle Globe */}
      {!reducedMotion && webglReady && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
      )}

      {/* Clean, razor-minimal 3D-projected global city pins */}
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
                className={`rounded-full ${
                  city.hub
                    ? "h-1.5 w-1.5 bg-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                    : "h-1 w-1 bg-amber-200/80"
                }`}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber-100/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)] sm:text-[10px]">
                {city.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Subtle corner controls */}
      {!reducedMotion && webglReady && (
        <div className="pointer-events-auto absolute bottom-3 right-3 z-20 flex items-center gap-2 sm:bottom-4 sm:right-4">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-500 sm:inline-block">
            Click or Drag
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPaused((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0d0d0d]/85 px-2.5 py-1 text-[10px] font-medium tracking-wide text-neutral-300 backdrop-blur-md transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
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
