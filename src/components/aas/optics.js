import { IcosahedronGeometry, Matrix4, Vector3 } from "three";
import { create } from "./neural";
import rackData from "./rack.json";

// World units project onto an 800 × 700 film plane. The same geometry drives
// software rendering, the WebGL compositor and the offline review film.



const { PI: optics_PI, sin: optics_sin, cos: optics_cos, abs: optics_abs, min: optics_min, max: optics_max, exp: optics_exp, floor } = Math,
  tau = optics_PI * 2;
const gold = "#ffd17c",
  ice = "#79ceff",
  mint = "#66f9cc",
  red = "#ff6654",
  white = "#fff7df",
  blue = "#377fff";
const optics_clamp = (x) => optics_min(1, optics_max(0, x)),
  mix = (a, b, q) => a + (b - a) * q;
const fade = (x) => optics_clamp(x) ** 2 * (3 - 2 * optics_clamp(x));
const range = (n, fn) => Array.from({ length: n }, (_, j) => fn(j));
const rgba = (color, a) =>
  color +
  Math.round(optics_clamp(a) * 255)
    .toString(16)
    .padStart(2, "0");
const vec = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
function hexMesh() {
  const shape = new IcosahedronGeometry(1, 3),
    p = shape.getAttribute("position"),
    set = new Map();
  for (let i = 0; i < p.count; i += 3) {
    const V = range(3, (n) => new Vector3().fromBufferAttribute(p, i + n));
    const center = V.reduce((a, v) => a.add(v), new Vector3()).normalize();
    V.forEach((v) => {
      const id = v
        .toArray()
        .map((x) => x.toFixed(4))
        .join("/")
        .replaceAll("-0.0000", "0.0000");
      if (!set.has(id)) set.set(id, { v, points: [] });
      set.get(id).points.push(center);
    });
  }
  shape.dispose();
  return [...set.values()].map(({ v, points }) => {
    const x = v
        .clone()
        .cross(new Vector3(0.11, 1, 0))
        .normalize(),
      y = v.clone().cross(x);
    const angle = (a) => Math.atan2(a.dot(y), a.dot(x));
    return {
      v,
      points: points
        .sort((a, b) => angle(a) - angle(b))
        .map((p) => p.clone().lerp(v, 0.055)),
    };
  });
}
const tiles = hexMesh();
export function optics(g, kind) {
  if (kind === "ai") {
    const draw = create(g);
    return (time, progress, x, y) => {
      g.setTransform(g.canvas.width / 760, 0, 0, g.canvas.height / 720, 0, 0);
      draw(time, optics_min(3, progress), x * 0.4, y * 4);
    };
  }
  let seed = 62367;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = range(440, () => [
    random() * 800,
    random() * 700,
    random(),
    random() * tau,
  ]);
  const swarms = range(1800, () => [random(), random(), random(), random()]);
  function dot([x, y], r, c) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = c;
    g.fill();
  }
  function path(P, c, w = 1, fill = null, close = false) {
    g.beginPath();
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close || fill) g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (c) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function radial([x, y], r, c, a = 1, v = 1) {
    if (a < 0.005) return;
    const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
    d.addColorStop(0, rgba(c, a));
    d.addColorStop(0.24, rgba(c, a * 0.38));
    d.addColorStop(1, c + "00");
    g.save();
    g.translate(x, y);
    g.scale(1, v);
    g.fillStyle = d;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
  }
  function flash(p, c, size = 20) {
    radial(p, size, c, 0.87);
    dot(p, 1.9, "#fffde6");
  }
  function grad(a, b, ...colors) {
    const s = g.createLinearGradient(...a, ...b);
    colors.forEach((c, i) => s.addColorStop(i / (colors.length - 1), c));
    return s;
  }
  function ring([x, y], r, c, w = 1, ratio = 1, from = 0, to = tau) {
    g.beginPath();
    g.ellipse(x, y, r, r * ratio, 0, from, to);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function txt(str, x, y, c = white, size = 18, align = "center") {
    g.fillStyle = c;
    g.font = "500 " + size + "px Geist, DejaVu Sans, sans-serif";
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillText(str, x, y);
  }
  function tag(str, x, y, c = ice, size = 18) {
    g.font = "500 " + size + "px Geist, DejaVu Sans, sans-serif";
    let width = g.measureText(str).width + 30;
    g.beginPath();
    g.roundRect(x - width / 2, y - size * 0.96, width, size * 1.92, 8);
    g.fillStyle = "#08101ef5";
    g.fill();
    g.strokeStyle = c + "77";
    g.lineWidth = 1.2;
    g.stroke();
    txt(str, x, y + 1, c, size);
  }
  function stream(fn, c, t, width = 1.6, amount = 3) {
    path(
      range(49, (j) => fn(j / 48)),
      c + "61",
      width,
    );
    for (let i = 0; i < amount; i++) {
      const q = (t + i / amount) % 1;
      for (let j = 0; j < 7; j++)
        path(
          [fn(optics_max(0, q - 0.009 * j)), fn(optics_max(0, q - 0.009 * (j + 1)))],
          rgba(c, 1 - j / 7),
          width * 1.65,
        );
      flash(fn(q), c, 14);
    }
  }
  return function paint(t, s, px = 0, py = 0, hour = 0, lightweight = false) {
    const k = Math.round(s),
      rot = 0.68 + 0.18 * optics_sin(t * 0.42) + px * 0.27,
      tilt = 0.43 + 0.06 * optics_sin(t * 0.36) + py * 0.12;
    g.setTransform(g.canvas.width / 800, 0, 0, g.canvas.height / 700, 0, 0);
    g.clearRect(0, 0, 800, 700);
    g.lineJoin = "round";
    g.lineCap = "round";
    radial([409, 345], 341, blue, 0.16);
    radial([302, 390], 245, ice, 0.08);
    for (const [x, y, v, a] of stars) {
      g.fillStyle = rgba("#bddfff", (0.26 + 0.21 * optics_sin(a + t * 0.64)) * v);
      g.fillRect(
        x + 8 * optics_sin(a + t * 0.2),
        y + 6 * optics_cos(a + t * 0.24),
        v * 2,
        v * 2,
      );
    }
    function camera(cx, cy, scale, yaw = rot, pitch = tilt) {
      const a = optics_cos(yaw),
        b = optics_sin(yaw),
        sine = optics_sin(pitch),
        cosine = optics_cos(pitch);
      const depth = (x, z) => x * b + z * a;
      const p = (x, z, y) => [
        cx + scale * (x * a - z * b),
        cy + scale * (depth(x, z) * sine - y * cosine),
      ];
      const square = (x, z, y, w, d = w) =>
        [
          [x - w, z - d],
          [x + w, z - d],
          [x + w, z + d],
          [x - w, z + d],
        ].map(([u, v]) => p(u, v, y));
      function block(x, z, y, w, d, h, c = ice, style = "metal") {
        const a = square(x, z, y, w, d),
          b = square(x, z, y - h, w, d);
        const glass = style === "glass",
          chip = style === "chip",
          lamp = style === "lamp";
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          if (a[i][0] < a[j][0]) continue;
          const material = glass
            ? [c + "4a", "#7792aa21", c + "66"]
            : chip
              ? ["#101f38", "#09101b"]
              : ["#6c82a4", "#172943", "#0b1221", "#48688e", "#17263e"];
          path(
            [a[i], a[j], b[j], b[i]],
            lamp ? c : c + "87",
            0.86,
            lamp ? c : grad(a[i], a[j], ...material),
          );
        }
        path(
          a,
          c + (lamp ? "ff" : "ab"),
          lamp ? 1.5 : 1,
          lamp
            ? c
            : grad(
                a[0],
                a[2],
                ...(glass
                  ? [c + "56", "#4d8dba26", "#d5ffff39", "#467d9b37", c + "4b"]
                  : chip
                    ? ["#2a4262", "#090f1b", "#152d4a"]
                    : ["#b0bdd6", "#495e78", "#18263e", "#375577"]),
              ),
        );
        return a;
      }
      function orbit(radius, height, accent, alpha = 1) {
        const circle = (u, r = radius) => p(optics_cos(u) * r, optics_sin(u) * r, height);
        path(
          range(129, (j) => circle((j * tau) / 128)),
          rgba(accent, 0.43 * alpha),
          1,
        );
        for (let j = 0; j < 96; j++) {
          let a = (j * tau) / 96;
          path(
            [circle(a), circle(a, radius - (j % 8 ? 4 : 12))],
            rgba(accent, alpha * (j % 8 ? 0.34 : 0.91)),
            j % 8 ? 1 : 2,
          );
        }
        for (let i = 0; i < 3; i++)
          flash(circle(t * 0.35 + (i * tau) / 3), accent, 14);
      }
      return { p, block, orbit, square, depth };
    }
    function layerSystem(
      cx,
      cy,
      scale,
      open,
      accent,
      focus = -1,
      labels = false,
      angle = rot,
    ) {
      const { p, block, orbit, square } = camera(cx, cy, scale, angle, tilt);
      const gap = 24 + 52 * open,
        base = -2.5 * gap;
      orbit(207, base - 28, accent);
      ring(p(0, 0, base - 30), 179 * scale, accent + "52", 1, 0.38);
      radial(p(0, 0, base - 27), 232 * scale, blue, 0.5, 0.35);
      const names = [
        "Infrastructure",
        "Database",
        "Business logic",
        "Authentication",
        "API gateway",
        "Frontend",
      ];
      const targets = [];
      for (let j = 0; j < 6; j++) {
        const y = base + j * gap,
          cc = j === focus ? red : accent;
        const corners = block(
          0,
          0,
          y,
          131,
          110,
          j === 0 ? 19 : 9,
          cc,
          j === 0 ? "metal" : "glass",
        );
        path([...corners, corners[0]], cc + "c9", 1.45);
        const top = (x, z) => p(x, z, y + 1);
        for (let a of [-1, 1])
          for (let b of [-1, 1]) {
            const n = top(120 * a, 98 * b);
            flash(n, cc, 12 * scale);
            if (j !== 5) {
              const to = p(120 * a, 98 * b, y + gap - 9);
              path([n, to], cc + "80", 1.2);
              dot(vec(n, to, (t * 0.68 + j * 0.25) % 1), 1.5, white);
            }
          }
        for (let i = -9; i <= 9; i++)
          for (const sign of [-1, 1]) {
            const z = i * 9;
            path(
              [
                top(128 * sign, z),
                top(106 * sign, z),
                top(86 * sign, z * 0.75),
                top(55 * sign, z * 0.75),
              ],
              cc + (i % 3 ? "64" : "af"),
              0.95,
            );
            if (i % 3 === 0) dot(top(106 * sign, z), 1.6, cc);
          }
        if (j === 5) {
          block(0, 0, y + 4, 95, 77, 4, cc, "chip");
          for (let col = 0; col < 3; col++)
            dot(top(-80 + col * 9, -62), 2.1, [red, gold, mint][col]);
          path([top(-86, -51), top(86, -51)], cc + "89", 1.3);
          for (let i = 0; i < 7; i++) {
            path(
              [top(-81, i * 14 - 35), top(-55 + 12 * optics_sin(i * 4), i * 14 - 35)],
              cc + "b2",
              2.6,
            );
          }
          for (let i = 0; i < 10; i++) {
            let x = i * 10 - 18;
            path(
              [top(x, 43), top(x, 43 - 55 * (0.5 + 0.48 * optics_sin(0.84 * i + t)))],
              cc + "c2",
              5 * scale,
            );
          }
        } else if (j === 1) {
          for (let n = 0; n < 4; n++)
            for (let m = 0; m < 3; m++) {
              block(-51 + n * 34, -35 + m * 35, y + 7, 14, 13, 5, cc, "chip");
              dot(top(-52 + n * 34, -33 + m * 35), 1.8, cc);
            }
        } else {
          block(0, 0, y + 6, 56, 49, 6, cc, "chip");
          for (let n = 0; n < 4; n++)
            path(
              square(0, 0, y + 7, 46 - n * 7, 41 - n * 6),
              cc + "ac",
              0.9,
              null,
              true,
            );
          flash(top(0, 0), cc, 32 * scale);
        }
        if (focus === j) {
          radial(top(0, 0), 180 * scale, red, 0.54, 0.5);
          ring(
            top(0, 0),
            scale * (42 + (t % 1) * 96),
            rgba(red, 1 - (t % 1)),
            2.9,
            0.49,
          );
        }
        targets.push(corners.reduce((a, b) => (a[0] < b[0] ? a : b)));
      }
      if (labels)
        targets.forEach(([x, y], i) => {
          let lineY = 557 - 85 * i;
          path(
            [
              [x, y],
              [x - 14, y],
              [184, lineY],
              [174, lineY],
            ],
            i === focus ? red : "#9dc0e899",
            1,
          );
          dot([x, y], 3, i === focus ? red : ice);
          txt(
            names[i],
            166,
            lineY,
            i === focus ? "#ff9583" : "#d9e7fa",
            18,
            "right",
          );
        });
      return { p, square };
    }
    function impacts(center, radius, count, strong) {
      for (let i = 0; i < count; i++) {
        let a =
            kind === "twins"
              ? -1.6 + (3 * i) / count
              : (tau * (i + 0.48)) / count + 0.14 * optics_sin(t * 0.5 + i),
          q = (t * 0.73 + i * 0.43) % 1;
        let point = (u) => [
          center[0] + optics_cos(a + 0.32 * (1 - u)) * (radius + (1 - u) * 339),
          center[1] + optics_sin(a + 0.32 * (1 - u)) * (radius + (1 - u) * 339),
        ];
        stream(point, red, t * 0.73 + i * 0.43, 1.4, 1);
        let hit = point(1);
        ring(hit, q * 54, rgba(strong ? mint : red, 1 - q), 2.3);
        radial(hit, 78, strong ? mint : red, 0.84 * optics_exp(-q * 4));
        flash(hit, gold, 20);
      }
    }
    if (kind === "stack") {
      let open = fade(s) * fade(4 - s),
        zoom = optics_exp(-((s - 2) ** 2) * 5),
        cx = 400 + 47 * open,
        scale = 0.96 + 0.12 * zoom;
      const { square } = layerSystem(
        cx,
        348,
        scale,
        open,
        k >= 3 ? (k === 4 ? mint : gold) : ice,
        k === 2 ? 2 : -1,
        k > 0 && k < 4,
        rot + s * 0.13,
      );
      if (k === 1 || k === 3) {
        const y = 209 - 420 * ((t * 0.27) % 1),
          Q = square(0, 0, y, 147, 127);
        path(Q, gold, 2, gold + "23");
        Q.forEach((p) => flash(p, gold, 35));
      }
      if (!open)
        tag(
          k === 4 ? "Retest passed" : "Application stack",
          400,
          603,
          k === 4 ? mint : ice,
          21,
        );
    }
    if (kind === "clock") {
      const finish = fade((hour - 22) / 2);
      const z = 1 - 0.14 * finish,
        accent = [ice, gold, red, "#c4acff", mint][k];
      const radius = 289;
      function loop(front) {
        for (let l = 0; l < 3; l++) {
          const a = t * (l === 1 ? 0.21 : -0.18) + (l * optics_PI) / 3,
            r = (209 + l * 18) * z;
          const at = (w) => [
            400 + r * (optics_cos(w) * optics_cos(a) - 0.41 * optics_sin(w) * optics_sin(a)),
            350 + r * (optics_cos(w) * optics_sin(a) + 0.41 * optics_sin(w) * optics_cos(a)),
          ];
          const start = front ? 0 : optics_PI;
          path(
            range(90, (i) => at(start + (i * optics_PI) / 89)),
            rgba(l === 1 ? gold : ice, front ? 0.56 : 0.32),
            1.4,
          );
          let q = (t * 0.9 + l * 1.7) % tau;
          if (q < optics_PI === front) {
            flash(at(q), l === 1 ? gold : accent, 28);
            for (let n = 0; n < 15; n++)
              path(
                [at(q - n * 0.022), at(q - (n + 1) * 0.022)],
                rgba(accent, 1 - n / 15),
                2,
              );
          }
        }
      }
      radial([400, 350], 260, accent, 0.22);
      loop(false);
      layerSystem(
        400,
        350,
        0.64 * z,
        0.76 * (1 - finish),
        accent,
        k === 2 ? 3 : -1,
        false,
        rot + t * 0.19,
      );
      loop(true);
      if (k === 2) impacts([400, 350], 164, 7, false);
      if (k === 0 || k === 3) {
        let y = 350 + 133 * optics_sin(t * 1.75);
        path(
          [
            [266, y],
            [534, y],
          ],
          ice,
          2,
        );
        radial([400, y], 190, ice, 0.52, 0.08);
      }
      ring([400, 350], radius, ice + "5a", 2);
      ring([400, 350], radius + 11, gold + "56", 0.9);
      const at = (i, r) => [
        400 + r * optics_sin((i * tau) / 24),
        350 - r * optics_cos((i * tau) / 24),
      ];
      for (let j = 0; j < 144; j++)
        path(
          [at(j / 6, 286), at(j / 6, j % 6 ? 281 : 270)],
          j / 6 < hour ? gold : "#8093ab",
          j % 6 ? 1 : 2.6,
        );
      for (let h = 0; h < 24; h += 3) {
        let p = at(h, 321);
        txt(
          h === 0 && hour >= 23.99 ? "24h" : ("0" + h).slice(-2) + "h",
          ...p,
          "#e6effc",
          18,
        );
      }
      ring(
        [400, 350],
        radius,
        gold,
        3,
        1,
        -optics_PI / 2,
        -optics_PI / 2 + (hour / 24) * tau,
      );
      const tip = at(hour, radius);
      flash(tip, gold, 35);
      dot(tip, 4, white);
    }
    if (kind === "twins") {
      const split = fade(s),
        left = 400 - 196 * split,
        side = 0.99 - 0.43 * split;
      function bank(cx, z, testing) {
        const c = testing ? gold : ice;
        const { p, block, orbit, depth, square } = camera(
          cx,
          431,
          z,
          0.53 + px * 0.26 + 0.13 * optics_sin(t * 0.58),
          tilt + 0.04,
        );
        orbit(204, -20, c);
        radial([cx, 441], 240 * z, blue, 0.51, 0.46);
        for (let j = 0; j < 3; j++)
          block(0, 0, -14 + 7 * j, 145, 133, 8, c, j === 1 ? "lamp" : "metal");
        for (let j = -13; j <= 13; j++)
          path(
            [p(j * 10, 126, 1), p(j * 10, 110, 1), p(j * 8, 94, 1)],
            j % 3 ? c : gold,
            1,
          );
        const nodes = [
          [-83, -64],
          [0, -64],
          [83, -64],
          [-83, 34],
          [0, 34],
          [83, 34],
        ].sort((a, b) => depth(...a) - depth(...b));
        for (const [x, d] of nodes) {
          const tone = testing && k === 2 && x === 0 ? red : c;
          block(x, d, 8, 35, 38, 8, tone, "chip");
          for (const [a, b, h, w, l, H, id] of rackData) {
            let col = [
              tone,
              "#7390a9",
              "#8abada",
              optics_sin(t * 4 + x + h) > -0.71 ? tone : "#133650",
              gold,
            ][id];
            block(
              x + a,
              d + b,
              h + H / 2 + 8,
              w / 2,
              l / 2,
              H,
              col,
              id >= 3 ? "lamp" : id === 1 ? "chip" : "metal",
            );
          }
          for (let i = 0; i < 3; i++) {
            const u = p(x - 18 + i * 9, d + 31, 117),
              v = p(x - 18 + i * 10, d + 53, 11);
            g.beginPath();
            g.moveTo(...u);
            g.bezierCurveTo(
              u[0] - 20 * z,
              u[1] + 14 * z,
              v[0] + 10 * z,
              v[1] - 21 * z,
              ...v,
            );
            g.strokeStyle = [gold + "b2", ice + "a8", "#a0bdee61"][i];
            g.lineWidth = 1.6 * z;
            g.stroke();
          }
          radial(p(x, d, 138), 39 * z, tone, 0.58, 0.5);
        }
        const top = square(0, 0, 169, 136, 115),
          bot = square(0, 0, 2, 136, 115);
        path(top, c + "c2", 1, c + "0e");
        top.forEach((v, i) => {
          const j = (i + 1) % 4;
          path([v, bot[i]], c + "a0", 1.3);
          path(
            [v, top[j], bot[j], bot[i]],
            null,
            0,
            grad(v, bot[i], c + "25", c + "03", c + "15"),
          );
          flash(v, c, 14);
        });
        const scan = square(0, 0, 12 + ((t * 0.35) % 1) * 147, 136, 115);
        path(scan, c + "bc", 1.4, c + "0e");
        if (testing && k === 2) impacts([cx, 395], 105, 6, false);
        if (!testing) {
          for (let n = 0; n < 3; n++)
            stream(
              (u) => [
                cx + z * (-338 + 241 * u),
                413 + z * (172 - 138 * u + 19 * n - 46 * optics_sin(u * optics_PI)),
              ],
              mint,
              t * 0.45 + n * 0.2,
              1,
              3,
            );
        }
        tag(
          testing ? "Sandbox" : "Production",
          cx,
          607,
          testing ? gold : mint,
          21,
        );
      }
      bank(left, side, false);
      if (split > 0.01) {
        g.save();
        g.globalAlpha = split;
        bank(400 + 196 * split, side, true);
        g.restore();
        if (k === 1)
          for (let n = 0; n < 10; n++)
            stream(
              (u) => [290 + 220 * u, 285 + 8 * n - 93 * optics_sin(u * optics_PI)],
              ice,
              t * 0.3 + n * 0.026,
              1,
              1,
            );
        const boundary = [
          [400, 127],
          [400, 560],
        ];
        path(boundary, grad(...boundary, ice + "00", ice, ice + "00"), 2);
        radial([400, 352], 221, ice, 0.44, 10 / 221);
        if (k === 3) {
          const cut = t % 4 > 2;
          for (const sign of [-1, 1]) {
            const end = [400 + sign * 165, 293];
            stream(
              (u) => vec(end, [400 + sign * 16, 183], u),
              cut ? gold : ice,
              t * 0.52,
              2,
              2,
            );
          }
          path(
            [[384, 183], cut ? [410, 154] : [416, 183]],
            cut ? red : mint,
            4,
          );
          flash([384, 183], white);
          flash([416, 183], white);
          tag(
            cut ? "Check paused" : "Scoped check",
            400,
            102,
            cut ? gold : mint,
            21,
          );
        } else
          tag(
            k === 1 ? "Isolated copy" : "Simulation only",
            400,
            113,
            k === 1 ? ice : gold,
            21,
          );
      } else tag("Customer traffic", 400, 109, mint, 20);
    }
    if (kind === "shield") {
      const f = fade(s),
        c = k >= 2 ? mint : gold;
      if (f < 1) {
        g.save();
        g.globalAlpha = 1 - f;
        let cy = 319 + 10 * optics_sin(t),
          r = 162;
        for (let i = 0; i < 5; i++) {
          let y = cy + 129 - i * 65;
          g.beginPath();
          g.ellipse(400, y, r, 51, 0, 0, optics_PI);
          g.lineTo(238, y - 47);
          g.ellipse(400, y - 47, r, 51, 0, optics_PI, 0, true);
          g.closePath();
          g.fillStyle = grad(
            [238, y],
            [562, y],
            "#56789c",
            "#122945",
            "#203c5c",
            "#071423",
            "#658aac",
          );
          g.fill();
          g.strokeStyle = "#90deff";
          g.stroke();
          ring([400, y - 47], r, ice, 1.6, 0.314);
          ring([400, y - 47], r - 8, gold, 0.9, 0.31);
          for (let j = 0; j < 7; j++)
            dot([515 + j * 5, y - 14 - j * 2], 1.5, j % 2 ? mint : gold);
        }
        g.beginPath();
        g.ellipse(400, cy - 178, r, 51, 0, 0, tau);
        g.fillStyle = grad(
          [235, cy - 180],
          [560, cy - 180],
          "#7da6ca",
          "#12203d",
          "#5180a2",
        );
        g.fill();
        ring([400, cy - 178], r - 19, ice, 1, 0.31);
        flash([400, cy - 178], gold, 66);
        const a = "MAYA  /  PRIVATE",
          b = "9E27 48D2 38AE DF";
        let n = floor(optics_clamp(((t % 5) - 1) / 2) * a.length);
        tag(b.slice(0, n) + a.slice(n), 400, cy - 3, gold, 25);
        tag(
          n === a.length ? "Encrypted sample" : "Sample record",
          400,
          585,
          ice,
          20,
        );
        g.restore();
      }
      if (f > 0) {
        g.save();
        g.globalAlpha = f;
        layerSystem(
          400,
          350,
          0.78,
          1 - fade(s - 1),
          c,
          -1,
          false,
          rot + t * 0.12,
        );
        g.restore();
        if (k === 1) {
          for (let i = 0; i < 3; i++) {
            let y = 232 + i * 118,
              xx = i % 2 ? 602 : 190;
            tag(
              ["Owner verified", "Credit recorded once", "Approval required"][
                i
              ],
              xx,
              y,
              gold,
              18,
            );
            flash([xx + (i % 2 ? -102 : 100), y], gold, 25);
          }
        }
        if (s > 1) {
          const a = fade(s - 1),
            mat = new Matrix4().makeRotationY(t * 0.22 + px * 0.64);
          const pos = (v) => [400 + 256 * v.x, 350 - 256 * v.y];
          const turn = t * 0.36;
          const light = new Vector3(optics_cos(turn), optics_sin(turn), 0.5).normalize();
          for (const tile of tiles) {
            const d = tile.v.clone().applyMatrix4(mat);
            if (d.z < -0.08) continue;
            const dist = d.distanceTo(light),
              shock = optics_exp(-optics_abs(dist - (t % 1.45) * 0.79) * 19);
            const opacity = optics_clamp(0.14 + 0.53 * (1 - d.z) ** 3 + shock * 0.75);
            const v = tile.points.map((p) => pos(p.clone().applyMatrix4(mat)));
            path(
              v,
              rgba(mint, opacity * a),
              1.35,
              rgba(ice, (opacity * 0.19 + shock * 0.17) * a),
            );
          }
          ring([400, 350], 256, rgba(mint, a * 0.85), 1.7);
          flash(pos(light), white, 32);
          impacts([400, 350], 257, 6, true);
          if (k === 3) tag("Retest passed", 400, 628, mint, 21);
        }
      }
    }
    if (kind === "pressure") {
      const v = optics_clamp(s / 2),
        q = fade(s - 1);
      const net = range(11, (i) =>
        range(11, (j) => {
          const a = (i / 10) * optics_PI - optics_PI / 2,
            h = (j - 5) * 39;
          return [
            268 +
              116 * optics_cos(a) * optics_cos(h / 440) +
              q * 28 * optics_exp((-h * h) / 3800) * optics_cos(a) +
              px * 18 * optics_sin(a),
            316 + h + 41 * optics_sin(a) + 10 * optics_sin(t + i * 0.3 + j * 0.12) + py * 17,
          ];
        }),
      );
      radial([277, 315], 223, gold, 0.23);
      for (let i = 0; i < 11; i++)
        for (let j = 0; j < 11; j++) {
          const p = net[i][j],
            color = k === 2 && i > 3 && i < 7 && j > 3 && j < 7 ? red : gold;
          if (i < 10) path([p, net[i + 1][j]], color + "8c", 1);
          if (j < 10) path([p, net[i][j + 1]], color + "b1", 1);
          if (i < 10 && j < 10) path([p, net[i + 1][j + 1]], color + "58", 1);
          dot(p, 2, color);
          if ((i + j) % 3 === 0) radial(p, 13, color, 0.78);
        }
      const n = floor((140 + v * 1600) * (lightweight ? 0.48 : 1));
      for (let i = 0; i < n; i++) {
        const [a, b, c, d] = swarms[i],
          p = (t * (0.12 + b * 0.25) + a) % 1,
          dy = (c - 0.5) * 419;
        let y =
          325 +
          dy * (1 - q * 0.67 * p) +
          (25 + 25 * v) * optics_sin(6 * p + d * 6 + t) * optics_sin(p * optics_PI);
        let x = 792 - 408 * p + 23 * optics_sin(d * 8 + t) - dy * dy * 0.00036 * p;
        if (i % 9 === 0) x -= q * p ** 3 * 220;
        g.fillStyle = rgba(i % 8 ? red : gold, 0.45 + 0.54 * b);
        g.fillRect(x, y, 1.8 + 5 * b, 1.4 + 1.4 * b);
        if (i % 32 === 0) radial([x, y], 12, red, 0.88);
      }
      for (let i = 0; i < 6; i++) {
        let y = 165 + 59 * i + 22 * optics_sin(t + i);
        flash([383, y], k === 2 ? red : gold, 26);
        ring(
          [383, y],
          (t * 38 + i * 17) % 40,
          rgba(gold, 1 - ((t * 38 + i * 17) % 40) / 40),
          1,
          0.66,
        );
      }
      if (k === 2) {
        flash(net[5][5], red, 102);
        ring(net[5][5], 49, red, 2);
        tag("Exposed link", 185, 316, red, 21);
      }
      const x = 101;
      for (let i = 0; i < 4; i++)
        path(
          [
            [x, 628 - i * 27],
            [700, 628 - i * 27],
          ],
          "#afcef02a",
        );
      for (let n = 0; n < 2; n++) {
        let curve = (u) => [
          x + 599 * u,
          628 - (n ? 13 + floor(4 * u) * 5 : 10 + 70 * u * u),
        ];
        const color = n ? gold : red;
        path(
          range(101, (i) => curve(i / 100)),
          color,
          2.5,
        );
        flash(curve(0.13 + 0.87 * v), color, 13);
      }
      txt("Static checks", 98, 665, gold, 19, "left");
      txt("AI activity", 699, 665, red, 19, "right");
    }
    if (kind === "risk" || kind === "trace") {
      const trace = kind === "trace",
        which = trace ? floor(k / 2) : k,
        safe = trace && k % 2 === 1;
      const title = trace
        ? ["Workspace export", "Billing ledger", "AI assistant"][which]
        : [
            "API chaining",
            "Race bursts",
            "Prompt hijack",
            "Token replay",
            "Origin drift",
          ][which];
      const cols = safe ? mint : red;
      const labels = [
        ["User", "Ownership", "Report"],
        ["Credit", "Ledger", "Balance"],
        ["Assistant", "Approval", "Tool"],
        ["Session", "Expiry", "Account"],
        ["Preview", "Sign-in", "Workspace"],
      ][which];
      const outcome = (
        safe
          ? ["Report restricted", "One credit posted", "Waiting for approval"]
          : [
              "Private report exposed",
              "Duplicate credit",
              "Unapproved action",
              "Expired session accepted",
              "Preview exposed",
            ]
      )[which];
      const middle = safe
        ? ["Owner checked", "Credit checked", "Approval required"][which]
        : [
            "Owner unchecked",
            "No duplicate check",
            "Approval missing",
            "Expiry unchecked",
            "Sign-in missing",
          ][which];
      if (!trace) {
        const labels = [
          "API chaining",
          "Race bursts",
          "Prompt hijack",
          "Token replay",
          "Origin drift",
        ];
        const nw = camera(
          400,
          352,
          1,
          0.6 + t * 0.12 + px * 0.44,
          0.52 + py * 0.13,
        );
        const centers = range(5, (i) => {
          let a = ((i - which) * tau) / 5 - optics_PI * 0.52 + optics_sin(t * 0.42) * 0.088;
          return [400 + 247 * optics_cos(a), 345 + 225 * optics_sin(a)];
        });

        for (let i = 1; i <= 4; i++) ring([400, 345], 57 * i, ice + "30", 1);
        for (let n = 0; n < 120; n++) {
          const a = (n * tau) / 120;
          path(
            [
              [400 + 281 * optics_cos(a), 345 + 281 * optics_sin(a)],
              [
                400 + (n % 6 ? 286 : 296) * optics_cos(a),
                345 + (n % 6 ? 286 : 296) * optics_sin(a),
              ],
            ],
            ice + "69",
            1.4,
          );
        }
        for (let b = 0; b < 5; b++) {
          const center = centers[b],
            hot = b === which,
            col = hot ? red : ice;
          let prev = center;
          for (let n = 0; n < 13; n++) {
            let ang = n * 2.4 + t * 0.34,
              pt = [
                center[0] + 70 * optics_cos(ang),
                center[1] + 47 * optics_sin(ang) + 7 * optics_sin(n + t),
              ];
            path([prev, pt, center], col + "53", 0.85);
            dot(pt, 2 + (n % 3), col);
            prev = pt;
          }
          const route = (u) => [
            mix(center[0], 400, u) + 54 * optics_sin(u * optics_PI),
            mix(center[1], 352, u),
          ];
          if (hot) {
            for (let n = 0; n < (k === 1 ? 4 : 1); n++)
              stream(
                (u) => [route(u)[0] - n * 20, route(u)[1]],
                red,
                t * 0.55 + n * 0.08,
                2,
                3,
              );
            for (let m = 0; m < 3; m++)
              ring(
                center,
                30 + ((t * 0.44 + m / 3) % 1) * 60,
                rgba(red, 0.96 - ((t * 0.44 + m / 3) % 1)),
                1.85,
                0.85,
              );
          } else
            path(
              range(24, (i) => route(i / 23)),
              ice + "83",
              1.4,
            );
          radial(center, 65, col, 0.6);
          tag(labels[b], ...center, col, hot ? 23 : 20);
        }
        nw.orbit(117, -48, gold);
        layerSystem(400, 349, 0.39, 0.4, ice, k, false, rot);
        tag(outcome, 400, 667, red, 22);
        return;
      }
      const progress = (t * 0.32) % 1;
      const focus = trace ? 0.5 - 0.5 * optics_cos(t * 1.98) : 0;
      const cam = camera(
        396 + (trace ? 24 * optics_sin(t * 1.98) : 0),
        383,
        0.92 + 0.1 * focus,
        0.77 + px * 0.18 + 0.15 * optics_sin(t * 0.35),
        0.51 + 0.05 * optics_cos(t * 0.4) + py * 0.17,
      );
      const { p, block, orbit } = cam;
      orbit(321, -43, ice, 0.55);
      for (let n = -8; n <= 8; n++)
        for (let side of [-1, 1])
          path(
            [p(side * 273, n * 22, -45), p(-side * 273, n * 22, -45)],
            "#6d93ba21",
          );
      const hubs = [
        [-175, 133],
        [0, 0],
        [175, -133],
      ];
      const at = (i) => p(...hubs[i], 51);
      const dest = at(1);
      for (let i = 0; i < 2; i++) {
        const A = at(i),
          B = at(i + 1);
        const route = (u, o) => [
          mix(A[0], B[0], u),
          mix(A[1], B[1], u) - optics_sin(optics_PI * u) * (104 + o),
        ];
        const lines = which === 1 ? 2 : 1;
        for (let j = 0; j < lines; j++) {
          let c = i === 0 ? ice : cols;
          if (safe && i === 1 && (which !== 1 || j === 1)) {
            g.setLineDash([5, 6]);
            path(
              range(42, (x) => route(x / 41, 48 * j)),
              ice + "66",
            );
            g.setLineDash([]);
            continue;
          }
          stream((x) => route(x, 48 * j), c, t * 0.42 + 0.11 * j, 2.2, 2);
        }
      }
      for (const i of [2, 1, 0]) {
        const [x, z] = hubs[i],
          a = i === 1 ? cols : ice;
        const h = 8 + 7 * optics_sin(t * 1.3 + i);
        block(x, z, -18, 65, 65, 12, a);
        block(x, z, -11, 64, 64, 7, a, "lamp");
        block(x, z, h, 61, 61, h + 9, a, "chip");
        for (let j = -4; j <= 4; j++)
          path([p(x - 50, z + j * 10, h), p(x + 50, z + j * 10, h)], a + "69");
        if (i === 1) {
          for (const dir of [-1, 1])
            block(dir * 33, 0, 99, 6, 37, 94, a, "glass");
          for (let n = -2; n <= 2; n++)
            for (let j = 0; j < 7; j++)
              if (safe || optics_abs(n) > 1)
                path(
                  [p(-31, n * 12, j * 12 + 20), p(31, n * 12, j * 12 + 20)],
                  a + "9b",
                  1.3,
                );
          radial(dest, 103, a, 0.53);
          if (safe) {
            ring(dest, 22, mint, 2);
            path(
              [
                [dest[0] - 10, dest[1]],
                [dest[0] - 3, dest[1] + 7],
                [dest[0] + 12, dest[1] - 9],
              ],
              mint,
              4,
            );
          }
        } else {
          let h2 = h + 58,
            pt = p(x, z, h2);
          if (i === 2 && which === 1) {
            for (let j = 0; j < (safe ? 1 : 2); j++) {
              const [u, v] = p(x, z, h + 30 + j * 32);
              ring([u, v], 42, gold, 10, 0.48);
              ring([u, v - 3], 41, white, 2, 0.48);
              txt("$", u, v - 3, gold, 22);
            }
          } else if (i === 2) {
            for (let j = 2; j >= 0; j--) {
              const f = pt[0] + j * 7 - 30,
                y = pt[1] + j * 4 - 36;
              path(
                [
                  [f, y],
                  [f + 57, y],
                  [f + 57, y + 70],
                  [f, y + 70],
                ],
                safe ? mint : ice,
                1.9,
                "#102344",
              );
              for (let n = 0; n < 4; n++)
                path(
                  [
                    [f + 10, y + 15 + 10 * n],
                    [f + 45, y + 15 + 10 * n],
                  ],
                  ice,
                  2,
                );
            }
          } else {
            ring(pt, 38, ice, 1.6);
            radial(pt, 49, ice, 0.5);
            if (which === 0 || which === 3) {
              ring([pt[0], pt[1] - 10], 10, white, 2.6);
              ring([pt[0], pt[1] + 19], 18, white, 2.6, 0.87, optics_PI, tau);
            } else txt(["", "+10", "AI", "", "WEB"][which], ...pt, white, 22);
          }
        }
        const pos = p(x, z, -95);
        tag(labels[i], pos[0], pos[1], a, 19);
      }
      if (trace) {
        let focusPoint = vec(at(0), at(2), progress);
        focusPoint[1] -= optics_abs(optics_sin(progress * tau)) * 104;
        ring(focusPoint, 19, white, 1.5);
        flash(focusPoint, white, 19);
      }
      txt(title, 400, 68, "#dee8fa", 26);
      const Y = 155;
      tag(middle, 400, Y, cols, 21);
      path([[400, Y + 24], dest], cols + "aa", 1.2);
      tag(outcome, 400, 611, cols, 23);
    }
  };
}

