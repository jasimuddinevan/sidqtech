"use client";

export type OpticalSceneKind =
  | "hero"
  | "escalation"
  | "injection"
  | "radar"
  | "sandbox"
  | "offense"
  | "stress24h"
  | "trace"
  | "hardening";

export interface OpticalRenderState {
  kind: OpticalSceneKind;
  width: number;
  height: number;
  time: number;
  progress: number;
  tiltX: number;
  tiltY: number;
  active: number;
  activeSmooth: number;
  pulse: number;
  inspectX: number | null;
  hoveredIdx: number | null;
  isLight: boolean;
}

type Pt2 = [number, number];
type ProjectFn = (u: number, v: number, z: number) => Pt2;

interface Palette {
  blue: string;
  gold: string;
  mint: string;
  red: string;
  white: string;
  ink: string;
  grid: string;
  star: string;
  diskFill: string;
  chipDark: string;
  chipSpreader: string;
  chipGold: string;
  chipUpper: string;
  chipDie: string;
  tileA: string;
  tileB: string;
  domeRim: string;
  domeSpecLeft: string;
  domeSpecRight: string;
  domeStops: [number, string][];
}

const DARK_PALETTE: Palette = {
  blue: "#75bdff",
  gold: "#ffd687",
  mint: "#70edd1",
  red: "#ff856f",
  white: "#e5efff",
  ink: "#b8c8de",
  grid: "#789dc733",
  star: "#e5efff",
  diskFill: "#071322aa",
  chipDark: "#132238",
  chipSpreader: "#152032",
  chipGold: "#352d26",
  chipUpper: "#121e30",
  chipDie: "#121924",
  tileA: "#263c54",
  tileB: "#385679",
  domeRim: "#d4f9ffbf",
  domeSpecLeft: "#d0f8ff88",
  domeSpecRight: "#488aff64",
  domeStops: [
    [0, "#456da300"],
    [0.64, "#2e71ab14"],
    [0.9, "#5bcbff30"],
    [0.98, "#97e4ff68"],
    [1, "#dbffffcc"],
  ],
};

const LIGHT_HERO_PALETTE: Palette = {
  blue: "#1d4ed8",
  gold: "#9a6b16",
  mint: "#0f766e",
  red: "#b91c1c",
  white: "#0f172a",
  ink: "#334155",
  grid: "#1e293b22",
  star: "#334155",
  diskFill: "#cbd5e138",
  chipDark: "#1e293b",
  chipSpreader: "#334155",
  chipGold: "#7c5310",
  chipUpper: "#1e3a8a",
  chipDie: "#1e293b",
  tileA: "#cbd5e1",
  tileB: "#94a3b8",
  domeRim: "#2563eb66",
  domeSpecLeft: "#ffffffb5",
  domeSpecRight: "#2563eb33",
  domeStops: [
    [0, "#ffffff00"],
    [0.64, "#2563eb10"],
    [0.9, "#1d4ed826"],
    [0.98, "#2563eb48"],
    [1, "#ffffffaa"],
  ],
};

const TAU = Math.PI * 2;
const { sin, cos, PI, min, max, round, hypot } = Math;

const clamp01 = (x: number) => min(1, max(0, x));
const arr = <T,>(n: number, fn: (idx: number) => T): T[] =>
  Array.from({ length: n }, (_, j) => fn(j));

function mixPt(a: Pt2, b: Pt2, q: number): Pt2 {
  return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
}

function createProjector(x: number, y: number, r: number, a: number, e = 0.44): ProjectFn {
  const ca = cos(a);
  const sa = sin(a);
  const ez = Math.sqrt(Math.max(0.01, 1 - e * e));
  return (u: number, v: number, z: number): Pt2 => [
    x + r * (u * ca - v * sa),
    y + r * ((u * sa + v * ca) * e - z * ez),
  ];
}

function getTopologyNodes(kind: "injection" | "sandbox" | "trace", active: number, pal: Palette) {
  const traceNames = [
    ["Report export", "Workspace trust", "Tenant guard"],
    ["Billing redeem", "Non-lock read", "Atomic DB lock"],
    ["Assistant call", "Flat privileges", "Tool isolation"],
  ][max(0, min(2, active))];

  if (kind === "trace") {
    return [
      [0.16, 0.5, traceNames[0], pal.blue],
      [0.5, 0.5, traceNames[1], pal.red],
      [0.84, 0.5, traceNames[2], pal.mint],
    ] as [number, number, string, string][];
  }
  if (kind === "sandbox") {
    return [
      [0.18, 0.25, "Production", pal.mint],
      [0.18, 0.72, "Guarded live", pal.blue],
      [0.53, 0.48, "Sandbox twin", pal.gold],
      [0.85, 0.48, "Attack suite", pal.red],
    ] as [number, number, string, string][];
  }
  return [
    [0.14, 0.48, "Application", pal.blue],
    [0.5, 0.235, "AI stress probe", pal.gold],
    [0.5, 0.71, "Decode flaws", pal.red],
    [0.86, 0.48, "Encrypted core", pal.mint],
  ] as [number, number, string, string][];
}

function getRadarGeometry(W: number, H: number) {
  const x = W * 0.5;
  const y = H * 0.48;
  const R = min(W * 0.345, H * 0.42);
  const pt = (angle: number, rad: number, z = 0): Pt2 => [
    x + sin(angle) * rad * R,
    y - cos(angle) * rad * R * 0.7 - z,
  ];
  return { x, y, R, pt };
}

