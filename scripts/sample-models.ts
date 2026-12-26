// Turns the CC0 models in assets/models into small point clouds for the ASCII
// objects on /join. Run by hand after changing a model:
//   node --no-warnings=MODULE_TYPELESS_PACKAGE_JSON scripts/sample-models.ts
//
// Output: public/models/<name>.bin, 7 bytes per point:
//   int8 x, y, z (-127..127 = -1..1), int8 normal x, y, z, uint8 brightness.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

type Vec = [number, number, number];
type Triangle = { p: Vec[]; n: Vec[]; shade: number[] };
/** A model file placed in an object: scaled, turned about Y, then Z (degrees), then moved. */
export type Part = { file: string; scale?: number; turnY?: number; turnZ?: number; move?: Vec };

const POINTS = 48000;
const SOURCE = path.join(process.cwd(), "assets/models");
const OUTPUT = path.join(process.cwd(), "public/models");

// The station is assembled from Kenney's modules; the rest are single models.
const OBJECTS: Record<string, Part[]> = {
  "planet-a": [{ file: "planet-a.glb" }],
  "planet-b": [{ file: "planet-b.glb" }],
  "planet-ringed": [{ file: "planet-ringed.glb", turnY: 45, turnZ: 45 }], // undo the built-in tilt
  freighter: [{ file: "freighter.glb" }],
  station: [
    { file: "station-hub.glb" },
    { file: "station-hub.glb", turnZ: 180 },
    ...[0, 90, 180, 270].flatMap((turnY): Part[] => {
      const a = (turnY * Math.PI) / 180;
      const out = (d: number, y = 0): Vec => [Math.sin(a) * d, y, Math.cos(a) * d];
      return [
        { file: "station-arm.glb", scale: 1.2, turnY, move: out(2, -0.36) },
        { file: "station-pod.glb", scale: 1.5, turnY, move: out(3.3) },
        { file: "station-pod.glb", scale: 1.5, turnY, turnZ: 180, move: out(3.3) },
      ];
    }),
  ],
};

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (a: Vec) => Math.hypot(a[0], a[1], a[2]);

function extent(points: Vec[], k: number): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (const c of points) {
    lo = Math.min(lo, c[k]);
    hi = Math.max(hi, c[k]);
  }
  return [lo, hi];
}

function rotate([x, y, z]: Vec, part: Part): Vec {
  const a = ((part.turnY ?? 0) * Math.PI) / 180;
  const b = ((part.turnZ ?? 0) * Math.PI) / 180;
  const u = x * Math.cos(a) + z * Math.sin(a);
  const w = z * Math.cos(a) - x * Math.sin(a);
  return [u * Math.cos(b) - y * Math.sin(b), u * Math.sin(b) + y * Math.cos(b), w];
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const brightness = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Reads the plain GLBs used here: static meshes, optional PNG/JPEG atlas. */
async function readTriangles(file: string): Promise<Triangle[]> {
  const buf = readFileSync(file);
  const jsonLength = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString("utf8", 20, 20 + jsonLength));
  const bin = buf.subarray(28 + jsonLength);

  const read = (index: number): number[][] => {
    const acc = gltf.accessors[index];
    const view = gltf.bufferViews[acc.bufferView];
    const width = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[acc.type];
    const size = ({ 5121: 1, 5123: 2, 5125: 4, 5126: 4 } as Record<number, number>)[acc.componentType];
    if (!width || !size) throw new Error(`Unsupported accessor in ${file}`);
    const start = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const stride = view.byteStride ?? width * size;
    return Array.from({ length: acc.count }, (_, i) =>
      Array.from({ length: width }, (_, k) => {
        const at = start + i * stride + k * size;
        if (acc.componentType === 5126) return bin.readFloatLE(at);
        return bin.readUIntLE(at, size);
      }),
    );
  };

  const images = await Promise.all(
    (gltf.images ?? []).map((image: { bufferView: number }) => {
      const view = gltf.bufferViews[image.bufferView];
      const start = view.byteOffset ?? 0;
      return sharp(bin.subarray(start, start + view.byteLength))
        .removeAlpha()
        .toColourspace("srgb")
        .raw()
        .toBuffer({ resolveWithObject: true });
    }),
  );

  const triangles: Triangle[] = [];
  const visit = (index: number, parents: ((v: Vec, isNormal: boolean) => Vec)[]) => {
    const node = gltf.nodes[index];
    if (node.matrix) throw new Error(`Node matrices are not supported (${file})`);
    const [qx, qy, qz, qw] = node.rotation ?? [0, 0, 0, 1];
    const scale: Vec = node.scale ?? [1, 1, 1];
    const move: Vec = node.translation ?? [0, 0, 0];
    const local = (v: Vec, isNormal: boolean): Vec => {
      const s = v.map((c, k) => (isNormal ? c / scale[k] : c * scale[k])) as Vec;
      const t = cross([qx, qy, qz], s).map((c) => 2 * c) as Vec;
      const u = cross([qx, qy, qz], t);
      return s.map((c, k) => c + qw * t[k] + u[k] + (isNormal ? 0 : move[k])) as Vec;
    };
    const chain = [local, ...parents];
    const place = (v: Vec, isNormal: boolean) => chain.reduce((p, f) => f(p, isNormal), v);
    for (const prim of node.mesh === undefined ? [] : gltf.meshes[node.mesh].primitives) {
      const pos = read(prim.attributes.POSITION).map((v) => place(v as Vec, false));
      const nrm = read(prim.attributes.NORMAL).map((v) => place(v as Vec, true));
      const pbr = gltf.materials?.[prim.material]?.pbrMetallicRoughness ?? {};
      const [r, g, b] = pbr.baseColorFactor ?? [1, 1, 1];
      const map = pbr.baseColorTexture;
      const image = map && images[gltf.textures[map.index].source];
      const uv = image && read(prim.attributes[`TEXCOORD_${map.texCoord ?? 0}`]);
      const shades = pos.map((_, i) => {
        if (!image) return brightness(r, g, b);
        const { width, height, channels } = image.info;
        const px = Math.floor((uv[i][0] - Math.floor(uv[i][0])) * width);
        const py = Math.floor((uv[i][1] - Math.floor(uv[i][1])) * height);
        const at = (py * width + px) * channels;
        const c = [0, 1, 2].map((k) => toLinear(image.data[at + Math.min(k, channels - 1)] / 255));
        return brightness(r * c[0], g * c[1], b * c[2]);
      });
      const order: number[] = prim.indices === undefined ? pos.map((_, i) => i) : read(prim.indices).flat();
      for (let i = 0; i < order.length; i += 3) {
        const ids = order.slice(i, i + 3);
        triangles.push({ p: ids.map((k) => pos[k]), n: ids.map((k) => nrm[k]), shade: ids.map((k) => shades[k]) });
      }
    }
    for (const child of node.children ?? []) visit(child, chain);
  };
  for (const root of gltf.scenes[gltf.scene ?? 0].nodes) visit(root, []);
  return triangles;
}

