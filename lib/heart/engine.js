// Binary Heart renderer, ported from "Binary-Heart v1.html".
// Rendering maths is kept as in the original. Panel/DOM code is replaced by
// createHeart()'s small API; module globals live in the closure so several
// hearts (or remounts) never share state.

const { sin, cos, sqrt, hypot, min, max, PI } = Math,
  TAU = PI * 2,
  frac = (x) => x - Math.floor(x);
export const clamp = (t) => max(0, min(1, t)),
  lerp = (a, b, t) => a + (b - a) * t;
function smooth(v) {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
}
const mix = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
const noise = (k) => frac(sin(k * 37.417 + 4.12) * 12471.77);
const intermediate = [82, 72, 80, 73, 79, 75, 71, 76, 78, 81];
const PARAM_ORDER = [
  "interval", "shuffleSpeed", "flow", "length",
  "impulse", "waveSpeed", "width", "flare", "elastic", "jitter",
  "depth", "curve", "zoom",
  "grid", "fill", "size", "light", "contrast",
  "layers", "tunnel", "fade", "neon", "stroke", "nodes", "variation",
  "lift", "cycle", "speed",
];

let colors;
export function palette() {
  if (colors) return colors;
  colors = [];
  for (let level = 0; level <= 100; level++) {
    const v = level / 80,
      bright = v > 0.845,
      shine = clamp((v - 1) * 4);
    const background = bright
      ? "rgb(255," + (179 + shine * 54) + "," + (208 + shine * 33) + ")"
      : "rgba(247,61,138," + (v * v * 0.65 + 0.018) + ")";
    const text = bright
      ? "#480d29"
      : "rgba(255," + (73 + v * 165) + "," + (147 + v * 99) + "," + min(1, 0.34 + v * 1.28) + ")";
    colors.push([background, text]);
  }
  return colors;
}

