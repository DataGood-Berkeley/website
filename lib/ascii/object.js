// Draws a 3D point cloud in the Binary Heart's style: glowing pink tiles of
// ones and zeros. Ported from binaryView() in lib/heart/engine.js, without the
// wireframe, beat wave and gestures. Points come from scripts/sample-models.ts.
import { clamp, palette } from "../heart/engine.js";

const { sin, cos, max, min, round, ceil, floor, PI } = Math;
const STRIDE = 7,
  FRAME = 1 / 20, // every spin step redraws the whole grid, so cap the rate
  EMPTY = -4,
  LEVELS = 81,
  BACKING = "#08080d", // the page's --bg
  // Always draw at 2x: on ordinary screens it is scaled down, which keeps small cells smooth.
  RATIO = 2;

export function createAsciiObject(can, points, options) {
  const { look, cell = 3.4, speed = 12, yaw: startYaw = 0, pitch = 0.3, roll = 0, pattern = 0.42, punch = 1 } = options;
  const ctx = can.getContext("2d"),
    bloom = document.createElement("canvas"),
    halo = bloom.getContext("2d"),
    tiles = palette(),
    count = floor(points.length / STRIDE);
  const C = cos(pitch), D = sin(pitch), E = cos(roll), F = sin(roll);
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let yaw = startYaw,
    still = motionQuery.matches,
    onScreen = false,
    dirty = true,
    prev = null,
    owed = 0,
    raf = 0,
    depth = new Float32Array(0),
    light = new Float32Array(0),
    atlas = null,
    image = null;

  // Every brightness level as a blank, a 0 and a 1, ready to copy as pixels.
  // Thousands of small cells per frame are too slow to draw with fillText.
  function tileAtlas(w, h) {
    if (atlas?.w === w && atlas.h === h) return atlas;
    const sheet = document.createElement("canvas");
    sheet.width = w * 3;
    sheet.height = h * LEVELS;
    const g = sheet.getContext("2d", { willReadFrequently: true });
    g.font = "bold " + (w * look.size) / 100 + "px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let level = 0; level < LEVELS; level++)
      for (let glyph = 0; glyph < 3; glyph++) {
        const x = glyph * w, y = level * h;
        // Solid backing, so the page background doesn't show through the object.
        g.fillStyle = BACKING;
        g.fillRect(x, y, w, h);
        g.fillStyle = tiles[level][0];
        g.fillRect(x + w * 0.04, y + h * 0.04, w * 0.92, h * 0.92);
        if (!glyph) continue;
        g.fillStyle = tiles[level][1];
        g.fillText(glyph === 1 ? "0" : "1", x + w / 2, y + h * 0.54);
      }
    const data = g.getImageData(0, 0, sheet.width, sheet.height).data;
    return (atlas = { w, h, pixels: new Uint32Array(data.buffer) });
  }

  function draw() {
    const W = can.width, H = can.height;
    if (!W || !H) return;
    const scale = min(W, H) * 0.47,
      // Whole pixels, and never fewer than about 60 cells across.
      step = max(4, round(min(cell * RATIO, (2 * scale) / 60))),
      sy = round(step * 1.15),
      cols = ceil(W / step / 2),
      rows = ceil(H / sy / 2),
      N = 4 * cols * rows;
    if (depth.length !== N) {
      depth = new Float32Array(N);
      light = new Float32Array(N);
    }
    depth.fill(EMPTY);

    // Spin about the object's own axis, then lean it, then tip it to the viewer.
    const A = cos(yaw), B = sin(yaw), contrast = look.contrast * 0.01;
    const turn = (x, y, z) => {
      const u = x * A + z * B, w = z * A - x * B;
      const h = u * E - y * F, v = u * F + y * E;
      return [h, v * C - w * D, w * C + v * D];
    };
    for (let i = 0; i < count * STRIDE; i += STRIDE) {
      const [x, y, z] = turn(points[i] / 127, points[i + 1] / 127, points[i + 2] / 127);
      const u = round((x * scale) / step) + cols,
        v = round((-y * scale) / sy) + rows;
      if (u < 0 || u >= 2 * cols || v < 0 || v >= 2 * rows) continue;
      const id = v * 2 * cols + u;
      if (z <= depth[id]) continue;
      const [nx, ny, nz] = turn(points[i + 3] / 127, points[i + 4] / 127, points[i + 5] / 127);
      if (nz < 0) continue;
      const diff = max(0, -0.52 * nx + 0.68 * ny + 0.49 * nz),
        spec = max(0, -0.39 * nx + 0.49 * ny + 0.78 * nz) ** 20,
        rim = (1 - nz) ** 2,
        shade = (points[i + 6] & 255) / 255;
      depth[id] = z;
      light[id] = 0.12 + 0.42 * diff + contrast * (0.95 * spec + 0.6 * rim) + pattern * (shade - 0.4);
    }

    if (image?.width !== W || image.height !== H) image = ctx.createImageData(W, H);
    const out = new Uint32Array(image.data.buffer),
      { pixels } = tileAtlas(step, sy),
      row = 2 * cols,
      left = round(W / 2 - (cols + 0.5) * step),
      top = round(H / 2 - (rows + 0.5) * sy);
    out.fill(0);
    let seed = 0;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    };
    for (let i = 0; i < N; i++) {
      const near = [i - 1, i + 1, i - row, i + row].filter((k) => k >= 0 && k < N && depth[k] !== EMPTY);
      let l = light[i];
      if (depth[i] === EMPTY) {
        // A pinhole between sampled points: borrow from the cells around it.
        if (near.length < 3) continue;
        l = near.reduce((sum, k) => sum + light[k], 0) / near.length;
      } else if (near.some((k) => depth[k] - depth[i] > 0.09)) {
        l -= 0.3; // darken a surface where another part passes in front of it
      }
      l = 0.42 + (l - 0.42) * punch;
      // Seeded by cell, so digits hold still while the surface moves under them.
      seed = Math.imul(i + 142, 175971221);
      seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
      const a = rand(), q = rand(), f = rand();
      const show = q < look.fill * 0.01 * (0.56 + 0.78 * l);
      const glyph = show ? (f > 0.57 - l * 0.23 ? 2 : 1) : 0,
        level = round(clamp(max(0.2, l + (a - 0.5) * 0.12)) * (LEVELS - 1));
      const x0 = left + (i % row) * step, y0 = top + floor(i / row) * sy;
      for (let y = max(0, -y0); y < sy && y0 + y < H; y++) {
        const from = (level * sy + y) * step * 3 + glyph * step, to = (y0 + y) * W + x0;
        for (let x = max(0, -x0); x < step && x0 + x < W; x++) out[to + x] = pixels[from + x];
      }
    }
    ctx.putImageData(image, 0, 0);

    if (look.light) {
      const bw = ceil(W / 3), bh = ceil(H / 3);
      if (bloom.width !== bw || bloom.height !== bh) {
        bloom.width = bw;
        bloom.height = bh;
      }
      halo.clearRect(0, 0, bw, bh);
      halo.filter = "blur(" + step * 0.23 + "px)";
      halo.drawImage(can, 0, 0, bw, bh);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = look.light / 105;
      ctx.drawImage(bloom, 0, 0, W, H);
      ctx.restore();
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = prev === null ? 0 : min(0.1, (t - prev) / 1000);
    prev = t;
    if (!still) owed += dt;
    if (!dirty && owed < FRAME) return;
    yaw = (yaw - (speed * owed * PI) / 180) % (2 * PI);
    owed = 0;
    dirty = false;
    draw();
  }
  // The loop runs only while the object is on screen and has something to do.
  function wake() {
    cancelAnimationFrame(raf);
    prev = null;
    if (!onScreen) return;
    if (still) {
      if (dirty) draw();
      dirty = false;
    } else raf = requestAnimationFrame(frame);
  }

  const resizer = new ResizeObserver(() => {
    can.width = round(can.clientWidth * RATIO);
    can.height = round(can.clientHeight * RATIO);
    dirty = true;
    if (onScreen) {
      draw(); // resizing clears the canvas; repaint before it is shown
      dirty = false;
    }
  });
  resizer.observe(can);
  const viewer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    wake();
  });
  viewer.observe(can);
  const onMotionChange = () => {
    still = motionQuery.matches;
    wake();
  };
  motionQuery.addEventListener("change", onMotionChange);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      resizer.disconnect();
      viewer.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
    },
  };
}