/**
 * Hit-tests interactive targets inside radar, pillar bars, and 3D node topologies
 * so cursor hovers and clicks can drive bidirectional card synchronization.
 */
export function hitTestOpticalScene(
  kind: OpticalSceneKind,
  W: number,
  H: number,
  px: number | null,
  py: number | null
): number | null {
  if (px === null || py === null || !W || !H) return null;

  if (kind === "radar") {
    const { R, pt } = getRadarGeometry(W, H);
    const threshold = max(36, R * 0.42);
    let best: number | null = null;
    let bestDist = Infinity;
    for (let k = 0; k < 5; k++) {
      const ang = (k * TAU) / 5;
      const tip = pt(ang, 0.92, 12);
      const lbl = pt(ang, 1.3, 11);
      const d = min(hypot(px - tip[0], py - tip[1]), hypot(px - lbl[0], py - lbl[1]));
      if (d < threshold && d < bestDist) {
        best = k;
        bestDist = d;
      }
    }
    return best;
  }

  if (kind === "offense") {
    if (py < 24 || py > H - 10) return null;
    const colW = W / 4;
    const idx = Math.floor(px / colW);
    return idx >= 0 && idx < 4 ? idx : null;
  }

  if (kind === "injection" || kind === "sandbox" || kind === "trace") {
    const nodes = getTopologyNodes(kind, 0, DARK_PALETTE);
    const narrow = W < 615;
    const scale = min(narrow ? 24 : 44, W / 13);
    const threshold = max(40, scale * 1.9);
    let best: number | null = null;
    let bestDist = Infinity;
    nodes.forEach(([u, v], j) => {
      const d = hypot(px - u * W, py - v * H);
      if (d < threshold && d < bestDist) {
        best = j;
        bestDist = d;
      }
    });
    return best;
  }

  return null;
}

class OpticalBrush {
  constructor(
    private ctx: CanvasRenderingContext2D,
    private w: number,
    private h: number,
    private pal: Palette
  ) {}

