const { sin, cos, PI, abs, max, min, exp } = Math,
  T = PI * 2;
const blend = (x, y, a) => x + (y - x) * a;
import {
  BoxHelper,
  BufferGeometry,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PolarGridHelper,
  Vector3,
  WireframeGeometry,
} from "three";
import { VertexNormalsHelper } from "three/examples/jsm/helpers/VertexNormalsHelper.js";
import faceData from "./face.json";

export function create(g) {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(faceData.v.flat(), 3));
  geo.setIndex(faceData.f.flat());
  geo.translate(0, 0.57, -2.5);
  geo.computeVertexNormals();
  const mesh = new Mesh(geo),
    grid = new PolarGridHelper(11, 24, 6, 100),
    box = new BoxHelper(mesh),
    normals = new VertexNormalsHelper(mesh, 1.1),
    wire = new WireframeGeometry(geo);
  const cam = new PerspectiveCamera(36, 760 / 720, 0.1, 100),
    mat = new Matrix4();
  function points(geometry) {
    let p = geometry.attributes.position;
    return Array.from({ length: p.count }, (_, i) =>
      new Vector3().fromBufferAttribute(p, i),
    );
  }
  const V = points(geo),
    G = points(grid.geometry).map((p) => p.add(new Vector3(0, -10.55, 0))),
    B = points(box.geometry),
    W = points(wire),
    H = points(normals.geometry);
  const vin = geo.attributes.normal;
  const N = V.map((p, i) => new Vector3().fromBufferAttribute(vin, i));
  const palette = [
    [255, 202, 104],
    [106, 226, 255],
    [191, 161, 255],
    [122, 254, 199],
  ];
  let seed = 887;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dust = Array.from({ length: 460 }, () => [
    rand() * 760,
    rand() * 660,
    rand(),
    rand() * T,
  ]);
  const arcs = Array.from({ length: 28 }, (_, i) => [
    i / 28,
    rand() * 0.65 + 0.35,
    rand() * 2 - 1,
    rand() * T,
  ]);
  const proj = (p) => {
    const a = p.clone().applyMatrix4(mat);
    a.x = 298 + 380 * a.x;
    a.y = 307 - 360 * a.y;
    return a;
  };
  const line = (a, b) => {
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
  };
  function dot(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, T);
    g.fill();
  }
  function glow(x, y, r, color, opacity = 1) {
    let grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(" + color + "," + opacity + ")");
    grad.addColorStop(0.26, "rgba(" + color + "," + opacity * 0.35 + ")");
    grad.addColorStop(1, "rgba(" + color + ",0)");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function stroke(color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function ring(x, y, r, color, w = 1, start = 0, end = T) {
    g.beginPath();
    g.arc(x, y, r, start, end);
    stroke(color, w);
  }
  function icon(x, y, k, color) {
    g.save();
    g.translate(x, y);
    g.lineWidth = 2.3;
    g.strokeStyle = color;
    g.lineJoin = "round";
    g.lineCap = "round";
    if (!k) {
      g.beginPath();
      for (let z of [-1, 1]) {
        g.moveTo(8 * z, -8);
        g.lineTo(16 * z, 0);
        g.lineTo(8 * z, 8);
      }
      g.moveTo(3, -13);
      g.lineTo(-3, 13);
      g.stroke();
    }
    if (k === 1) {
      ring(0, -8, 6.3, color, 2.3);
      g.beginPath();
      g.moveTo(-12, 13);
      g.quadraticCurveTo(-12, 2, 0, 2);
      g.quadraticCurveTo(12, 2, 12, 13);
      g.stroke();
    }
    if (k === 3) {
      g.beginPath();
      g.roundRect(-15, -12, 30, 22, 6);
      g.moveTo(-8, 10);
      g.lineTo(-8, 17);
      g.lineTo(1, 10);
      g.stroke();
      for (let i = -1; i <= 1; i++) dot(i * 7, -1, 1.6, color);
    }
    if (k === 2) {
      g.beginPath();
      for (let j = -1; j <= 1; j++) {
        g.beginPath();
        g.moveTo(-14, j * 9);
        g.lineTo(14, j * 9);
        g.stroke();
        dot(6 * j, j * 9, 3, color);
      }
      g.stroke();
    }
    g.restore();
  }
  return function draw(t, mode, drag = 0, tilt = 0) {
    g.clearRect(0, 0, 760, 720);
    let i = Math.floor(mode),
      u = mode - i,
      ac = palette[i]
        .map((x, k) => Math.round(blend(x, palette[min(3, i + 1)][k], u)))
        .join(",");
    const alpha = (a) => "rgba(" + ac + "," + a + ")";
    const angle = -0.52 + 0.21 * cos(0.71 * t + 0.8) + drag + 0.1 * (1 - mode);
    cam.position.set(
      46 * sin(angle),
      4 + sin(t * 0.63) + tilt,
      46 * cos(angle),
    );
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const P = V.map(proj),
      R = G.map(proj),
      C = B.map(proj);
    const light = new Vector3(
      sin(t * 0.84),
      0.8,
      cos(t * 0.84) * 0.65 + 0.36,
    ).normalize();
    const L = N.map((n) => max(0, n.dot(light))),
      D = N.map((n) => max(0.03, n.dot(cam.position) / 46));
    const scan = 8.7 * cos(t * 1.34),
      lens = proj(new Vector3(0, scan, 1));
    glow(295, 312, 316, "49,98,161", 0.29);
    glow(345, 279, 302, ac, 0.11);
    for (const [x, y, s, p] of dust)
      dot(
        x + cos(p + t * 0.23) * 5,
        y + sin(t * 0.24 + p) * 9,
        0.3 + s * 0.87,
        "rgba(168,204,246," + (0.22 + 0.2 * cos(p + t * 0.9)) + ")",
      );
    glow(297, 571, 85, ac, 0.18);
    g.beginPath();
    for (let j = 0; j < R.length; j += 2) line(R[j], R[j + 1]);
    stroke("rgba(142,181,231,.27)", 0.82);
    for (let j = 0; j < 144; j++) {
      let a = (j * T) / 144 + t * 0.12,
        l = j % 12 ? 10.2 : 9.8;
      const pt = (r) => proj(new Vector3(cos(a) * r, -10.55, sin(a) * r));
      g.beginPath();
      line(pt(l), pt(10.55));
      stroke(alpha(j % 12 ? 0.32 : 0.94), j % 12 ? 1 : 2);
    }
    for (let j = 0; j < box.geometry.index.count; j += 2) {
      let a = C[box.geometry.index.getX(j)],
        b = C[box.geometry.index.getX(j + 1)];
      g.beginPath();
      line(a, b);
      stroke("#bddfff30", 0.8);
      g.beginPath();
      for (let [p, q] of [
        [a, b],
        [b, a],
      ]) {
        let d = 12 / Math.hypot(q.x - p.x, q.y - p.y);
        line(p, { x: blend(p.x, q.x, d), y: blend(p.y, q.y, d) });
      }
      stroke(alpha(0.7), 1.7);
    }
    const faces = faceData.f
      .map((ids, j) => {
        let [a, b, c] = ids;
        return [P[a].z + P[b].z + P[c].z, j];
      })
      .sort((a, b) => b[0] - a[0]);
    for (const [, j] of faces) {
      let [a, b, c] = faceData.f[j],
        p = P[a],
        q = P[b],
        r = P[c],
        l = (L[a] + L[b] + L[c]) / 3,
        d = (D[a] + D[b] + D[c]) / 3;
      let y = (V[a].y + V[b].y + V[c].y) / 3,
        hi = exp(-((scan - y) ** 2) / 1.3);
      let tone = 0.15 + l * 0.47 + 0.4 * (1 - d) ** 3 + hi * 0.63;
      g.beginPath();
      line(p, q);
      g.lineTo(r.x, r.y);
      g.closePath();
      g.fillStyle =
        "rgba(" +
        [6 + 36 * tone, 15 + 76 * tone, 27 + 117 * tone]
          .map(Math.floor)
          .join(",") +
        ",.85)";
      g.fill();
      if (hi > 0.02) {
        g.fillStyle = alpha(hi * 0.47);
        g.fill();
      }
    }
    g.globalCompositeOperation = "lighter";
    const S = W.map(proj);
    for (let j = 0; j < S.length; j += 2) {
      let a = S[j],
        b = S[j + 1],
        h = exp(-((scan - (W[j].y + W[j + 1].y) / 2) ** 2) * 0.5);
      g.beginPath();
      line(a, b);
      stroke(
        h > 0.12
          ? alpha(h * 0.46 + 0.1)
          : "rgba(130,184,244," + (0.18 + 0.22 * sin(j * 4.57) ** 2) + ")",
        0.76 + h * 0.52,
      );
    }
    for (let j = 0; j < P.length; j++) {
      let { x, y } = P[j],
        amp = exp(-((V[j].y - scan) ** 2) / 2),
        s = 0.5 + 0.5 * sin(1.4 * t + j * 39);
      if ((j % 3 === 0 || amp > 0.4) && D[j] > 0.05) {
        let p = proj(H[j * 2 + 1]),
          m = (s * 0.73 + 0.25) * (1.1 + amp * 1.4);
        p.x = blend(x, p.x, m);
        p.y = blend(y, p.y, m);
        g.beginPath();
        line(P[j], p);
        stroke(alpha(0.14 + amp * 0.24), 0.9);
        dot(p.x, p.y, 0.97, alpha(0.48 + amp * 0.2));
      }
      dot(
        x,
        y,
        0.68 + 0.6 * s + amp * 0.35,
        "rgba(178,221,255," + (0.35 + D[j] * 0.39) + ")",
      );
      if (amp > 0.24 || j % 24 === 0)
        glow(x, y, 8 + 4 * s, ac, 0.2 * s + amp * 0.12);
    }
    const sy = lens.y;
    g.save();
    g.translate(309, sy);
    g.scale(1, 0.07);
    glow(0, 0, 241, ac, 0.65);
    g.restore();
    const gr = g.createLinearGradient(50, sy, 568, sy);
    ["transparent", alpha(0.84), "white", alpha(0.84), "transparent"].forEach(
      (c, k) => gr.addColorStop(k / 4, c),
    );
    g.fillStyle = gr;
    g.fillRect(50, sy, 518, 1.25);
    let focus = 301 + cos(t * 1.4) * 138;
    glow(focus, sy, 25, ac, 0.9);
    dot(focus, sy, 2, "white");
    const eye = P[263],
      X = 671,
      Y = 335;
    for (let j = 0; j < 4; j++) {
      let on = max(0, 1 - abs(mode - j)),
        end = Y + (j - 1.5) * 140,
        src = eye;
      let track = (p, bend) => {
        let r = 1 - p;
        return {
          x:
            r ** 3 * src.x +
            3 * r * r * p * 516 +
            3 * r * p * p * 516 +
            p ** 3 * (X - 35),
          y:
            r ** 3 * src.y +
            3 * r * r * p * (src.y + bend) +
            3 * r * p * p * (end - bend * 0.3) +
            p ** 3 * end,
        };
      };
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        let a = track(0, 0);
        g.moveTo(a.x, a.y);
        for (let m = 1; m <= 45; m++) {
          let b = track(m / 45, k * 28 + 6 * sin(t + k));
          g.lineTo(b.x, b.y);
        }
        stroke(
          on > 0.1 ? alpha((k === 0 ? 0.75 : 0.22) * on) : "#aad5ff20",
          k === 0 ? 1.23 : 0.75,
        );
      }
      if (on > 0)
        for (const [offset, s, b, p] of arcs) {
          let progress = (t * s * 0.59 + offset) % 1;
          if ((offset * 28) % 4 === 0) progress = 1 - progress;
          let bend = b * 64 + 6 * sin(t + p),
            pos = track(progress, bend);
          let a = track(max(0, progress - 0.058), bend);
          g.beginPath();
          line(a, pos);
          stroke(alpha(0.62 * on), 1.3);
          dot(pos.x, pos.y, 1.1 * s + 0.55, alpha(on));
          glow(pos.x, pos.y, 7.8, ac, 0.47 * on);
        }
      if (on > 0.01) glow(X, end, 79, ac, on * 0.24);
      ring(X, end, 34, on > 0.05 ? alpha(on) : "#aad5ff5c", 1.25);
      if (on > 0.02)
        for (let k = 0; k < 4; k++) {
          let a = t * 0.83 + (k * PI) / 2;
          ring(X, end, 41, alpha(on * 0.83), 2, a, a + 0.8);
        }
      icon(X, end, j, on > 0.2 ? alpha(0.9) : "#b6cede90");
    }
    glow(eye.x, eye.y, 29, ac, 0.94);
    dot(eye.x, eye.y, 3.3, "#fff");
    g.globalCompositeOperation = "source-over";
  };
}