/** Evenly spread surface points, centered and scaled to fit a unit sphere. */
export async function sample(parts: Part[], source: string, count = POINTS): Promise<Buffer> {
  const triangles: Triangle[] = [];
  for (const part of parts) {
    const move = part.move ?? [0, 0, 0];
    const read = await readTriangles(path.join(source, part.file));
    // The kits store some modules off to one side; stand each on the Y axis.
    const middle = (k: number) => {
      const [lo, hi] = extent(read.flatMap((t) => t.p), k);
      return (lo + hi) / 2;
    };
    const origin: Vec = [middle(0), 0, middle(2)];
    for (const t of read)
      triangles.push({
        p: t.p.map((v) => rotate(sub(v, origin).map((c) => c * (part.scale ?? 1)) as Vec, part).map((c, k) => c + move[k]) as Vec),
        n: t.n.map((v) => rotate(v, part)),
        shade: t.shade,
      });
  }

  const corners = triangles.flatMap((t) => t.p);
  const center = [0, 1, 2].map((k) => {
    const [lo, hi] = extent(corners, k);
    return (lo + hi) / 2;
  }) as Vec;
  const reach = corners.reduce((m, c) => Math.max(m, length(sub(c, center))), 0);
  const shades = triangles.flatMap((t) => t.shade);
  const dark = shades.reduce((m, s) => Math.min(m, s), Infinity);
  const range = shades.reduce((m, s) => Math.max(m, s), 0) - dark || 1;

  const areas = triangles.map((t) => length(cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0]))) / 2);
  const total = areas.reduce((a, b) => a + b, 0);
  const out = Buffer.alloc(count * 7);
  let i = 0, passed = 0;
  areas.forEach((area, k) => {
    passed += area;
    const t = triangles[k];
    for (; i < count && (i + 0.5) / count <= passed / total + 1e-12; i++) {
      // R2 low-discrepancy sequence, folded into the triangle.
      let u = (0.5 + i * 0.7548776662466927) % 1, v = (0.5 + i * 0.5698402909980532) % 1;
      if (u + v > 1) [u, v] = [1 - u, 1 - v];
      const w = 1 - u - v;
      const at = (vs: Vec[], c: number) => vs[0][c] * w + vs[1][c] * u + vs[2][c] * v;
      const n: Vec = [at(t.n, 0), at(t.n, 1), at(t.n, 2)], size = length(n) || 1;
      for (let c = 0; c < 3; c++) {
        out.writeInt8(Math.round(((at(t.p, c) - center[c]) / reach) * 127), i * 7 + c);
        out.writeInt8(Math.round((n[c] / size) * 127), i * 7 + 3 + c);
      }
      const shade = t.shade[0] * w + t.shade[1] * u + t.shade[2] * v;
      out.writeUInt8(Math.round(((shade - dark) / range) * 255), i * 7 + 6);
    }
  });
  if (i !== count) throw new Error(`Only sampled ${i} of ${count} points`);
  return out;
}

if (import.meta.main) {
  mkdirSync(OUTPUT, { recursive: true });
  await Promise.all(
    Object.entries(OBJECTS).map(async ([name, parts]) => {
      const data = await sample(parts, SOURCE);
      writeFileSync(path.join(OUTPUT, `${name}.bin`), data);
      console.log(`${name}.bin  ${data.length / 7} points  ${Math.round(data.length / 1024)} KB`);
    }),
  );
}