  path(points: Pt2[], stroke: string | null, lineWidth = 1, fill?: string | CanvasGradient) {
    const g = this.ctx;
    g.beginPath();
    points.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = lineWidth;
      g.stroke();
    }
  }

  dot([x, y]: Pt2, r: number, fill: string | CanvasGradient) {
    const g = this.ctx;
    g.beginPath();
    g.arc(x, y, max(0.35, r), 0, TAU);
    g.fillStyle = fill;
    g.fill();
  }

  glow([x, y]: Pt2, r: number, hexWithAlpha: string) {
    if (r <= 0.5) return;
    const grad = this.ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hexWithAlpha);
    grad.addColorStop(1, `${hexWithAlpha.slice(0, 7)}00`);
    this.dot([x, y], r, grad);
  }

  text(
    str: string,
    x: number,
    y: number,
    color = this.pal.white,
    size = 11,
    maxWidth = this.w
  ) {
    const g = this.ctx;
    const bump = size < 13 ? (this.w > 660 ? 2 : this.w > 410 ? 1 : 0) : 0;
    g.font = `500 ${size + bump}px Geist, Inter, Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = color;
    g.fillText(str, x, y, maxWidth);
  }

  ramp(a: Pt2, b: Pt2, ...colors: string[]): CanvasGradient {
    const grad = this.ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    colors.forEach((c, k) => grad.addColorStop(k / (colors.length - 1), c));
    return grad;
  }

  flare(pt: Pt2, c: string, r: number) {
    this.glow(pt, r, `${c}88`);
    this.glow(pt, r * 0.43, `${c}ca`);
    this.dot(pt, max(1, r * 0.066), "#faffff");
  }

  packet(a: Pt2, b: Pt2, q: number, c: string) {
    const pt = mixPt(a, b, q);
    this.path([mixPt(a, b, max(0, q - 0.1)), pt], c, 2);
    this.glow(pt, 12, `${c}94`);
    this.dot(pt, 2.4, "#ffffff");
  }

  floorGrid() {
    const w = this.w;
    const h = this.h;
    for (let j = -15; j <= 15; j++) {
      this.path(
        [
          [w / 2 + (w * j) / 14, h],
          [w / 2 + (w * j) / 30, 0],
        ],
        "#a1caff0b"
      );
    }
    for (let j = 0; j < 14; j++) {
      const y = h * (j / 14) ** 1.6;
      this.path(
        [
          [0, y],
          [w, y],
        ],
        "#a1caff0d"
      );
    }
  }

  block(
    proj: ProjectFn,
    r: number,
    z: number,
    h: number,
    c: string,
    fill = "#132238",
    v = r,
    pillarGlow = false
  ) {
    const quad = (t: number, f = 1): Pt2[] => [
      proj(-r * f, -v * f, t),
      proj(r * f, -v * f, t),
      proj(r * f, v * f, t),
      proj(-r * f, v * f, t),
    ];
    const top = quad(z + h);
    const base = quad(z);
    const rim = quad(z + h, 0.93);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      if (top[j][0] < top[k][0]) continue;
      const sideColors =
        pillarGlow && h > 0.4
          ? [`${c}d8`, `${c}63`, `${c}aa`, `${c}44`]
          : [`${c}89`, "#22364d", "#101625", `${c}6a`];
      this.path(
        [top[j], top[k], base[k], base[j]],
        `${c}85`,
        0.85,
        this.ramp(top[j], top[k], ...sideColors)
      );
      this.path([mixPt(top[j], base[j], 0.84), mixPt(top[k], base[k], 0.84)], `${c}83`, 0.7);
      this.path([top[j], base[j]], `${c}cd`, 1);
    }
    this.path(top, `${c}ef`, 1, this.ramp(top[0], top[2], this.pal.white, c, "#0d1628", c));
    this.path(rim, "#020b1890", 0.8, this.ramp(top[3], top[1], `${c}90`, fill, fill, `${c}a8`));
    this.path([top[3], top[0], top[1]], "#ffffff9a", 0.75);
    return top;
  }

  ticks(proj: ProjectFn, r: number, n: number, c: string, z = 0) {
    for (let j = 0; j < n; j++) {
      const u = (j * TAU) / n;
      const pt = (d: number) => proj(d * cos(u), d * sin(u), z);
      this.path([pt(r), pt(r * (j % 5 ? 0.976 : 0.93))], c, j % 5 ? 0.7 : 1.4);
    }
  }

  disk(proj: ProjectFn, r: number, z: number, c: string) {
    const edge = arr(97, (k) => proj(r * cos((k * TAU) / 96), r * sin((k * TAU) / 96), z));
    this.path(edge, `${c}52`, 1, this.pal.diskFill);
    this.ticks(proj, r * 0.96, 60, `${c}9a`, z);
  }

  legend(a: string, b: string, colA: string, colB: string) {
    this.text(`● ${a}`, this.w * 0.25, this.h - 12, colA, 10, this.w * 0.46);
    this.text(`● ${b}`, this.w * 0.75, this.h - 12, colB, 10, this.w * 0.46);
  }
}

function drawHero(b: OpticalBrush, ctx: CanvasRenderingContext2D, st: OpticalRenderState, pal: Palette) {
  const { width: W, height: H, time, progress: p, tiltX, tiltY, pulse, isLight } = st;
  const r = min(W / 2.38, H / 2.06);
  const x = W / 2;
  const y = H * 0.62 + sin(time * 0.85) * 3;
  const a = 0.65 + p * 0.8 + tiltX * 0.42 + 0.09 * sin(time * 0.37);
  const elev = max(0.28, min(0.76, 0.43 + p * 0.2 + tiltY * 0.14));
  const proj = createProjector(x, y, r, a, elev);

  b.glow([x, y - r * 0.25], r * 1.12, isLight ? "#245bdb18" : "#30528d65");
  for (let j = 0; j < 390; j++) {
    ctx.globalAlpha = (isLight ? 0.2 : 0.42) + 0.26 * sin(time + j);
    b.dot(
      [W * (0.5 + 0.5 * sin(j * 34.57)), H * (0.5 + 0.5 * cos(j * 67.13))],
      0.45 + (j % 4) * 0.2,
      pal.star
    );
  }
  ctx.globalAlpha = 1;

  const arc = (radius: number, z: number, start = 0, span = TAU) =>
    arr(91, (j) => proj(radius * cos(start + (span * j) / 90), radius * sin(start + (span * j) / 90), z));

  b.disk(proj, 1.02, -0.155, pal.blue);
  b.ticks(proj, 1.12, 160, `${pal.blue}5a`, -0.15);

  for (let k = 0; k < 4; k++) {
    b.path(arc(0.82 + 0.075 * k, -0.15), `${pal.blue}40`, 1);
    b.path(
      arc(0.82 + 0.075 * k, -0.15, time * 0.23 + k * 2 + p * 4, 0.8),
      k % 2 ? pal.gold : pal.blue,
      1.6
    );
  }

  for (let j = 0; j < 4; j++) {
    const cj = cos((j * PI) / 2);
    const sj = sin((j * PI) / 2);
    for (let k = -8; k <= 8; k++) {
      const f = (u: number, v: number) => proj(u * cj - v * sj, u * sj + v * cj, -0.105);
      const v = k * 0.055;
      const len = 0.74 + 0.14 * cos(k * 34);
      const route = [f(0.52, v), f(len, v), f(len + 0.1, v * 1.35), f(0.98, v * 1.35)];
      b.path(route, `${pal.blue}58`, 0.85);
      b.dot(route[3], 1.5, pal.blue);
      if (k % 4 === 0) b.packet(route[1], route[0], (time * 0.5 + j * 0.1 + p) % 1, pal.gold);
    }
  }

  b.block(proj, 0.57, -0.12, 0.07, pal.blue, pal.chipDark);
  for (let j = 0; j < 4; j++) {
    const cj = cos((j * PI) / 2);
    const sj = sin((j * PI) / 2);
    for (let k = -10; k <= 10; k++) {
      const f = (u: number) => proj(u * cj - k * 0.043 * sj, u * sj + k * 0.043 * cj, -0.02);
      b.path([f(0.48), f(0.56)], pal.gold, 2.1);
    }
  }

  const lift = 0.18 * sin(p * PI);
  b.block(proj, 0.49, -0.035, 0.085, pal.blue, pal.chipSpreader);
  b.block(proj, 0.45, 0.055 + lift, 0.045, pal.gold, pal.chipGold);
  b.block(proj, 0.42, 0.11 + lift * 1.6, 0.055, pal.blue, pal.chipUpper);

  const zTop = 0.17 + lift * 1.6;
  for (let j = -6; j <= 6; j++) {
    for (let k = -6; k <= 6; k++) {
      const u = j * 0.061;
      const v = k * 0.061;
      const quad = [
        [u, v],
        [u + 0.048, v],
        [u + 0.048, v + 0.048],
        [u, v + 0.048],
      ].map(([pu, pv]) => proj(pu, pv, zTop));
      b.path(quad, `${pal.blue}55`, 0.6, (j + k) % 3 ? pal.tileA : pal.tileB);
    }
  }

  const pulseSurge = pulse < 1.3 ? max(0, 1 - pulse / 1.3) : 0;
  const center = proj(0, 0, zTop + 0.04);
  b.block(proj, 0.25, zTop, 0.036, pal.gold, pal.chipDie);
  b.glow(center, r * (0.37 + pulseSurge * 0.24), isLight ? "#9a6b1633" : "#ffcc603d");

  ctx.save();
  ctx.translate(center[0], center[1]);
  const axisPt = proj(1, 0, 0);
  ctx.rotate(Math.atan2(axisPt[1] - y, axisPt[0] - x));
  ctx.scale(1, 0.78);
  b.text("AAS", 0, 0, isLight ? "#fffbeb" : pal.gold, r * 0.158);
  ctx.restore();

  for (let k = 0; k < 4; k++) {
    const u = (k * PI) / 2 + 0.785;
    b.flare(proj(0.58 * cos(u), 0.58 * sin(u), zTop), pal.gold, r * 0.075);
  }

  const R = 0.94 + 0.06 * p;
  const rr = r * R;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, rr, PI, TAU);
  ctx.ellipse(x, y, rr, rr * elev, 0, 0, PI);
  ctx.closePath();
  ctx.clip();
  const glass = ctx.createRadialGradient(x, y, rr * 0.38, x, y, rr);
  pal.domeStops.forEach(([stop, color]) => glass.addColorStop(stop, color));
  ctx.fillStyle = glass;
  ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  b.glow([x - rr * 0.54, y - rr * 0.82], rr * 0.53, pal.domeSpecLeft);
  b.glow([x + rr * 0.84, y - rr * 0.35], rr * 0.5, pal.domeSpecRight);
  ctx.restore();

  b.path(
    arr(101, (j) => [x + rr * cos(PI + (j * PI) / 100), y + rr * sin(PI + (j * PI) / 100)]),
    pal.domeRim,
    1.1
  );

  const dome = (u: number, v: number) => proj(R * cos(u) * cos(v), R * sin(u) * cos(v), R * sin(v));
  for (let k = 0; k < 12; k++) {
    const v = (k * PI) / 24;
    const d = v + PI / 24;
    for (let j = 0; j < 36; j++) {
      const u = ((j + k * 0.5) * TAU) / 36;
      const nxt = u + TAU / 36;
      if (sin(u + a) < -0.02) continue;
      const pt = dome(u, v);
      const next = dome(nxt, v);
      const peak = dome((u + nxt) / 2, d);
      b.path([pt, next, peak, pt], `${pal.blue}32`, 0.52);
      if ((k + j) % 5 === 0) b.dot(pt, 1.05, isLight ? "#1d4ed850" : "#bdeaff88");
    }
  }

  // Click-triggered radial shockwave sweeping over the dome latitude
  if (pulseSurge > 0.01) {
    const shockAng = (1 - pulseSurge) * (PI * 0.48);
    ctx.globalAlpha = pulseSurge * 0.85;
    b.path(
      arc(R * cos(shockAng), R * sin(shockAng), -a, PI),
      pal.gold,
      2.2
    );
    b.path(arc(R * (1 + (1 - pulseSurge) * 0.24), -0.05), pal.mint, 1.3);
    ctx.globalAlpha = 1;
  }

  const scan = (time * 0.13 + p * 0.8) % 1;
  b.path(arc(R * cos(scan * 1.57), R * sin(scan * 1.57)), `${pal.mint}ac`, 1.5);
  b.path(arc(R, 0, -a, PI), pal.mint, 1.5);
  for (let j = 0; j < 3; j++) {
    const u = time * 0.34 + j * 2 + p * 3;
    b.flare(proj(R * cos(u), R * sin(u), 0), pal.mint, r * 0.09);
  }

  for (let j = 0; j < 6; j++) {
    const u = (j * TAU) / 6 - time * 0.12;
    const hit = dome(u, 0.48 + 0.3 * sin(j));
    const q = (time * 0.5 + j * 0.31 + p) % 1;
    const start = mixPt([x, y], hit, 1.45);
    if (sin(u + a) < 0) continue;
    b.packet(start, hit, q, pal.red);
    if (q > 0.68) {
      const f = (q - 0.68) / 0.32;
      ctx.globalAlpha = 1 - f;
      b.flare(hit, pal.red, 30);
      b.path(
        arr(40, (k) =>
          dome(u + f * 0.17 * cos((k * TAU) / 39), 0.48 + 0.3 * sin(j) + f * 0.17 * sin((k * TAU) / 39))
        ),
        pal.gold,
        1.4
      );
      ctx.globalAlpha = 1;
    }
  }
}

function drawChart(b: OpticalBrush, ctx: CanvasRenderingContext2D, st: OpticalRenderState, pal: Palette) {
  const { kind, width: W, height: H, time, progress: p, inspectX } = st;
  const light = kind === "escalation";
  const clock = kind === "stress24h";
  const ink = light ? "#4d5b67" : pal.ink;
  const c = light ? "#ae391d" : clock ? pal.gold : pal.mint;
  const d = light ? "#4064a1" : clock ? pal.blue : pal.red;
  const breathe = 1 + 0.22 * sin(time * 2.4);

  const seriesA = light
    ? arr(8, (j) => round(28 + 9 * j + 6 * sin(0.65 * j)))
    : clock
      ? arr(9, (j) => round(52 + ((7 * j) % 28) + 4.8 * sin(j * 0.85)))
      : [34, 72, 91, 98];
  const seriesB = light
    ? arr(8, (j) => round(32 + 2.5 * cos(0.4 * j)))
    : clock
      ? arr(9, (j) => 28 + ((11 * j) % 34))
      : [78, 36, 14, 3];

  const nMax = seriesA.length - 1;
  const wide = W > 580;
  const margin = wide ? 55 : 33;
  const depth = wide ? 39 : 13;
  const raw = inspectX === null ? p : clamp01((inspectX - margin) / (W - 2 * margin));
  const cursor = kind === "hardening" && inspectX !== null ? round(raw * 3) / 3 : raw;

  const projChart = (vx: number, vy: number, vz: number): Pt2 => [
    margin + vx * (W - 2 * margin) + vz * depth,
    H - 58 - (vy * (H - 106)) / 100 - vz * 21,
  ];

  for (let j = 0; j <= 4; j++) {
    const gy = j * 25;
    b.path([projChart(0, gy, 0), projChart(0, gy, 1), projChart(1, gy, 1)], light ? "#dce5eb" : pal.grid);
    b.text(String(gy), 16, projChart(0, gy, 0)[1], ink, 9);
  }

  for (let j = 0; j <= nMax; j++) {
    const vx = j / nMax;
    b.path([projChart(vx, 0, 0), projChart(vx, 0, 1), projChart(vx, 100, 1)], light ? "#dce5eb" : "#7695bb2d");
    if (W > 450 || (j % 2 === 0 && (!light || j < 6)) || j === nMax || kind === "hardening") {
      const lbl = light
        ? `T+${3 * j}m`
        : clock
          ? `${3 * j}h`
          : ["Baseline", "Encrypted", "Logic locked", "AI-Proof"][j];
      b.text(lbl, projChart(vx, 0, 0)[0], H - 40, ink, 10, (W - 12) / (nMax + 1));
    }
  }

  const drawRibbon = (values: number[], zDepth: number, col: string) => {
    const sample = (q: number) => {
      const idx = min(nMax - 1, Math.floor(q * nMax));
      return values[idx] + (values[idx + 1] - values[idx]) * (q * nMax - idx);
    };
    const pt = (q: number) => projChart(q, sample(q), zDepth);
    const coords = values.map((_, j) => pt(j / nMax));
    const shift = ([sx, sy]: Pt2): Pt2 => [sx + depth * 0.3, sy - 6];

    b.path(coords.concat([...coords].reverse().map(shift)), `${col}55`, 1, `${col}12`);
    for (let k = 0; k <= nMax; k++) b.dot(coords[k], 2.3, `${col}70`);

    const activePts = coords.slice(0, Math.ceil(cursor * nMax)).concat([pt(cursor)]);
    const front = activePts.concat([projChart(cursor, 0, zDepth), projChart(0, 0, zDepth)]);
    b.path(front, null, 0, b.ramp([0, 24], [0, H - 49], `${col}a8`, `${col}55`, `${col}07`));

    ctx.save();
    ctx.clip();
    for (let j = 0; j < 82; j++) {
      const sx = margin + ((W - 2 * margin) * j) / 81;
      b.path(
        [
          [sx, 24],
          [sx, H - 52],
        ],
        `${col}29`,
        1
      );
    }
    ctx.restore();

    b.path(
      activePts.concat([...activePts].reverse().map(shift)),
      col,
      0.8,
      b.ramp([0, 0], [W, 0], col, `${col}66`, col, `${col}55`, col)
    );
    b.path(activePts, light ? col : "#ffffffb0", 1.35);
    activePts.forEach((p0) => {
      b.dot(p0, 3, col);
      b.dot(p0, 1.35, "#ffffff");
    });
    const edge = pt(cursor);
    b.path(
      [projChart(cursor, 0, zDepth), edge, shift(edge), shift(projChart(cursor, 0, zDepth))],
      `${col}aa`,
      0.8,
      `${col}24`
    );
    b.flare(edge, col, 15 * breathe);
    return round(sample(cursor));
  };

  const low = drawRibbon(seriesB, 0.84, d);
  const high = drawRibbon(seriesA, 0, c);
  const title = light
    ? `T+${round(cursor * 21)} min`
    : clock
      ? `${String(Math.floor(round(cursor * 1440) / 60)).padStart(2, "0")}:${String(
          round(cursor * 1440) % 60
        ).padStart(2, "0")}`
      : ["Baseline", "Encrypted", "Logic locked", "AI-Proof"][Math.floor(cursor * 3)];

  const mid = W / 2;
  b.text(title, mid, 15, ink, 13);
  b.text(`● ${high}`, mid - 74, 15, c, 13);
  b.text(`● ${low}`, mid + 74, 15, d, 13);
  b.legend(
    light ? "AI attack capability" : clock ? "Adversarial concurrency" : "Defense strength",
    light ? "Static defense ceiling" : clock ? "Edge state probes" : "Exploit surface",
    c,
    d
  );
}

function drawRadar(b: OpticalBrush, st: OpticalRenderState, pal: Palette) {
  const { width: W, height: H, time, progress: p, activeSmooth, tiltX, tiltY, hoveredIdx } = st;
  const { x, y, R, pt } = getRadarGeometry(W, H);
  const ring = (rad: number, z = 0) => arr(5, (j) => pt((j * TAU) / 5, rad, z));
  const deck = createProjector(x, y, R, tiltX * 0.22, clamp01(0.68 + tiltY * 0.08));

  b.disk(deck, 1.038, -0.085, pal.blue);
  b.ticks(deck, 1.06, 100, `${pal.blue}88`);

  const angle = time * 0.64 + p * TAU;
  for (let k = 0; k < 28; k++) {
    const u = angle - k * 0.026;
    b.path(
      [[x, y], deck(cos(u), sin(u), 0), deck(cos(u + 0.03), sin(u + 0.03), 0)],
      null,
      0,
      `rgba(78,180,255,${(0.23 * (1 - k / 28)).toFixed(3)})`
    );
  }
  b.path([[x, y], deck(cos(angle), sin(angle), 0)], `${pal.blue}aa`, 1.2);
  for (let j = 1; j <= 5; j++) b.path(ring(j / 5), "#7095c950", 1, "#0d1b2a22");
  for (let j = 0; j < 5; j++) b.path([[x, y], pt((j * TAU) / 5, 1)], `${pal.blue}58`);

  const drawLayer = (data: number[], col: string, zDepth: number) => {
    const pts = data.map((v, j) => pt((j * TAU) / 5, v / 100, zDepth));
    pts.forEach((aPt, j) => {
      const bPt = pts[(j + 1) % 5];
      b.path(
        [aPt, bPt, [bPt[0], bPt[1] + zDepth], [aPt[0], aPt[1] + zDepth]],
        `${col}58`,
        1,
        `${col}22`
      );
    });
    b.path(pts, col, 1.6, b.ramp([x - R, y], [x + R, y], `${col}55`, `${col}0e`, `${col}4c`));
    pts.forEach((aPt, j) => {
      const prox = max(0, 1 - Math.abs(activeSmooth - j));
      const hoverBoost = hoveredIdx === j ? 4 : 0;
      b.path([[x, y - zDepth], aPt], `${col}64`, 0.8);
      b.flare(aPt, col, 8 + 6 * prox + hoverBoost);
    });
  };

  drawLayer([42, 35, 28, 46, 40], pal.blue, 6);
  drawLayer(
    [86, 82, 88, 79, 84].map((v, j) => {
      const prox = max(0, 1 - Math.abs(activeSmooth - j));
      return v * (0.7 + 0.3 * p) + 7 * prox + (hoveredIdx === j ? 4 : 0);
    }),
    pal.gold,
    12 + 12 * p
  );

  // Smoothly glides the active target beam between pentagon spokes
  const targetAng = (max(0, min(4, activeSmooth)) * TAU) / 5;
  const beam = pt(targetAng, 0.84, 16);
  b.path([[x, y], beam], pal.gold, 1.9);
  b.glow(beam, 22, `${pal.gold}bb`);

  const labels = ["API chaining", "Race bursts", "Prompt hijack", "Token replay", "Origin drift"];
  labels.forEach((s, k) => {
    const labelPt = pt((k * TAU) / 5, 1.3, 11);
    const u = labelPt[0];
    const v = labelPt[1] + (k === 2 || k === 3 ? 9 : 0);
    const isLit = Math.round(activeSmooth) === k || hoveredIdx === k;
    b.text(s, min(W - 42, max(42, u)), v, isLit ? pal.gold : pal.white, hoveredIdx === k ? 11 : 10, W * 0.28);
  });
  b.legend("AI attack reach", "Perimeter coverage", pal.gold, pal.blue);
}

function drawBars(b: OpticalBrush, st: OpticalRenderState, pal: Palette) {
  const { width: W, height: H, time, progress: p, tiltX, tiltY, activeSmooth, hoveredIdx } = st;
  const names = ["API logic", "Auth flow", "Concurrency", "LLM prompts"];
  const groups = [
    [68, 74, 80, 71],
    [22, 30, 18, 14],
  ];

  names.forEach((name, j) => {
    const x = (W * (j + 0.5)) / 4;
    const scale = min(26, W * 0.042);
    const bottom = H - 55;
    const proj = createProjector(x, bottom, scale, 0.48 + tiltX * 0.18, clamp01(0.39 + tiltY * 0.08));
    const groupIdx = Math.floor(j / 2);
    const activeWeight = max(0, 1 - Math.abs(activeSmooth - groupIdx));
    const isHovered = hoveredIdx === j;
    const diskCol = activeWeight > 0.45 || isHovered ? pal.gold : pal.blue;

    b.disk(proj, 1.66, -0.2, diskCol);
    b.block(proj, 1.36, -0.16, 0.16, isHovered ? pal.gold : "#425a76", "#1a293d", 0.79);

    groups.forEach((data, k) => {
      const offset = (k ? 1 : -1) * 0.69;
      const c = k ? pal.blue : pal.gold;
      const val = data[j];
      const barH = ((val * 0.01 * (H - 88)) / scale) * (0.12 + 0.88 * clamp01((p * 1.6 - j * 0.2) * 1.6));
      const shifted: ProjectFn = (u, v, z) => proj(u + offset, v, z);

      b.block(shifted, 0.46, 0, barH, c, `${c}aa`, 0.46, true);
      for (let z = 0.24; z < barH; z += 0.49) {
        b.path([shifted(-0.46, 0.46, z), shifted(0.46, 0.46, z), shifted(0.46, -0.46, z)], `${c}77`, 0.9);
      }
      const top = shifted(0, 0, barH);
      b.glow(top, scale * (isHovered ? 1.35 : 0.85 + 0.25 * activeWeight), `${c}66`);
      const scan = barH * ((time * 0.3 + j * 0.2) % 1);
      b.path(
        [shifted(-0.46, 0.46, scan), shifted(0.46, 0.46, scan), shifted(0.46, -0.46, scan)],
        c,
        isHovered ? 2.1 : 1.6
      );
      b.flare(shifted(0.46, 0.46, barH), c, isHovered ? 12 : 9);
      if (p > 0.03) {
        b.text(String(round((barH * scale * 100) / (H - 88))), top[0], top[1] - (k ? 12 : 16), c, isHovered ? 11 : 10);
      }
    });
    b.text(name, x, H - 34, activeWeight > 0.45 || isHovered ? pal.gold : pal.white, 10, W / 4 - 4);
  });

  b.legend("AI offensive depth", "Static scanner depth", pal.gold, pal.blue);
}

function drawTopology(b: OpticalBrush, st: OpticalRenderState, pal: Palette) {
  const { kind, width: W, height: H, time, progress: p, tiltX, tiltY, active, pulse, hoveredIdx } = st;
  const trace = kind === "trace";
  const twin = kind === "sandbox";
  const topoKind = kind === "trace" ? "trace" : kind === "sandbox" ? "sandbox" : "injection";
  const narrow = W < 615;
  const scale = min(narrow ? 24 : 44, W / 13);
  const swoosh = pulse < 1 ? sin(pulse * PI) * 0.16 : 0;

  const nodes = getTopologyNodes(topoKind, active, pal);
  const routes: [number, number, string][] = trace
    ? [
        [0, 1, "Decoded flaw"],
        [1, 2, "Sealed fix"],
      ]
    : twin
      ? [
          [0, 2, "Safe mirror"],
          [1, 2, "Circuit lock"],
          [3, 2, "Zero harm"],
        ]
      : [
          [0, 1, "24h test"],
          [0, 2, "Trace"],
          [1, 3, "Hardened"],
          [2, 3, "Encrypted"],
        ];

  const centers: Pt2[] = nodes.map(([u, v]) => [u * W, v * H]);
  routes.forEach(([j, k, label], idx) => {
    const aPt = centers[j];
    const bPt = centers[k];
    const c = nodes[k][3];
    const linkLit = hoveredIdx === j || hoveredIdx === k;
    const q = clamp01(p * 1.8 - (trace ? idx * 0.8 : twin ? idx * 0.4 : idx >= 2 ? 0.8 : 0));
    const mid = mixPt(aPt, bPt, 0.5);
    const at = (t: number): Pt2 => [
      aPt[0] + (bPt[0] - aPt[0]) * t,
      aPt[1] + (bPt[1] - aPt[1]) * t * t * (3 - 2 * t) - sin(t * PI) * (trace ? 6 : 0),
    ];
    const strip = arr(51, (n) => at(n / 50));
    b.path(strip, "#070d17", 10);
    b.path(strip, `${c}${linkLit ? "72" : "42"}`, linkLit ? 8 : 7);
    b.path(strip, "#0e1727", 4);
    b.path(strip.slice(0, 1 + Math.floor(50 * q)), c, linkLit ? 2 : 1.5);

    const streamCount = linkLit ? 4 : 3;
    for (let h = 0; h < streamCount; h++) {
      const f = (time * (linkLit ? 0.34 : 0.27) + idx * 0.21 + h / streamCount) % 1;
      if (f > q) continue;
      const pt = at(f);
      b.path([at(max(0, f - 0.055)), pt], c, 2.7);
      b.flare(pt, c, linkLit ? 13 : 11);
    }
    if (!narrow) b.text(label, mid[0], mid[1] - 17, linkLit ? pal.white : c, 10, W * 0.145);
  });

  nodes.forEach(([, , label, c], j) => {
    const [nx, ny] = centers[j];
    const isHovered = hoveredIdx === j;
    const focus = clamp01(1 - Math.abs(p - j / (nodes.length - 1)) * 3) + (isHovered ? 0.35 : 0);
    const hoverScale = scale * (isHovered ? 1.09 : 1);
    const hoverLift = isHovered ? 0.08 : 0;
    const proj = createProjector(
      nx,
      ny - (isHovered ? 4 : 0),
      hoverScale,
      0.68 + 0.14 * sin(time * 0.6 + j) + tiltX * 0.34 + swoosh,
      clamp01(0.45 + tiltY * 0.09)
    );
    b.glow([nx, ny], hoverScale * (isHovered ? 2.25 : 1.9), `${c}${isHovered ? "66" : "42"}`);
    b.disk(proj, 1.31, -0.24, c);

    for (let k = 0; k < 2; k++) {
      const u = k * PI + time * (isHovered ? 0.8 : 0.5);
      b.path(arr(23, (n) => proj(1.34 * cos(u + n * 0.042), 1.34 * sin(u + n * 0.042), -0.24)), c, isHovered ? 1.8 : 1.4);
    }
    b.block(proj, 0.86, -0.23, 0.22, c);

    if (twin && j === 2) {
      for (let l = 0; l < 20; l++) {
        const u = (l * TAU) / 20;
        b.path([proj(cos(u), sin(u), 0), proj(cos(u), sin(u), 1.03 + hoverLift)], `${pal.gold}44`, 0.8);
      }
    }

    if (trace && j === 1) {
      for (let k = 0; k < 8; k++) {
        const ang = (k * PI) / 4 + time * 0.3;
        const q = 0.46 + 0.26 * sin(p * PI) + hoverLift * 0.6;
        const Q: ProjectFn = (u, v, z) => proj(u + q * cos(ang), v + q * sin(ang), z);
        b.block(Q, 0.15, 0.07, 0.34 + 0.21 * cos(k * 2 + time), c, "#8e362d");
      }
      b.glow(proj(0, 0, 0.32), hoverScale * 0.72, `${pal.red}99`);
    } else if (c === pal.mint && (!twin || j !== 0)) {
      b.block(proj, 0.46, hoverLift, 0.54, c, "#135149");
      for (let k = 0; k < 7; k++) {
        b.path(
          arr(28, (n) => proj(0.29 * cos((n * PI) / 27), k * 0.035, 0.56 + hoverLift + 0.43 * sin((n * PI) / 27))),
          pal.mint,
          1.4
        );
      }
      b.dot(proj(0, 0.46, 0.31 + hoverLift), 2, pal.mint);
    } else if ((twin && j === 3) || (kind === "injection" && j === 1)) {
      for (let k = 0; k < 5; k++) {
        const z = 0.12 + hoverLift + k * 0.15;
        b.path(arr(55, (n) => proj(0.56 * cos((n * TAU) / 54), 0.56 * sin((n * TAU) / 54), z)), c, 1.1, `${c}16`);
        b.dot(proj(0.56 * cos(time * 2 + k), 0.56 * sin(time * 2 + k), z), 2, pal.white);
      }
      b.glow(proj(0, 0, 0.48 + hoverLift), hoverScale * 0.64, `${c}aa`);
    } else {
      for (let k = 0; k < 3; k++) {
        const z = 0.06 + hoverLift + k * (0.19 + 0.13 * focus);
        b.block(proj, 0.61 - k * 0.06, z, 0.115, c, k === 2 ? `${c}aa` : "#1a2c40");
        for (let l = -1; l <= 1; l++) b.dot(proj(l * 0.18, 0.61 - k * 0.06, z + 0.06), 1.1, c);
      }
    }

    if (c === pal.mint || (twin && j === 2)) {
      for (let l = 0; l < 3; l++) {
        b.path(arr(65, (n) => proj(0.98 * cos((n * TAU) / 64), 0.98 * sin((n * TAU) / 64), 0.2 + hoverLift + l * 0.22)), `${c}99`, 1);
      }
    }
    b.text(label, nx, ny + hoverScale * 0.92 + 12, isHovered ? pal.white : c, isHovered ? 12 : narrow ? 11 : 12, W * (trace ? 0.3 : 0.27));
  });

  if (trace && !narrow) {
    const caption = [
      "POST /reports/export    →    Trusted workspace ID    →    Tenant query guard",
      "POST /billing/redeem    →    Non-lock read    →    Atomic DB lock",
      "POST /assistant/respond    →    Flat privileges    →    Isolated tool scope",
    ][max(0, min(2, active))];
    b.text(caption, W / 2, H - 18, "#b2c6db", 11, W * 0.94);
  }
  if (trace) {
    b.text(["Workspace export", "Parallel billing", "LLM tool scope"][max(0, min(2, active))], W / 2, 22, pal.gold, 12);
  }
  if (narrow) {
    b.text(routes[min(routes.length - 1, Math.floor(p * routes.length))][2], W / 2, H - 11, pal.white, 10);
  }
}

/**
 * Renders any of the 9 AAS 3D optical visuals onto the provided canvas 2D context.
 */
export function renderOpticalScene(ctx: CanvasRenderingContext2D, state: OpticalRenderState) {
  const { kind, width: W, height: H, isLight } = state;
  if (!W || !H) return;

  const pal = kind === "hero" && isLight ? LIGHT_HERO_PALETTE : DARK_PALETTE;
  const brush = new OpticalBrush(ctx, W, H, pal);

  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (kind === "hero") {
    drawHero(brush, ctx, state, pal);
    return;
  }

  if (kind !== "escalation") brush.floorGrid();

  if (kind === "escalation" || kind === "stress24h" || kind === "hardening") {
    drawChart(brush, ctx, state, pal);
  } else if (kind === "radar") {
    drawRadar(brush, state, pal);
  } else if (kind === "offense") {
    drawBars(brush, state, pal);
  } else {
    drawTopology(brush, state, pal);
  }
}

/**
 * Computes scroll-driven optical scene progress (0..1) relative to viewport.
 */
export function computeOpticalProgress(el: HTMLElement, kind: OpticalSceneKind): number {
  const r = el.getBoundingClientRect();
  const h = window.innerHeight || 900;
  if (kind === "hero") {
    if (window.scrollY < 3) return 0;
    const raw =
      (min(h * 0.83, r.top + window.scrollY + r.height * 0.5) - r.top - r.height * 0.5) /
      max(240, min(h * 0.6, r.top + window.scrollY + r.height * 0.5 - 100));
    return clamp01(raw);
  }
  const t = clamp01((h * 0.82 - r.top - r.height * 0.5) / (h * 0.64));
  return Math.abs(t - 0.5) < 0.003 ? 0.5 : t;
}
