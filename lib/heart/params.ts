// Parameter schema for the Binary Heart.
// Kept free of imports so `scripts/heart-promote.ts` can load it with plain Node.

export type ParamSpec = {
  key: string;
  label: string;
  min: number;
  max: number;
  def: number;
  unit: string;
  step: number;
};

export type ParamSection = { title: string; params: ParamSpec[] };

const p = (key: string, label: string, min: number, max: number, def: number, unit = "%", step = 1): ParamSpec => ({
  key,
  label,
  min,
  max,
  def,
  unit,
  step,
});

export const SECTIONS: ParamSection[] = [
  {
    title: "Animation",
    params: [
      p("interval", "Beat interval", 0, 10, 3.5, " s", 0.1),
      p("shuffleSpeed", "Shuffle speed", 0, 200, 100),
      p("flow", "Line speed", 0, 200, 100),
      p("length", "Line length", 0, 100, 55),
    ],
  },
  {
    title: "Outward pulse",
    params: [
      p("impulse", "Strength", 0, 180, 100),
      p("waveSpeed", "Wave speed", 30, 220, 100),
      p("width", "Wave width", 40, 200, 100),
      p("flare", "Brightness", 0, 160, 50),
      p("elastic", "Elasticity", 0, 100, 45),
      p("jitter", "Shuffle jitter", 0, 100, 38),
    ],
  },
  {
    title: "Form",
    params: [p("depth", "Depth", 15, 150, 88), p("curve", "Cleft", 0, 100, 62), p("zoom", "Zoom", 45, 220, 100)],
  },
  {
    title: "Binary",
    params: [
      p("grid", "Columns", 30, 132, 70, ""),
      p("fill", "Density", 10, 100, 85),
      p("size", "Digit size", 45, 115, 91),
      p("light", "Glow", 0, 100, 45),
      p("contrast", "Highlights", 0, 100, 62),
    ],
  },
  {
    title: "Infinity mirror",
    params: [
      p("layers", "Layers", 3, 23, 9, ""),
      p("tunnel", "Mirror depth", 0, 160, 100),
      p("fade", "Fade", 0, 100, 50),
      p("neon", "Neon glow", 0, 100, 76),
      p("stroke", "Line width", 30, 200, 100),
      p("nodes", "Node size", 0, 200, 100),
      p("variation", "Plot variation", 0, 100, 40),
    ],
  },
  {
    title: "Motion",
    params: [
      p("lift", "Float height", 0, 8, 1.75, "%", 0.05),
      p("cycle", "Float cycle", 2, 24, 7, " s"),
      p("speed", "Spin speed", 1, 60, 13, "°/s"),
    ],
  },
];

export const PARAMS: ParamSpec[] = SECTIONS.flatMap((s) => s.params);

export const EDGES = ["sharp", "round"] as const;
export const REPEATS = ["exit", "wrap", "loop"] as const;
export type Edge = (typeof EDGES)[number];
export type Repeat = (typeof REPEATS)[number];

export type HeartConfig = {
  params: Record<string, number>;
  edge: Edge;
  repeat: Repeat;
  autoRotate: boolean;
  /** Start with the binary half turned toward the viewer instead of the line plots. */
  binaryFirst: boolean;
};

export const DEFAULT_CONFIG: HeartConfig = {
  params: Object.fromEntries(PARAMS.map((s) => [s.key, s.def])),
  edge: "sharp",
  repeat: "exit",
  autoRotate: false,
  binaryFirst: false,
};

/** Snap to the slider step and clamp to range, as an <input type=range> would. */
function snap(spec: ParamSpec, v: number): number {
  const stepped = Math.round((v - spec.min) / spec.step) * spec.step + spec.min;
  const clamped = Math.min(spec.max, Math.max(spec.min, stepped));
  return Number(clamped.toFixed(4));
}

/** Coerce untrusted input into a valid HeartConfig. Unknown keys are dropped; missing ones use defaults. */
export function sanitizeConfig(input: unknown): HeartConfig {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const raw = (src.params && typeof src.params === "object" ? src.params : {}) as Record<string, unknown>;
  const params: Record<string, number> = {};
  for (const spec of PARAMS) {
    const v = Number(raw[spec.key]);
    params[spec.key] = Number.isFinite(v) ? snap(spec, v) : spec.def;
  }
  return {
    params,
    edge: EDGES.includes(src.edge as Edge) ? (src.edge as Edge) : DEFAULT_CONFIG.edge,
    repeat: REPEATS.includes(src.repeat as Repeat) ? (src.repeat as Repeat) : DEFAULT_CONFIG.repeat,
    autoRotate: src.autoRotate === true,
    binaryFirst: src.binaryFirst === true,
  };
}

/** Human-readable list of settings that differ between two configs. */
export function diffConfig(a: HeartConfig, b: HeartConfig): { key: string; from: string; to: string }[] {
  const out: { key: string; from: string; to: string }[] = [];
  for (const spec of PARAMS) {
    if (a.params[spec.key] !== b.params[spec.key])
      out.push({ key: spec.label, from: String(a.params[spec.key]), to: String(b.params[spec.key]) });
  }
  if (a.edge !== b.edge) out.push({ key: "Contour style", from: a.edge, to: b.edge });
  if (a.repeat !== b.repeat) out.push({ key: "Line repeat", from: a.repeat, to: b.repeat });
  if (a.autoRotate !== b.autoRotate) out.push({ key: "Auto-rotate", from: String(a.autoRotate), to: String(b.autoRotate) });
  if (a.binaryFirst !== b.binaryFirst)
    out.push({ key: "Binary first", from: String(a.binaryFirst), to: String(b.binaryFirst) });
  return out;
}