export function createHeart(can, config, initialOpts = {}) {
  const opts = { ...initialOpts };
  const ctx = can.getContext("2d"),
    p = {};
  // Negative yaw turns the line plots toward the viewer, positive the binary half.
  const START_YAW = 0.43;
  let binaryFirst = false,
    yaw = -START_YAW,
    pitch = 0.095,
    auto = false,
    dirty = true,
    mesh = [],
    floatPhase = -0.18 / TAU;
  let paused = false,
    repeatMode = "exit",
    edge = "sharp",
    plotSeed = 77,
    flowTime = 0,
    beatTime = -1.02;
  let activeSeed = 77,
    swap = null,
    beatIndex = 0,
    manualId = 0,
    wave = null;
  let poseCache = new Map(),
    binaryCache = null,
    prev = null;
  let destroyed = false,
    onScreen = true,
    raf = 0;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let still = motionQuery.matches;

  // ---- parameters (was set(k,v) without the DOM) ----
  function applyParam(k, v) {
    p[k] = +v;
    if (k === "curve" || k === "depth") mesh = [];
    if (["curve", "depth", "layers", "variation", "tunnel"].includes(k)) poseCache.clear();
    if (k === "interval") {
      if (!p.interval) {
        wave = null;
        if (swap && !swap.manual) finishShuffle();
      }
      beatTime = -min(1.02, p.interval * 0.3);
    }
    if (k === "layers" && swap) finishShuffle();
    if (k === "shuffleSpeed" && !p[k] && swap) finishShuffle();
    dirty = true;
  }
  function selectEdge(mode) {
    edge = mode;
    poseCache.clear();
    dirty = true;
  }
  function setRepeat(mode) {
    repeatMode = mode;
    dirty = true;
  }
  function spin(v) {
    if (auto !== v) {
      auto = v;
      opts.onAutoRotateChange?.(v);
    }
  }
  function pause(v) {
    paused = v;
    prev = null;
    dirty = true;
  }

  function offsetFor(layer, node, axis) {
    let x =
      Math.imul(plotSeed, 2654435761) ^
      Math.imul(layer + 1, 1597334677) ^
      Math.imul(2 * node + axis + 1, 2246822519);
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return ((x ^ (x >>> 16)) >>> 0) / 2147483648 - 1;
  }
  function build() {
    let d = p.depth * 0.0064,
      b = 0.24 + 0.006 * p.curve;
    for (let j = 0; j <= 300; j++) {
      let t = (PI * j) / 300,
        r = sin(t),
        c = cos(t),
        n = Math.ceil(620 * r) + 1;
      for (let i = 0; i < n; i++) {
        let a = (2 * PI * i) / n,
          x = r * cos(a),
          z = r * sin(a),
          h = hypot(x, 0.058),
          s = sqrt(h) - sqrt(0.058),
          g = 0.79 - 0.05 * b * s,
          y = g * c + 1.22 * b * s - 0.15;
        if (x > 0) continue;
        let nx = x - ((c / g) * b * (1.22 - 0.05 * c) * x) / (2 * h ** 1.5),
          ny = c / g,
          nz = z / d,
          L = hypot(nx, ny, nz);
        mesh.push(
          x, y, z * d, nx / L, ny / L, nz / L,
          sin(18 * x + 7 * z) * cos(14 * y - 5 * x) + 0.5 * sin(29 * y + 25 * z + 13 * x),
          hypot(x, y, z * d),
        );
      }
    }
  }
  // Intersect the 3D heart with parallel planes at different depths.
  function sliceDepth(i) {
    const f = 1 - (2 * i) / (p.layers - 1);
    return sin((1.23 + 0.22 * (1 - Math.abs(f))) * f);
  }
  function heartSlices() {
    const b = 0.24 + 0.006 * p.curve,
      d = 0.0064 * p.depth;
    const slices = [];
    for (let i = 0; i < p.layers; i++) {
      const s = sliceDepth(i),
        r = sqrt(max(0, 1 - s * s)),
        z = (s * d * p.tunnel) / 100;
      const angles =
        edge === "round"
          ? Array.from({ length: 61 }, (_, i) => (i * PI) / 60)
          : [0, 0.415 + 0.11 * (1 - r), 1.052 + 0.07 * (1 - r), 1.76, 2.31, PI];
      const markers = edge === "round" ? [0, 9, 20, 34, 45, 60] : [0, 1, 2, 3, 4, 5];
      const amount = p.variation / 100;
      const shifts = markers.map((_, j) => {
        if (j === 0 || j === 5) return [0, 0];
        return [amount * 0.245 * offsetFor(i, j, 0), amount * 0.115 * offsetFor(i, j, 1)];
      });
      const points = angles.map((a, j) => {
        let radius = r;
        const k = markers.findIndex((m) => m >= j);
        if (k > 0 && amount) {
          let q = (j - markers[k - 1]) / (markers[k] - markers[k - 1]);
          q = q * q * (3 - 2 * q);
          const blend = (axis) => shifts[k - 1][axis] * (1 - q) + shifts[k][axis] * q;
          a += blend(0);
          radius *= 1 + blend(1);
        }
        const x = radius * sin(a),
          h = radius * cos(a),
          lobe = sqrt(hypot(x, 0.058)) - sqrt(0.058);
        return [x, (0.79 - 0.05 * b * lobe) * h + 1.22 * b * lobe - 0.15, z];
      });
      slices.push(points);
    }
    return slices;
  }
  function pose(seed) {
    if (!poseCache.has(seed)) {
      if (poseCache.size > 20) poseCache.clear();
      plotSeed = seed;
      poseCache.set(seed, heartSlices().map((row) => row.reverse()));
    }
    return poseCache.get(seed);
  }

  const knots = () => (edge === "round" ? [0, 15, 26, 40, 51, 60] : [0, 1, 2, 3, 4, 5]);
  const waveWidth = () => (0.17 * p.width) / 100;
  function finishShuffle() {
    if (swap) {
      activeSeed = swap.target;
      swap = null;
    }
  }
  function newClock(manual) {
    return { radius: 0, manual, tempo: 1 };
  }
  function beginShuffle(target, manual = false, clock = newClock(true)) {
    finishShuffle();
    if (!p.variation || !p.shuffleSpeed || paused) {
      activeSeed = target;
      return;
    }
    const source = pose(activeSeed),
      indices = knots();
    const markers = source.map((row, i) =>
      indices.map((k, j) => {
        const id = i * 6 + j + (beatIndex % 2) * 137;
        const distance = hypot(...row[k]);
        const trigger = max(0, distance + 0.003 + ((noise(id + 1) - 0.5) * 0.32 * p.jitter) / 100);
        const count = j === 0 || j === 5 ? 1 : 2 + Math.floor(noise(id + 2) * 2);
        const step = 0.096 + 0.035 * noise(id + 3),
          blank = 0.032 + 0.015 * noise(id + 4);
        return { id, distance, trigger, count, step, blank, age: -1 };
      }),
    );
    swap = { target, clock, manual, markers };
  }
  function startBeat(manualBusy = false) {
    wave = newClock(false);
    if (p.shuffleSpeed && p.variation && !manualBusy) beginShuffle(beatIndex % 2 ? 77 : 74, false, wave);
    beatIndex++;
  }
  function markerState(i, j) {
    if (!swap) return { alpha: 1, from: activeSeed, to: activeSeed, q: 0 };
    const marker = swap.markers[i]?.[j];
    if (!marker || marker.age < 0) return { alpha: 1, from: activeSeed, to: activeSeed, q: 0 };
    const { id, age, count, step, blank } = marker;
    let from = activeSeed;
    for (let n = 0; n < count; n++) {
      const q = age - n * step;
      if (q < 0) break;
      const to = n === count - 1 ? swap.target : intermediate[Math.floor(intermediate.length * noise(id + 7 + 11 * n))];
      if (q < blank + 0.039)
        return {
          from,
          to,
          q: smooth((q - 0.018) / blank),
          alpha: 1 - smooth(q / 0.018) + smooth((q - 0.018 - blank) / 0.021),
        };
      from = to;
    }
    return { alpha: 1, from, to: from, q: 0 };
  }
  function tick(clock, dt) {
    const speed = p.waveSpeed / 68;
    // Compress only very short cycles so each beat can finish before the next.
    const duration = max((1.85 + 2.4 * waveWidth()) / speed, 1.85 / speed + 0.36);
    clock.tempo = !clock.manual && p.interval ? max(1, duration / p.interval) : 1;
    const elapsed = dt * clock.tempo;
    clock.radius += elapsed * speed;
    if (!swap || swap.clock !== clock) return;
    const cadence =
      !clock.manual && p.interval
        ? max(p.shuffleSpeed / 100, 0.36 / max(0.36, p.interval * clock.tempo - 1.85 / speed))
        : p.shuffleSpeed / 100;
    let busy = false;
    for (const row of swap.markers)
      for (const m of row) {
        if (clock.radius < m.trigger) {
          busy = true;
          continue;
        }
        const part = m.age < 0 ? min(elapsed, (clock.radius - m.trigger) / speed) : elapsed;
        m.age = max(0, m.age) + part * cadence;
        if (m.age < (m.count - 1) * m.step + m.blank + 0.039) busy = true;
      }
    if (!busy) finishShuffle();
  }
  function advance(dt) {
    if (paused || still) return;
    floatPhase = frac(floatPhase + dt / p.cycle);
    if (auto) yaw -= (p.speed * dt * PI) / 180;
    flowTime = (flowTime + (dt * p.flow) / 100) % 7;
    const manualBusy = swap && swap.manual;
    if (manualBusy) tick(swap.clock, dt);
    if (p.interval) {
      const before = beatTime;
      beatTime += dt;
      if (before < 0 && beatTime >= 0) {
        startBeat(manualBusy);
        dt = beatTime;
      }
      if (beatTime >= p.interval * 0.69) beatTime -= p.interval;
    }
    if (wave) {
      tick(wave, dt);
      if (wave.radius > 2 + 2.5 * waveWidth() && swap?.clock !== wave) wave = null;
    }
  }

  const soft = document.createElement("canvas"),
    blurCtx = soft.getContext("2d");
  const glowLayer = document.createElement("canvas"),
    gc = glowLayer.getContext("2d");
  const binaryLayer = document.createElement("canvas"),
    bloom = document.createElement("canvas");
  function dot(c, [x, y], r) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
  }
  function arcTable(points) {
    const s = [0];
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        b = points[j];
      s.push(s[j - 1] + hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    }
    return s;
  }
  function slicePath(points, s, start, end) {
    const path = [];
    for (let j = 1; j < s.length; j++) {
      const lo = max(start, s[j - 1]),
        hi = min(end, s[j]),
        d = s[j] - s[j - 1];
      if (hi - lo <= 1e-9) continue;
      if (!path.length) path.push(mix(points[j - 1], points[j], (lo - s[j - 1]) / d));
      path.push(mix(points[j - 1], points[j], (hi - s[j - 1]) / d));
    }
    return path;
  }
  function activePaths(points, preset, phase, mode) {
    if (preset <= 0) return [];
    const path = mode === "loop" ? [...points, points[0]] : points;
    const s = arcTable(path),
      total = s.at(-1);
    if (total <= 1e-9) return [];
    const length = min(preset, total);
    const head = phase * (mode === "exit" ? total + length : total),
      tail = head - length;
    const main = slicePath(path, s, max(0, tail), min(total, head));
    if (mode === "exit" || tail >= 0) return main.length ? [main] : [];
    const last = slicePath(path, s, total + tail, total);
    if (!main.length) return [last];
    if (!last.length) return [main];
    return mode === "loop" ? [last.concat(main.slice(1))] : [last, main];
  }
  function strokeSections(g, paths, clipped, visible) {
    g.beginPath();
    for (const path of paths) {
      if (path.length < 2) continue;
      let pen = false;
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1],
          b = path[k];
        const n = clipped ? max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) * p.grid * 1.5)) : 1;
        for (let j = 0; j < n; j++) {
          if (clipped && !visible(mix(a, b, (j + 0.5) / n))) {
            pen = false;
            continue;
          }
          if (!pen) {
            const pt = mix(a, b, j / n);
            g.moveTo(pt[0], pt[1]);
            pen = true;
          }
          const pt = mix(a, b, (j + 1) / n);
          g.lineTo(pt[0], pt[1]);
        }
      }
    }
    g.stroke();
  }
  function drawPlots(camera, sc, ox, oy) {
    const c = ctx,
      W = can.width,
      H = can.height;
    const { A, B, C, D, cols, rows, sy, step, depth, scale } = camera;
    function project([x, y, z]) {
      const h = x * A + z * B,
        l = z * A - x * B;
      return [h, -(y * C - l * D), l * C + y * D];
    }
    const clipped = -B * C < -1e-6;
    function visible(pt) {
      if (!clipped) return true;
      const u = Math.round((pt[0] * scale) / step) + cols,
        v = Math.round((pt[1] * scale) / sy) + rows;
      return u < 0 || u >= 2 * cols || v < 0 || v >= 2 * rows || pt[2] >= depth[v * cols * 2 + u] - 0.036;
    }
    const bw = Math.ceil(W / 4),
      bh = Math.ceil(H / 4);
    if (glowLayer.width !== bw || glowLayer.height !== bh) {
      glowLayer.width = soft.width = bw;
      glowLayer.height = soft.height = bh;
    }
    gc.clearRect(0, 0, bw, bh);
    c.save();
    gc.save();
    for (const [g, x, y] of [
      [c, 1, 1],
      [gc, bw / W, bh / H],
    ]) {
      g.setTransform(sc * x, 0, 0, sc * y, ox * x, oy * y);
      g.lineJoin = "round";
      g.lineCap = "butt";
      g.globalCompositeOperation = "source-over";
    }
    const idxs = knots();
    for (let i = p.layers - 1; i >= 0; i--) {
      const states = idxs.map((_, j) => markerState(i, j));
      const r = (sliceDepth(0) - sliceDepth(i)) / (2 * sliceDepth(0)),
        fade = Math.exp(-r * p.fade * 0.0266);
      const offset = [0.24, 0.77, 0.49, 0.1, 0.62, 0.36, 0.94, 0.56, 0.17][i] ?? noise(i * 97);
      const loops = [1, 2, 1, 2, 2, 1, 2, 1, 2][i] ?? 1 + (i % 2);
      const ref = pose(77)[i],
        ring = [];
      for (let k = 0, j = 0; k < ref.length; k++) {
        while (k > idxs[j + 1]) j++;
        const f = (k - idxs[j]) / (idxs[j + 1] - idxs[j]);
        const point = (s) => mix(pose(s.from)[i][k], pose(s.to)[i][k], s.q);
        ring.push(mix(point(states[j]), point(states[j + 1]), smooth(f)));
      }
      const width = (0.0108 * (1 - r * 0.22) * p.stroke) / 100,
        radius = (0.018 * (1 - 0.14 * r) * p.nodes) / 100;
      const reference = repeatMode === "loop" ? [...ref, ref[0]] : ref;
      const preset = (arcTable(reference).at(-1) * p.length) / 100;
      const phase = frac(offset + (loops * flowTime) / 7);
      const sections = activePaths(ring, preset, phase, repeatMode).map((poly) => poly.map(project));
      const ink = [255, 220 - 64 * r, 242 - 31 * r].map((v) => Math.round(10 + (v - 10) * fade));
      const color = "rgb(" + ink.join(",") + ")";
      if (sections.length) {
        c.strokeStyle = color;
        c.lineWidth = width;
        strokeSections(c, sections, clipped, visible);
        if (p.neon) {
          gc.lineWidth = width * 2.85;
          gc.strokeStyle = "rgba(255,35,118," + 0.74 * fade + ")";
          strokeSections(gc, sections, clipped, visible);
        }
      }
      if (radius > 0)
        for (let j = 0; j < 6; j++) {
          const vis = states[j].alpha,
            pt = project(ring[idxs[j]]);
          if (vis < 0.001 || !visible(pt)) continue;
          c.globalAlpha = vis;
          gc.globalAlpha = vis;
          dot(c, pt, radius);
          c.fillStyle = "#0b0810";
          c.fill();
          c.lineWidth = min(width * 0.94, radius);
          c.strokeStyle = color;
          c.stroke();
          if (p.neon) {
            dot(gc, pt, radius);
            gc.lineWidth = width * 2.9;
            gc.strokeStyle = "rgba(255,35,118," + 0.36 * fade + ")";
            gc.stroke();
          }
          gc.globalAlpha = c.globalAlpha = 1;
        }
    }
    gc.restore();
    c.restore();
    if (p.neon) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const [width, alpha] of [
        [0.021, 0.6],
        [0.052, 0.34],
      ]) {
        blurCtx.clearRect(0, 0, bw, bh);
        blurCtx.filter = "blur(" + sc * width * 0.25 + "px)";
        blurCtx.drawImage(glowLayer, 0, 0);
        c.globalAlpha = (alpha * p.neon) / 76;
        c.drawImage(soft, 0, 0, W, H);
      }
      c.restore();
    }
  }

  // Cache rasterized binary digits until the view or their appearance changes.
  function binaryView(W, H, scale) {
    const key = [W, H, scale, yaw, pitch, p.grid, p.depth, p.curve, p.light, p.contrast, p.fill, p.size].join("/");
    if (binaryCache && binaryCache.key === key) return binaryCache;
    if (!mesh.length) build();
    const step = (2 * scale) / p.grid,
      sy = step * 1.15,
      cols = Math.ceil(W / step / 2),
      rows = Math.ceil(H / sy / 2),
      N = 4 * cols * rows;
    let radii = new Float32Array(N),
      depth = new Float32Array(N).fill(-4),
      light = new Float32Array(N),
      A = cos(yaw),
      B = sin(yaw),
      C = cos(pitch),
      D = sin(pitch),
      m = mesh;
    for (let i = 0; i < m.length; i += 8) {
      let x = m[i] * A + m[i + 2] * B,
        z = m[i + 2] * A - m[i] * B,
        y = m[i + 1] * C - z * D;
      z = z * C + m[i + 1] * D;
      let u = Math.round((x * scale) / step) + cols,
        v = Math.round((-y * scale) / sy) + rows;
      if ((Math.abs(B) < 1e-6 && u === cols) || u < 0 || u >= 2 * cols || v < 0 || v >= 2 * rows) continue;
      let id = v * 2 * cols + u;
      if (z <= depth[id]) continue;
      let nx = m[i + 3] * A + m[i + 5] * B,
        nz = m[i + 5] * A - m[i + 3] * B,
        ny = m[i + 4] * C - nz * D;
      nz = nz * C + m[i + 4] * D;
      if (nz < 0) {
        if (-B * C <= 0) continue;
        // The back of the binary shell remains faintly visible through the wireframe.
        depth[id] = z;
        radii[id] = m[i + 7];
        light[id] = -0.115 + 0.125 * (1 + nz) ** 2 + 0.025 * m[i + 6];
        continue;
      }
      depth[id] = z;
      radii[id] = m[i + 7];
      let diff = max(0, -0.52 * nx + 0.68 * ny + 0.49 * nz),
        spec = max(0, -0.39 * nx + 0.49 * ny + 0.78 * nz) ** 20,
        rim = (1 - nz) ** 2;
      light[id] =
        0.15 +
        0.42 * diff +
        p.contrast * 0.01 * (0.95 * spec + 0.87 * rim + 0.49 * max(0, 0.65 * nx - 0.53 * ny + 0.54 * nz) ** 14) +
        0.095 * m[i + 6];
    }

    const camera = { depth, A, B, C, D, step, sy, scale, cols, rows };
    const cells = [];
    let inner = Infinity,
      outer = 0,
      seed = 142;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    }
    for (let i = 0; i < N; i++) {
      if (depth[i] === -4) continue;
      seed = Math.imul(i + 142, 175971221);
      seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
      const l = light[i],
        a = rand(),
        q = rand(),
        f = rand();
      const val = clamp(max(0.05, l + (a - 0.5) * 0.48)),
        show = q < p.fill * 0.01 * (0.56 + 0.78 * l);
      const hidden = (-B * C > 0 && l < 0 && a > 0.5) || (!show && f > 0.48);
      if (hidden && -B * C >= -1e-6) continue;
      const x = ((i % (cols * 2)) - cols) * step,
        y = (Math.floor(i / (2 * cols)) - rows) * sy;
      const r = radii[i];
      inner = min(inner, r);
      outer = max(outer, r);
      cells.push({ x, y, z: depth[i], r, lum: val, hidden, digit: show ? (f > 0.57 - l * 0.23 ? 1 : 0) : 2 });
    }
    const tiles = palette(),
      movingDepth = new Float32Array(N);
    const layer = binaryLayer,
      g = layer.getContext("2d");
    if (layer.width !== W || layer.height !== H) {
      layer.width = W;
      layer.height = H;
    }
    let lastFrame = null;
    function paint() {
      const width = waveWidth(),
        front = wave?.radius ?? -10;
      const active = front > inner - width && front < outer + width * 2.4;
      const frame = active ? [front, width, p.elastic, p.flare, p.impulse].join("/") : "rest";
      if (frame === lastFrame) return layer;
      lastFrame = frame;
      g.clearRect(0, 0, W, H);
      g.font = "bold " + (step * p.size) / 100 + "px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      const shiftDepth = active && p.impulse > 0 && -B * C < -1e-6;
      camera.depth = shiftDepth ? movingDepth.fill(-4) : depth;
      for (const cell of cells) {
        let stretch = 1,
          lum = cell.lum;
        if (active) {
          const u = (front - cell.r) / width;
          if (u > -1 && u < 2.4) {
            const crest = smooth(1 - Math.abs(u) / (u < 0 ? 1 : 1.22));
            const settle = u > 1.02 ? smooth(1 - Math.abs(u - 1.71) / 0.69) * p.elastic * 0.0023 : 0;
            stretch += (0.00069 * p.impulse * (crest - settle)) / max(0.12, cell.r);
            lum = min(1.25, lum + crest * p.flare * 0.006 * (1 - 0.42 * lum));
          }
        }
        const x = cell.x * stretch,
          y = cell.y * stretch;
        if (shiftDepth) {
          const col = Math.round(x / step) + cols,
            row = Math.round(y / sy) + rows;
          if (col >= 0 && col < 2 * cols && row >= 0 && row < 2 * rows) {
            const id = row * 2 * cols + col;
            movingDepth[id] = max(movingDepth[id], cell.z * stretch);
          }
        }
        if (cell.hidden) continue;
        const level = Math.round(lum * 80);
        const px = W / 2 + x,
          py = H / 2 + y;
        g.fillStyle = tiles[level][0];
        g.fillRect(px - step * 0.46, py - sy * 0.46, step * 0.92, sy * 0.92);
        if (cell.digit !== 2) {
          g.fillStyle = tiles[level][1];
          g.fillText(cell.digit ? "1" : "0", px, py + 0.045 * step);
        }
      }
      if (p.light) {
        const bw = Math.ceil(W / 3),
          bh = Math.ceil(H / 3);
        if (bloom.width !== bw || bloom.height !== bh) {
          bloom.width = bw;
          bloom.height = bh;
        }
        const halo = bloom.getContext("2d");
        halo.clearRect(0, 0, bw, bh);
        halo.filter = "blur(" + step * 0.23 + "px)";
        halo.drawImage(layer, 0, 0, bw, bh);
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = p.light / 105;
        g.drawImage(bloom, 0, 0, W, H);
        g.restore();
      }
      return layer;
    }
    return (binaryCache = { key, camera, paint });
  }

  function floatTransform() {
    can.style.transform = still ? "" : "translate3d(0," + -p.lift * sin(TAU * floatPhase) + "%,0)";
  }
  function draw() {
    const W = can.width,
      H = can.height;
    if (!W || !H) return;
    const base = (min(W * 0.414, H * 0.391) * p.zoom) / 100;
    const view = binaryView(W, H, base);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(view.paint(), 0, 0);
    drawPlots(view.camera, base, W / 2, H / 2);
    floatTransform();
  }

  const resizer = new ResizeObserver(() => {
    const r = min(2, max(1, devicePixelRatio), 1800 / max(can.clientWidth, can.clientHeight, 1));
    can.width = Math.round(can.clientWidth * r);
    can.height = Math.round(can.clientHeight * r);
    dirty = true;
  });
  resizer.observe(can);
  // Skip all work while the hero is scrolled out of view.
  const viewer = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    prev = null;
    if (onScreen) dirty = true;
  });
  viewer.observe(can);
  const onMotionChange = () => {
    still = motionQuery.matches;
    if (still) spin(false);
    prev = null;
    dirty = true;
  };
  motionQuery.addEventListener("change", onMotionChange);

  function frame(t) {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    if (!onScreen) return;
    const dt = prev === null ? 0 : min(0.1, (t - prev) / 1000);
    prev = t;
    advance(dt);
    const moving = !paused && !still && (p.flow || p.interval || auto || swap || wave);
    if (dirty || moving) {
      draw();
      dirty = false;
    } else if (!paused && !still && p.lift) floatTransform();
  }

  // ---- input ----
  const pts = new Map();
  const dist = () => {
    const [a, b] = pts.values();
    return hypot(a[0] - b[0], a[1] - b[1]);
  };
  const setZoom = (z) => {
    const v = Math.round(max(45, min(220, z)));
    applyParam("zoom", v);
    opts.onParamChange?.("zoom", v);
  };
  // A press that stays put is a click, which restarts a stopped spin.
  let tap = null;
  const onDown = (e) => {
    tap = pts.size === 0 && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, wasSpinning: auto } : null;
    spin(false);
    can.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  };
  const onMove = (e) => {
    const a = pts.get(e.pointerId);
    if (!a) return;
    if (tap && hypot(e.clientX - tap.x, e.clientY - tap.y) > 6) tap = null;
    const old = pts.size === 2 && opts.zoomGestures ? dist() : 0;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (old) setZoom((p.zoom * dist()) / old);
    else {
      yaw += (e.clientX - a[0]) * 0.009;
      pitch += (e.clientY - a[1]) * 0.009;
    }
    dirty = true;
  };
  const onUp = (e) => {
    pts.delete(e.pointerId);
    if (tap?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !tap.wasSpinning && !still) spin(true);
    tap = null;
  };
  const onWheel = (e) => {
    if (!opts.zoomGestures) return;
    e.preventDefault();
    setZoom(p.zoom * Math.exp(-0.0015 * e.deltaY));
  };
  const onKey = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    spin(false);
    yaw += 0.1 * ((e.key === "ArrowRight") - (e.key === "ArrowLeft"));
    pitch += 0.1 * ((e.key === "ArrowDown") - (e.key === "ArrowUp"));
    dirty = true;
  };
  can.addEventListener("pointerdown", onDown);
  can.addEventListener("pointermove", onMove);
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) can.addEventListener(ev, onUp);
  can.addEventListener("wheel", onWheel, { passive: false });
  can.addEventListener("keydown", onKey);

  // ---- public API ----
  function setConfig(cfg) {
    for (const k of PARAM_ORDER) {
      const v = cfg.params?.[k];
      if (v !== undefined && p[k] !== +v) applyParam(k, v);
    }
    if (cfg.edge && cfg.edge !== edge) selectEdge(cfg.edge);
    if (cfg.repeat && cfg.repeat !== repeatMode) setRepeat(cfg.repeat);
    // Changing the starting side turns the heart back to its starting angle.
    if (typeof cfg.binaryFirst === "boolean" && cfg.binaryFirst !== binaryFirst) {
      binaryFirst = cfg.binaryFirst;
      yaw = binaryFirst ? START_YAW : -START_YAW;
      pitch = 0.095;
      dirty = true;
    }
    if (typeof cfg.autoRotate === "boolean") spin(cfg.autoRotate && !still);
  }
  setConfig(config);
  beatTime = -min(1.02, p.interval * 0.3);
  raf = requestAnimationFrame(frame);

  return {
    setConfig,
    setOptions(o) {
      Object.assign(opts, o);
    },
    /** One heartbeat with its outward wave (the panel's "Pulse once"). */
    pulse() {
      if (still) return;
      pause(false);
      if (swap) finishShuffle();
      startBeat();
      beatTime = 0;
      dirty = true;
    },
    shuffle() {
      beginShuffle(83 + manualId++, true);
      dirty = true;
    },
    pause,
    isPaused: () => paused,
    front() {
      spin(false);
      yaw = pitch = 0;
      dirty = true;
    },
    resetView() {
      activeSeed = 77;
      swap = null;
      beatIndex = 0;
      manualId = 0;
      wave = null;
      flowTime = 0;
      floatPhase = -0.18 / TAU;
      yaw = binaryFirst ? START_YAW : -START_YAW;
      pitch = 0.095;
      beatTime = -min(1.02, p.interval * 0.3);
      pause(false);
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      resizer.disconnect();
      viewer.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      can.removeEventListener("pointerdown", onDown);
      can.removeEventListener("pointermove", onMove);
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) can.removeEventListener(ev, onUp);
      can.removeEventListener("wheel", onWheel);
      can.removeEventListener("keydown", onKey);
      can.style.transform = "";
    },
  };
}
